/* 故事栏目测试：内容（不开浏览器）＋ 真实 Chrome（无头，CDP，不依赖 npm 包）。
 * 内容：故事页是由定稿正文生成的最新版本；正文每一段一字不差地进了页面；纪实有「关于这篇」和资料来源，虚构开头结尾都有声明；
 *       插画有替代文字，图解是 role=img；资料图片只来自 Wikimedia Commons，且登记在 docs/照片来源与权利记录.md；没有开发痕迹。
 * 浏览器（测发布目录，与上线内容逐字节相同）：栏目页列出全部故事；每篇在桌面 1280 和手机 390 下无横向溢出、无报错、无失败请求、插画都加载；
 *       「跳到正文」把焦点放到正文；「下一篇」能走通整个循环；搜索能找到故事。截图写入 site/shots/story-*.png
 * 运行：node --test site/tests/stories.test.js */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const SITE = path.resolve(__dirname, '..');
const REPO = path.resolve(SITE, '..');
const DIST = require('../tools/build-dist.js');
const SB = require('../tools/story-build/build.js');
const CONFIG = require('../tools/story-build/config.js');
const ST = (() => { const c = { window: {} }; require('node:vm').runInNewContext(fs.readFileSync(path.join(SITE, 'assets', 'stories.js'), 'utf8'), c); return c.window.MP_STORIES; })();
const SHOTS = path.join(SITE, 'shots');
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const page = st => fs.readFileSync(path.join(SITE, st.href, 'index.html'), 'utf8');
const BAD = ['候选', '待核', 'TODO', '审阅', '试写稿', '发布前', '未发布', '终验', '北岭银行', '轧空', 'v1', 'figures.json', '核验记录'];

/* ---------- 内容 ---------- */
test('故事页是由定稿正文生成的最新版本（重新生成后逐字相同）', () => {
  for (const st of ST.list) {
    const before = page(st);
    SB.build(st);
    assert.equal(page(st), before, st.id + '：页面不是最新生成的，运行 node site/tools/story-build/build.js');
  }
});

test('正文每一段、每个小标题都一字不差地进了页面；没有课号', () => {
  for (const st of ST.list) {
    const doc = SB.parse(st.id), html = page(st);
    for (const b of doc.blocks) {
      const t = esc(b.t).replace(/\*([^*\n]+)\*/g, '<i>$1</i>');
      for (const line of t.split('\n')) assert.ok(html.includes(line), st.id + '：页面里找不到这段：' + line.slice(0, 40));
    }
    const body = html.slice(html.indexOf('<div class="s-body">'), html.indexOf('<footer class="s-end">'));
    assert.doesNotMatch(body, /S\d\d-\d\d/, st.id + '：正文里出现了课号');
  }
});

test('类型标注：纪实有「关于这篇」和资料来源；虚构在开头和结尾都声明人物机构是虚构的', () => {
  for (const st of ST.list) {
    const html = page(st);
    assert.ok(html.includes('class="s-type t-' + st.type + '">' + st.label + '<'), st.id + '：缺少类型标注');
    if (st.type === 'nf') {
      assert.ok(html.includes('>关于这篇<') && html.includes(CONFIG.nfNote), st.id + '：缺少纪实说明');
      assert.ok(/<details class="s-srcd"><summary><h3>资料来源<\/h3>[\s\S]*?<\/summary><ol class="s-src"><li>/.test(html), st.id + '：缺少资料来源');
    } else {
      const n = (html.match(/均为虚构/g) || []).length;
      assert.ok(n >= 2, st.id + '：虚构声明应在开头和结尾各出现一次，实际 ' + n + ' 次');
      assert.ok(html.indexOf('class="s-fic"') < html.indexOf('<div class="s-body">'), st.id + '：开头没有虚构声明');
    }
  }
});

test('图：每篇有开篇插画；插画有替代文字；图解是 role=img 且有说明；资料图片只来自 Commons 并已登记权利', () => {
  const rights = fs.readFileSync(path.join(REPO, 'docs', '照片来源与权利记录.md'), 'utf8');
  for (const st of ST.list) {
    const html = page(st);
    assert.match(html, /<figure class="s-cover"><img src="cover\.svg" alt="[^"]{6,}"/, st.id + '：缺少开篇插画或替代文字');
    assert.ok(fs.existsSync(path.join(SITE, st.href, 'cover.svg')), st.id + '：cover.svg 不存在');
    for (const m of html.matchAll(/<img\b[^>]*>/g)) assert.match(m[0], /\salt="[^"]{6,}"/, st.id + '：图片缺少替代文字：' + m[0].slice(0, 80));
    for (const m of html.matchAll(/<svg\b[^>]*role="img"[^>]*>/g)) assert.match(m[0], /aria-label="[^"]{6,}"/, st.id + '：图解缺少说明');
    for (const m of html.matchAll(/<img src="(https?:[^"]+)"/g)) assert.ok(m[1].startsWith('https://upload.wikimedia.org/'), st.id + '：资料图片不是来自 Commons：' + m[1]);
    for (const f of (CONFIG.stories[st.id] || {}).photos || []) assert.ok(rights.includes(f.page), st.id + '：资料图片没有登记在权利记录里：' + f.page);
    for (const m of html.matchAll(/<img src="([^":]+\.svg)"/g)) {
      const svg = fs.readFileSync(path.join(SITE, st.href, m[1]), 'utf8');
      assert.doesNotMatch(svg, /<script\b|<image\b|\shref="https?:/i, st.id + '：' + m[1] + ' 里有脚本或外部引用');
    }
  }
});

