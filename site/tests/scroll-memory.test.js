/* 返回位置测试：按「返回 / 前进」或刷新，页面回到离开时的位置（真实 Chrome，无头，CDP，不依赖 npm 包；测发布目录）。
 * 覆盖：首页三个栏目之间来回；课程目录展开一个阶段后进课再返回（阶段仍展开、位置不变）；
 *       首页往下读一段后进课，返回时上方多出「继续阅读」，仍回到原来那一处；故事正文读到中间进课再返回；课程正文刷新。
 *       新打开的页面和栏目（包括重新打开同一个地址）仍从顶部或地址指向的地方开始。桌面 1280 与手机 390 各跑一遍。
 * 运行：node --test site/tests/scroll-memory.test.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const SITE = path.resolve(__dirname, '..');
const DIST = require('../tools/build-dist.js');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));

let ROOT = SITE, server, origin, chrome, ws, msgId = 0;
const pending = new Map(), events = [];
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml' };
function startServer() {
  return new Promise(res => {
    server = http.createServer((req, rsp) => {
      const url = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
      let p = path.normalize(path.join(ROOT, url));
      if (p !== ROOT && !p.startsWith(ROOT + path.sep)) { rsp.writeHead(404); return rsp.end(); }
      let st; try { st = fs.statSync(p); } catch (e) { rsp.writeHead(404); return rsp.end('not found'); }
      if (st.isDirectory()) {
        if (!url.endsWith('/')) { rsp.writeHead(301, { location: url + '/' }); return rsp.end(); }
        p = path.join(p, 'index.html');
        if (!fs.existsSync(p)) { rsp.writeHead(404); return rsp.end(); }
      }
      rsp.writeHead(200, { 'content-type': TYPES[path.extname(p)] || 'application/octet-stream' });
      rsp.end(fs.readFileSync(p));
    }).listen(0, '127.0.0.1', () => { origin = 'http://127.0.0.1:' + server.address().port; res(); });
  });
}
async function startChrome() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'mp-chrome-'));
  chrome = spawn(CHROME, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', '--user-data-dir=' + dir, 'about:blank'], { stdio: 'ignore' });
  let targets, port;
  for (let i = 0; i < 75 && !port; i++) { try { port = fs.readFileSync(path.join(dir, 'DevToolsActivePort'), 'utf8').split('\n')[0].trim(); } catch (e) {} if (!port) await sleep(200); }
  for (let i = 0; i < 50; i++) { try { targets = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); if (targets.length) break; } catch (e) {} await sleep(200); }
  ws = new WebSocket(targets.find(t => t.type === 'page').webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.rej(new Error(m.error.message)) : p.res(m.result); }
    else if (m.method) events.push(m);
  };
  await cdp('Page.enable'); await cdp('Runtime.enable');
}
function cdp(method, params) { return new Promise((res, rej) => { const id = ++msgId; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params: params || {} })); }); }
async function evaluate(expr) {
  const r = await cdp('Runtime.evaluate', { expression: '(async()=>{' + expr + '})()', awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('页面脚本出错：' + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
  return r.result.value;
}
async function settle() {
  for (let i = 0; i < 100; i++) { await sleep(120); const ok = await evaluate('return document.readyState==="complete"').catch(() => false); if (ok) break; }
  await evaluate('await document.fonts.ready; return 1').catch(() => 0);
  await sleep(900); // 位置记忆在载入后会再对准几次
}
const errors = () => events.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error')).map(e => JSON.stringify(e.params).slice(0, 300));
/* 读者自己滚到某处（先发一个滚轮事件：读者动手以后，位置记忆就不再对准旧位置） */
const scrollTo = y => evaluate(`dispatchEvent(new WheelEvent('wheel')); scrollTo({top:${y},behavior:'instant'}); await new Promise(r=>setTimeout(r,300)); return Math.round(scrollY)`);
const y = () => evaluate('return Math.round(scrollY)');
/* 页面里的动作（点链接、返回、前进、刷新）：可能换页，所以稍后执行，再等页面稳定 */
async function act(js) { await evaluate(`setTimeout(()=>{${js}},30); return 1`); await sleep(300); await settle(); }
const near = (a, b, msg) => assert.ok(Math.abs(a - b) <= 2, msg + `：应为 ${b}，实际 ${a}`);

