/* S02-05 至 S11-04 课程页的通用浏览器测试：真实 Chrome（无头）＋ CDP，不依赖 npm 包。
 * 运行：node --test site/tests/lessons-s0205-s1104-browser.test.js
 * 每课在桌面 1280 与手机 390 各检查一遍：无报错、无横向滚动、图都在、分步图能走完并重来、选择题答错给提示答对给答案、减少动态效果时显示全部步骤。
 * CDP 小工具复制自 s02-batch01-browser.test.js。 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const SHOTS = path.resolve(__dirname, '..', 'shots');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const P = id => '/site/lessons/' + id + '/index.html';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

let server, base, chrome, ws, msgId = 0;
const pending = new Map(), events = [];

function startServer() {
  return new Promise(res => {
    server = http.createServer((req, rsp) => {
      const p = path.normalize(path.join(ROOT, decodeURIComponent(req.url.split('?')[0])));
      if (!p.startsWith(ROOT)) { rsp.writeHead(403); return rsp.end(); }
      fs.readFile(p, (err, buf) => {
        if (err) { rsp.writeHead(404); return rsp.end('not found'); }
        rsp.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' }); rsp.end(buf);
      });
    }).listen(0, '127.0.0.1', () => { base = 'http://127.0.0.1:' + server.address().port; res(); });
  });
}
async function startChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-chrome-'));
  const port = 9300 + Math.floor(Math.random() * 400);
  chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=' + port, '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
  let targets;
  for (let i = 0; i < 50; i++) { try { targets = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); if (targets.length) break; } catch (e) {} await sleep(200); }
  const page = targets.find(t => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else if (m.method) events.push(m);
  };
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable');
}
function cdp(method, params) { return new Promise((res, rej) => { const id = ++msgId; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params: params || {} })); }); }
async function evaluate(expr) {
  const r = await cdp('Runtime.evaluate', { expression: '(async()=>{' + expr + '})()', awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('页面脚本出错：' + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
  return r.result.value;
}
async function viewport(w, h, mobile) { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: !!mobile }); }
async function load(url) {
  events.length = 0;
  await cdp('Page.navigate', { url: base + url });
  for (let i = 0; i < 100; i++) { await sleep(150); const ok = await evaluate('return document.readyState==="complete" && !!window.LessonSteps').catch(() => false); if (ok) break; }
  await evaluate('await document.fonts.ready; return 1');
  await evaluate('document.documentElement.style.scrollBehavior="auto"; return 1');
  await sleep(250);
}
async function shot(name, fullPage) {
  fs.mkdirSync(SHOTS, { recursive: true });
  let clip;
  if (fullPage) { const m = await cdp('Page.getLayoutMetrics'); const sz = m.cssContentSize || m.contentSize; clip = { x: 0, y: 0, width: sz.width, height: sz.height, scale: 1 }; }
  const r = await cdp('Page.captureScreenshot', Object.assign({ format: 'png', captureBeyondViewport: !!fullPage }, clip ? { clip } : {}));
  fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
}
async function shotOf(sel, name, pad) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const box = await evaluate(`const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:'start'});await new Promise(r=>setTimeout(r,200));const b=e.getBoundingClientRect();return {x:b.left+scrollX,y:b.top+scrollY,w:b.width,h:b.height}`);
  pad = pad === undefined ? 12 : pad;
  const r = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: Math.max(0, box.x - pad), y: Math.max(0, box.y - pad), width: box.w + pad * 2, height: box.h + pad * 2, scale: 1 } });
  fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
}
async function key(k, code, vk, text) {
  await cdp('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk }, text ? { text } : {}));
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
}
const errorsSeen = () => events.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error'))
  .map(e => JSON.stringify(e.params).slice(0, 300));



const IDS = process.env.MP_IDS ? process.env.MP_IDS.split(',') : fs.readdirSync(path.join(ROOT, 'lessons')).filter(d => /^S(0[2-9]|1[01])-\d\d$/.test(d) && d >= 'S02-05' && d <= 'S11-04').sort();
const figCount = id => {
  const md = fs.readFileSync(path.join(ROOT, 'lessons', id, `${id} 课文 v1 候选.md`), 'utf8');
  return new Set((md.match(/^> \*\*【图 (\d+)(，续)?】/gm) || []).map(s => s.replace(/\D/g, '') + (s.includes('续') ? 'b' : ''))).size;
};

test.before(async () => { await startServer(); await startChrome(); });
test.after(() => { try { ws.close(); } catch (e) {} try { chrome.kill(); } catch (e) {} server.close(); });

for (const [tag, w, h, mobile] of [['桌面', 1280, 900, false], ['手机', 390, 844, true]]) {
  test(`[${tag}] 27 课：无报错、无横向滚动、图数与课文一致、分步图走完并重来`, async () => {
    await viewport(w, h, mobile);
    for (const id of IDS) {
      await load(P(id));
      const r = await evaluate(`
        const sw = document.documentElement.scrollWidth, iw = innerWidth;
        const figs = [...document.querySelectorAll('article .pf')].length;
        const steppers = [...document.querySelectorAll('.pf[data-step]')].map(f => f.id);
        const bad = [];
        for (const f of document.querySelectorAll('.pf[data-step]')) {
          const next = f.querySelector('[data-a=next]'), again = f.querySelector('[data-a=again]');
          if (!next) continue;
          let n = 0; while (!next.disabled && n < 40) { next.click(); n++; }
          if (n >= 40) bad.push(f.id + ' 下一步停不下来');
          if (again) { again.click(); if (f.dataset.step !== '1' && f.dataset.step !== '0') bad.push(f.id + ' 重来后是 ' + f.dataset.step); }
        }
        const words = /候选|待核|TODO|审阅|批次负责人|S0\d0\d-R\d|核验记录|v1/.exec(document.body.innerText);
        return { sw, iw, figs, bad, words: words && words[0], title: document.querySelector('h1').getBoundingClientRect().top,
          noindex: !!document.querySelector('meta[name=robots][content=noindex]') }`);
      assert.ok(r.sw <= r.iw, `${id} ${tag} 横向溢出 ${r.sw} > ${r.iw}`);
      assert.ok(r.figs >= figCount(id), `${id} 图 ${r.figs} 少于课文 ${figCount(id)}`);
      assert.deepEqual(r.bad, [], id);
      assert.equal(r.words, null, `${id} 页面上有开发痕迹：${r.words}`);
      assert.ok(r.noindex, id + ' 缺 noindex');
      assert.ok(r.title < h, `${id} ${tag} 标题不在首屏（${r.title}）`);
      assert.deepEqual(errorsSeen(), [], id + ' 控制台报错');
    }
  });
}

test('27 课：选择题答错给提示、可重答，看答案显示答案', async () => {
  await viewport(1280, 900, false);
  for (const id of IDS) {
    await load(P(id));
    const r = await evaluate(`
      const out = [];
      for (const q of document.querySelectorAll('.quiz[data-answer]')) {
        const right = +q.dataset.answer, ins = [...q.querySelectorAll('input[type=radio]')];
        const wrong = ins.findIndex((_, i) => i !== right);
        ins[wrong].click(); q.querySelector('[data-a=check]').click();
        const a = q.dataset.state === 'wrong' && !q.querySelector('.qhint').hidden && q.querySelector('.qans').hidden;
        ins[right].click(); q.querySelector('[data-a=check]').click();
        const b = q.dataset.state === 'right' && !q.querySelector('.qans').hidden;
        out.push([q.id, a, b]);
      }
      return out`);
    for (const [q, a, b] of r) { assert.ok(a, `${id} ${q} 答错没有提示`); assert.ok(b, `${id} ${q} 答对没有答案`); }
  }
});

test('27 课：减少动态效果时显示全部步骤，答案仍隐藏', async () => {
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  for (const id of IDS) {
    await load(P(id));
    const r = await evaluate(`return { steps: [...document.querySelectorAll('.pf[data-step]')].map(f => f.dataset.step), qans: [...document.querySelectorAll('.quiz .qans')].every(e => e.hidden) }`);
    assert.ok(r.steps.every(s => s === 'static'), id + ' ' + r.steps);
    assert.ok(r.qans, id + ' 提前显示了答案');
  }
  await cdp('Emulation.setEmulatedMedia', { features: [] });
});