test('没有开发痕迹（栏目目录、故事页）', () => {
  const files = [path.join(SITE, 'assets', 'stories.js'), ...ST.list.map(st => path.join(SITE, st.href, 'index.html'))];
  for (const f of files) {
    const s = fs.readFileSync(f, 'utf8').replace(/<svg[\s\S]*?<\/svg>/g, '');
    for (const b of BAD) assert.ok(!s.includes(b), path.relative(SITE, f) + ' 里有「' + b + '」');
  }
});

/* ---------- 浏览器 ---------- */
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
  await cdp('Page.enable'); await cdp('Runtime.enable'); await cdp('Log.enable'); await cdp('Network.enable');
}
function cdp(method, params) { return new Promise((res, rej) => { const id = ++msgId; pending.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params: params || {} })); }); }
async function evaluate(expr) {
  const r = await cdp('Runtime.evaluate', { expression: '(async()=>{' + expr + '})()', awaitPromise: true, returnByValue: true });
  if (r.exceptionDetails) throw new Error('页面脚本出错：' + JSON.stringify(r.exceptionDetails.exception && r.exceptionDetails.exception.description || r.exceptionDetails.text));
  return r.result.value;
}
async function viewport(w, h, mobile) { await cdp('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: !!mobile }); }
async function settle() {
  for (let i = 0; i < 100; i++) { await sleep(120); const ok = await evaluate('return document.readyState==="complete"').catch(() => false); if (ok) break; }
  await evaluate('await document.fonts.ready; return 1').catch(() => 0);
  await sleep(300);
  await evaluate('document.documentElement.style.scrollBehavior="auto"; return 1').catch(() => 0);
}
async function load(url) { await cdp('Page.navigate', { url: 'about:blank' }); await sleep(50); events.length = 0; await cdp('Page.navigate', { url: origin + url }); await settle(); }
async function key(k, code, vk, mod) {
  await cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod || 0 });
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk, modifiers: mod || 0 });
}
async function shot(name) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const r = await cdp('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
}
const errorsSeen = () => events.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error' && (e.params.entry.url || '').startsWith(origin)))
  .map(e => JSON.stringify(e.params).slice(0, 300));
const badRequests = () => {
  const ids = new Map(), bad = [];
  for (const e of events) if (e.method === 'Network.requestWillBeSent') ids.set(e.params.requestId, e.params.request.url);
  for (const e of events) {
    if (e.method === 'Network.responseReceived' && e.params.response.url.startsWith(origin) && e.params.response.status >= 400) bad.push(e.params.response.status + ' ' + e.params.response.url);
    if (e.method === 'Network.loadingFailed' && (ids.get(e.params.requestId) || '').startsWith(origin) && !e.params.canceled) bad.push('failed ' + ids.get(e.params.requestId));
  }
  return bad;
};