for (const [vw, vh, mob, dev] of [[1280, 900, false, 'desktop'], [390, 844, true, 'mobile']]) {
  test.describe(`[${dev}] 返回位置`, () => {
    test.before(async () => {
      if (!server) {
        if (process.env.MP_ROOT !== 'src') ROOT = DIST.build(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-dist-'))).out;
        await startServer(); await startChrome();
      }
      await cdp('Emulation.setDeviceMetricsOverride', { width: vw, height: vh, deviceScaleFactor: 1, mobile: mob });
      await cdp('Page.navigate', { url: origin + '/' }); await settle();
      await evaluate('sessionStorage.clear(); localStorage.removeItem("mp.lastRead"); return 1');
      events.length = 0;
    });
    test.after(() => { if (dev === 'mobile') { try { ws.close(); } catch (e) {} try { chrome.kill(); } catch (e) {} server.close(); } });

    test('首页三个栏目之间：返回、前进都回到离开时的位置；新打开的栏目从顶部开始', async () => {
      await act('location.href="/"');
      const h = await scrollTo(1200);
      await act('document.querySelector(\'.mainnav a[data-sec="stories"]\').click()');
      assert.equal(await y(), 0, '新打开的故事栏目应从顶部开始');
      const s = await scrollTo(700);
      await act('history.back()');
      assert.equal(await evaluate('return location.hash'), '');
      near(await y(), h, '返回首页');
      await act('history.forward()');
      near(await y(), s, '前进到故事栏目');
      await act('history.back()');
      near(await y(), h, '再返回首页');
      assert.deepEqual(errors(), []);
    });

    test('课程目录：展开一个阶段、进一课再返回，阶段仍展开，位置不变；前进回到课里读到的地方', async () => {
      await act('location.href="/#courses"');
      await evaluate(`const d=document.getElementById('S05'); d.open=true; dispatchEvent(new WheelEvent('wheel')); d.scrollIntoView({behavior:'instant'}); scrollBy({top:200,behavior:'instant'}); await new Promise(r=>setTimeout(r,300)); return 1`);
      const c = await y();
      await act(`document.querySelector('#S05 a[href*="lessons/"]').click()`);
      assert.match(await evaluate('return location.pathname'), /^\/lessons\/S05-/);
      assert.equal(await y(), 0, '新打开的课应从顶部开始');
      const l = await scrollTo(2400);
      await act('history.back()');
      assert.deepEqual(await evaluate(`return [...document.querySelectorAll('.cl-stage[open]')].map(d=>d.id)`), ['S05'], '返回后阶段应仍展开');
      near(await y(), c, '返回课程目录');
      await act('history.forward()');
      near(await y(), l, '前进回到课里');
      assert.deepEqual(errors(), []);
    });

    test('首页读到一半进课，返回时上方多出「继续阅读」，仍回到原来读的那一处', async () => {
      await evaluate('localStorage.removeItem("mp.lastRead"); return 1');
      await act('location.href="/"');
      assert.equal(await evaluate('return document.getElementById("h-cont-sec").hidden'), true);
      await scrollTo(1300);
      const before = await evaluate(`const el=document.getElementById('h-layers'); return Math.round(el.getBoundingClientRect().top)`);
      await act(`document.querySelector('#h-now a').click()`);
      await scrollTo(3000); // 课程页把读到哪里记下来，首页因此出现「继续阅读」
      await act('history.back()');
      assert.equal(await evaluate('return document.getElementById("h-cont-sec").hidden'), false, '这次返回应出现「继续阅读」');
      const after = await evaluate(`const el=document.getElementById('h-layers'); return Math.round(el.getBoundingClientRect().top)`);
      near(after, before, '「四个层级」在屏幕上的位置');
      assert.deepEqual(errors(), []);
    });

    test('故事正文读到中间、从机制栏进课再返回，回到原来的位置；刷新也不丢', async () => {
      await act('location.href="/stories/fresno-1958/"');
      const s = await scrollTo(3500);
      await act(`document.querySelector('a[href*="lessons/"]').click()`);
      assert.match(await evaluate('return location.pathname'), /^\/lessons\//);
      await act('history.back()');
      assert.equal(await evaluate('return location.pathname'), '/stories/fresno-1958/');
      near(await y(), s, '返回故事');
      await act('location.reload()');
      near(await y(), s, '刷新故事');
      assert.deepEqual(errors(), []);
    });

    test('课程正文：从文中链接离开再返回、刷新，都回到读到的位置', async () => {
      await act('location.href="/lessons/S01-01/"');
      const l = await scrollTo(2600);
      await act('location.href="/stories/fresno-1958/"');
      assert.equal(await y(), 0, '新打开的故事应从顶部开始');
      await act('history.back()');
      near(await y(), l, '返回课程');
      await act('location.reload()');
      near(await y(), l, '刷新课程');
      await cdp('Page.navigate', { url: origin + '/lessons/S01-01/' }); await settle(); // 重新打开同一个地址：是一次新的访问
      assert.equal(await y(), 0, '重新打开同一课应从顶部开始');
      assert.deepEqual(errors(), []);
    });
  });
}