test.describe('浏览器', () => {
  test.before(async () => {
    if (process.env.MP_ROOT !== 'src') ROOT = DIST.build(fs.mkdtempSync(path.join(os.tmpdir(), 'mp-dist-'))).out;
    await startServer(); await startChrome();
  });
  test.after(() => { try { ws.close(); } catch (e) {} try { chrome.kill(); } catch (e) {} server.close(); });

  test('栏目页：按纪实、虚构两组列出全部故事，每篇有插画、类型和链接', async () => {
    await viewport(1280, 900, false);
    await load('/#stories');
    const r = await evaluate(`await new Promise(r=>setTimeout(r,400)); for (const i of document.querySelectorAll('#st-list img')) { i.scrollIntoView(); await i.decode().catch(()=>{}); } return { items: [...document.querySelectorAll('#st-list .st-item')].map(a=>({href:a.getAttribute('href'), t:a.querySelector('b').textContent, k:a.querySelector('.st-t').textContent, img:a.querySelector('img').complete && a.querySelector('img').naturalWidth>0})), groups: [...document.querySelectorAll('.st-gh')].map(h=>h.textContent), def: document.querySelector('.shero .def').textContent }`);
    assert.deepEqual(r.items.map(x => x.href), [...ST.list.map(s => s.href)]);
    assert.deepEqual(r.items.map(x => x.k), [...ST.list.map(s => s.label)]);
    assert.ok(r.items.every(x => x.img), '有插画没加载出来');
    assert.ok(r.groups[0].startsWith('金融史纪实'), '纪实应排在前面：' + r.groups.join('|'));
    assert.equal(r.def, '真实的金融史，和以金融市场为背景的虚构故事');
    assert.deepEqual(errorsSeen(), []); assert.deepEqual(badRequests(), []);
    await shot('story-index-desktop');
  });

  for (const [vw, vh, mob, dev] of [[1280, 900, false, 'desktop'], [390, 844, true, 'mobile']]) {
    test(`[${dev}] 每篇故事：无报错、无失败请求、无横向溢出，插画都加载，正文行宽适合阅读`, async () => {
      await viewport(vw, vh, mob);
      for (const st of ST.list) {
        await load('/' + st.href);
        const r = await evaluate(`
          for (const i of document.querySelectorAll('img')) { i.loading='eager'; }
          window.scrollTo(0, document.body.scrollHeight); await new Promise(r=>setTimeout(r,900)); window.scrollTo(0,0);
          await Promise.all([...document.querySelectorAll('img')].map(i=>i.complete?0:new Promise(r=>{i.onload=i.onerror=r; setTimeout(r,8000)})));
          const p=document.querySelector('.s-body p'); const cs=getComputedStyle(p);
          return { ov: document.documentElement.scrollWidth-document.documentElement.clientWidth,
            local: [...document.querySelectorAll('img')].filter(i=>!/^https?:/.test(i.getAttribute('src'))).map(i=>[i.getAttribute('src'), i.naturalWidth]),
            h1: document.querySelector('h1').textContent, pw: p.getBoundingClientRect().width, fs: parseFloat(cs.fontSize),
            figs: [...document.querySelectorAll('.s-fig')].map(f=>{const b=f.getBoundingClientRect(); return [b.left, b.right]}) }`);
        assert.equal(r.ov, 0, st.id + '：横向溢出 ' + r.ov + 'px');
        assert.equal(r.h1, st.t);
        for (const [src, w] of r.local) assert.ok(w > 0, st.id + '：插画没加载：' + src);
        assert.ok(r.fs >= 17, st.id + '：正文字号太小 ' + r.fs);
        const chars = r.pw / r.fs;
        assert.ok(chars <= 36 && chars >= (mob ? 17 : 28), st.id + '：每行约 ' + chars.toFixed(1) + ' 字，不适合阅读');
        for (const [l, rr] of r.figs) assert.ok(l >= -1 && rr <= vw + 1, st.id + '：有图超出屏幕');
        assert.deepEqual(errorsSeen(), [], st.id);
        assert.deepEqual(badRequests(), [], st.id);
        await shot('story-' + st.slug + '-' + dev);
      }
    });
  }

  test('键盘：第一次 Tab 落在「跳到正文」，回车后焦点到正文；「下一篇」走完一圈回到第一篇', async () => {
    await viewport(1280, 900, false);
    await load('/' + ST.list[0].href);
    await key('Tab', 'Tab', 9);
    assert.equal(await evaluate('return document.activeElement.textContent'), '跳到正文');
    await key('Enter', 'Enter', 13); await sleep(300);
    assert.equal(await evaluate('return document.activeElement.id'), 'story-text');
    let slug = ST.list[0].slug;
    for (let i = 0; i < ST.list.length; i++) {
      const next = await evaluate('return document.querySelector(".s-nx").getAttribute("href")');
      const want = ST.list[(i + 1) % ST.list.length].slug;
      assert.equal(next, '../' + want + '/', slug + ' 的下一篇不对');
      await load('/stories/' + want + '/');
      assert.equal(await evaluate('return document.querySelector("h1").textContent'), ST.list[(i + 1) % ST.list.length].t);
      slug = want;
    }
    const mech = await evaluate('return [...document.querySelectorAll(".s-mech a")].map(a=>a.getAttribute("href"))');
    for (const h of mech) { await load('/stories/' + slug + '/' + h); assert.deepEqual(badRequests(), [], h); }
  });

  test('搜索：能找到故事和故事里的小节', async () => {
    await viewport(1280, 900, false);
    await load('/?search=' + encodeURIComponent('认购证'));
    const r = await evaluate(`await new Promise(r=>setTimeout(r,300)); return [...document.querySelectorAll('#s-list li')].map(li=>li.querySelector('.ty').textContent+'|'+li.dataset.href)`);
    assert.ok(r.some(x => x === '故事|stories/shenzhen-1992/'), '搜不到故事：' + r.slice(0, 5).join(' '));
    await load('/?search=' + encodeURIComponent('八号风球'));
    const r2 = await evaluate(`await new Promise(r=>setTimeout(r,300)); return [...document.querySelectorAll('#s-list li')].map(li=>li.querySelector('.ty').textContent+'|'+li.dataset.href)`);
    assert.ok(r2.some(x => x.startsWith('故事|stories/he-was-right/#')), '搜不到故事小节：' + r2.slice(0, 5).join(' '));
  });
});
