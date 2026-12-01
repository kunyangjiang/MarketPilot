/* 泡沫实验室（site/lab/bubble/）的浏览器测试：真实 Chrome（无头）＋ CDP，不依赖 npm 包。
 * 运行：node --test --test-timeout=900000 site/tests/bubble-lab.test.js
 * 设了环境变量 MP_SHOTS=<目录> 时另存截图。CDP 小工具复制自 lessons-s0205-s1104-browser.test.js。
 * 检查：1280 与 390 两种宽度下无报错、无横向滚动、noindex、标题在首屏、没有开发痕迹；默认的一次运行与直接用 model.js 算出的结果逐位相同；
 *       默认地图与 FWModel.map() 相同；原文参数下种子 1 到 100 是 98 次「有」、中位数 1.80；预设、换种子、回到原文参数、点格子、换坐标轴、键盘都能用；
 *       S07-05 课程页上有且只有一个指向实验室的链接，并且能打开。 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { spawn } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const SHOTS = process.env.MP_SHOTS || '';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const LAB = '/site/lab/bubble/index.html';
const M = require(path.join(ROOT, 'site', 'lessons', 'S07-05', 'model.js'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml' };

let server, base, chrome, ws, msgId = 0;
const pending = new Map(), events = [];

function startServer() {
  return new Promise(res => {
    server = http.createServer((req, rsp) => {
      let u = decodeURIComponent(req.url.split('?')[0]);
      if (u.endsWith('/')) u += 'index.html';      // 像发布站点一样：目录地址给出它的 index.html
      const p = path.normalize(path.join(ROOT, u));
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
async function load(url, ready) {
  events.length = 0;
  await cdp('Page.navigate', { url: base + url });
  for (let i = 0; i < 100; i++) { await sleep(150); const ok = await evaluate('return document.readyState==="complete" && ' + (ready || 'true')).catch(() => false); if (ok) break; }
  await evaluate('await document.fonts.ready; return 1');
  await evaluate('document.documentElement.style.scrollBehavior="auto"; return 1');
  await sleep(250);
}
async function shot(name, fullPage) {
  if (!SHOTS) return;
  fs.mkdirSync(SHOTS, { recursive: true });
  let clip;
  if (fullPage) { const m = await cdp('Page.getLayoutMetrics'); const sz = m.cssContentSize || m.contentSize; clip = { x: 0, y: 0, width: sz.width, height: sz.height, scale: 1 }; }
  const r = await cdp('Page.captureScreenshot', Object.assign({ format: 'png', captureBeyondViewport: !!fullPage }, clip ? { clip } : {}));
  fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
}
async function shotOf(sel, name) {
  if (!SHOTS) return;
  const box = await evaluate(`const e=document.querySelector(${JSON.stringify(sel)});e.scrollIntoView({block:'start'});await new Promise(r=>setTimeout(r,200));const b=e.getBoundingClientRect();return {x:b.left+scrollX,y:b.top+scrollY,w:b.width,h:b.height}`);
  const r = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: Math.max(0, box.x - 8), y: Math.max(0, box.y - 8), width: box.w + 16, height: box.h + 16, scale: 1 } });
  fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
}
async function key(k, code, vk, text) {
  await cdp('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk }, text ? { text } : {}));
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
}
const errorsSeen = () => events.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error'))
  .map(e => JSON.stringify(e.params).slice(0, 300));
/* 等到某个区块的 data-state 变成指定值 */
async function until(expr, ms = 60000) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (await evaluate('return !!(' + expr + ')').catch(() => false)) return; await sleep(100); }
  throw new Error('等不到：' + expr);
}
const mapDone = "document.getElementById('map').dataset.state==='done'";
const LAB_READY = "document.getElementById('run').dataset.state==='ok'";

/* 页面上一次运行的读数 */
const READ_RUN = `const o=document.getElementById('outs'), g=k=>+o.querySelector('[data-v='+k+']').dataset.raw;
  return { k: g('k'), t3: g('t3'), t4: g('t4'), a: Object.fromEntries([...document.querySelectorAll('#lags dd')].map(d => [d.dataset.l, +d.dataset.raw])),
    kt: o.querySelector('[data-v=k]').textContent, at: [...document.querySelectorAll('#lags dd')].map(d => d.textContent),
    cl: document.getElementById('verdict').dataset.cl, now: document.getElementById('run-now').textContent }`;
/* 对照：同一个浏览器里直接调用 model.js 必须逐位相同；和 Node 里 require 的 model.js 比，显示的数字、天数、分类相同
   （浏览器与 Node 的 Math.exp / Math.log 末位可能不同，原始值只比到 1e-9） */
async function expectRun(r, over, seed, tag) {
  const pg = await evaluate(`const s = FWModel.summary(FWModel.simulate(FWModel.params(${JSON.stringify(over)}), { seed: ${seed} }).r); return { k: s.k, a: s.a, t3: s.t3, t4: s.t4, cl: FWModel.classify(s) }`);
  assert.equal(r.k, pg.k, tag + ' 超额峰度（与页面里直接调用 model.js 逐位相同）');
  for (const L of M.LAGS) assert.equal(r.a[L], pg.a[L], tag + ' 滞后 ' + L);
  const s = M.summary(M.simulate(M.params(over), { seed }).r);
  assert.ok(Math.abs(r.k - s.k) < 1e-9, tag + ' 超额峰度与 Node 不符');
  assert.equal(r.kt, fmt2(s.k), tag + ' 显示的超额峰度');
  assert.deepEqual(r.at, M.LAGS.map(L => fmt2(s.a[L])), tag + ' 显示的自相关');
  for (const L of M.LAGS) assert.ok(Math.abs(r.a[L] - s.a[L]) < 1e-9, tag + ' 滞后 ' + L);
  assert.equal(r.t3, s.t3, tag + ' 超出 3 个标准差'); assert.equal(r.t4, s.t4, tag + ' 超出 4 个标准差');
  assert.equal(r.cl, M.classify(s), tag + ' 分类'); assert.equal(pg.cl, r.cl);
  return s;
}
const fmt2 = x => { let s = x.toFixed(2); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); };

test.before(async () => { await startServer(); await startChrome(); });
test.after(() => { try { ws.close(); } catch (e) {} try { chrome.kill(); } catch (e) {} server.close(); });

for (const [tag, w, h, mobile] of [['桌面', 1280, 900, false], ['手机', 390, 844, true]]) {
  test(`[${tag}] 无报错、无横向滚动、noindex、标题在首屏、没有开发痕迹；默认地图算完后仍不溢出`, async () => {
    await viewport(w, h, mobile);
    await load(LAB, LAB_READY);
    await shot(`lab-${w}-top`);
    await until(mapDone);
    const r = await evaluate(`
      document.querySelectorAll('details').forEach(d => d.open = true);
      await new Promise(r => setTimeout(r, 100));
      const sw = document.documentElement.scrollWidth, iw = innerWidth;
      const words = /候选|待核|TODO|审阅|核验记录|v1|undefined|NaN/.exec(document.body.innerText);
      return { sw, iw, words: words && words[0], title: document.querySelector('h1').getBoundingClientRect().top, h1: document.querySelector('h1').textContent,
        doc: document.title, noindex: !!document.querySelector('meta[name=robots][content=noindex]'),
        crumb: document.querySelector('.crumb').textContent.replace(/\\s+/g, '') }`);
    assert.ok(r.sw <= r.iw, `${tag} 横向溢出 ${r.sw} > ${r.iw}`);
    assert.equal(r.words, null, '页面上有开发痕迹：' + r.words);
    assert.ok(r.noindex, '缺 noindex');
    assert.ok(r.title < h, `标题不在首屏（${r.title}）`);
    assert.equal(r.h1, '泡沫实验室');
    assert.equal(r.doc, '泡沫实验室 · MarketPilot');
    assert.equal(r.crumb, '首页/课程/S07投资者如何相互影响/S07-05/泡沫实验室');
    await evaluate(`document.querySelectorAll('details').forEach(d => d.open = false); return 1`);
    await shot(`lab-${w}-full`, true);
    /* 跑完一百个种子后也不溢出 */
    await evaluate(`document.getElementById('seeds-go').click(); return 1`);
    await until("document.getElementById('seeds').dataset.state==='done'", 120000);
    const sw2 = await evaluate(`return document.documentElement.scrollWidth - innerWidth`);
    assert.ok(sw2 <= 0, `${tag} 一百个种子的结果横向溢出 ${sw2}`);
    for (const id of ['run', 'map', 'seeds']) await shotOf('#' + id, `lab-${w}-${id}`);
    assert.deepEqual(errorsSeen(), [], tag + ' 控制台报错');
  });
}

test('默认的一次运行：与直接用 model.js 算原文参数、种子 1 的结果逐位相同', async () => {
  await viewport(1280, 900, false);
  await load(LAB, LAB_READY);
  const r = await evaluate(READ_RUN);
  const s = await expectRun(r, {}, 1, '默认');
  assert.equal(r.kt, fmt2(s.k));
  assert.equal(r.kt, '1.85');           // 课文：超额峰度约 1.85
  assert.equal(r.t4, 22);               // 课文：超出 4 个标准差 22 天
  assert.equal(r.cl, '有');
  assert.match(r.now, /^原文参数，随机种子 1$/);
  /* 价格偏离：对数价格是 r/100 的累加；与 burn 0 的完整运行对照 */
  const full = M.simulate(M.BASE, { seed: 1, T: 11000, burn: 0 });
  let p = 0, hi = 0, lo = 0;
  for (let t = 0; t < 11000; t++) { p += full.r[t] / 100; if (t >= 1000) { const d = Math.exp(p) - 1; hi = Math.max(hi, d); lo = Math.min(lo, d); } }
  const std = M.simulate(M.BASE, { seed: 1 });
  for (let i = 0; i < 10000; i++) assert.equal(full.r[1000 + i], std.r[i]);
  const dev = await evaluate(`return [...document.querySelectorAll('#dev dd')].map(d => +d.dataset.raw)`);
  assert.ok(Math.abs(dev[0] - hi) < 1e-9 && Math.abs(dev[1] - lo) < 1e-9, '最大偏离 ' + dev + ' / ' + [hi, lo]);
  assert.deepEqual(errorsSeen(), []);
});

test('默认地图：35 格与 FWModel.map().grid 逐格相同，「比例固定」一行与 map().fixed 相同', async () => {
  await viewport(1280, 900, false);
  await load(LAB, LAB_READY);
  await until(mapDone);
  const want = M.map();
  const inPage = await evaluate(`const m = FWModel.map(); return { grid: m.grid.map(r => r.map(c => [c.k, c.a10])), fixed: m.fixed.map(c => [c.k, c.a10]) }`);
  const got = await evaluate(`
    const g = document.getElementById('map-grid'), f = document.getElementById('map-fixed');
    return { grid: [...g.tBodies[0].rows].map(tr => [...tr.querySelectorAll('td.c')].map(td => [+td.dataset.k, +td.dataset.a, td.dataset.cl, td.classList.contains('orig'), td.classList.contains('cur')])),
      fixed: [...f.querySelectorAll('td.c')].map(td => [+td.dataset.k, +td.dataset.a, td.dataset.cl]),
      cols: [...g.tHead.rows[0].cells].slice(1).map(c => c.textContent), rows: [...g.tBodies[0].rows].map(tr => tr.cells[0].firstChild.textContent),
      x: document.getElementById('ax-x').value, y: document.getElementById('ax-y').value }`);
  assert.equal(got.x, 'an'); assert.equal(got.y, 'sc');
  assert.deepEqual(got.cols, M.MAP.AN.map(v => String(v)));
  assert.deepEqual(got.rows, M.MAP.SC.map(v => String(v)));
  assert.equal(got.grid.length, 5);
  want.grid.forEach((row, i) => row.forEach((c, j) => {
    const [k, a, cl, orig, cur] = got.grid[i][j];
    assert.deepEqual([k, a], inPage.grid[i][j], `格 ${i},${j} 与页面里直接调用 FWModel.map() 不同`);
    assert.ok(Math.abs(k - c.k) < 1e-9 && Math.abs(a - c.a10) < 1e-9, `格 ${i},${j} 与 Node 不符`); assert.equal(cl, M.classify(c), `格 ${i},${j} 分类`);
    const isO = M.MAP.SC[i] === M.BASE.sc && M.MAP.AN[j] === M.BASE.an;
    assert.equal(orig, isO, `格 ${i},${j} 原文参数标记`); assert.equal(cur, isO, `格 ${i},${j} 当前参数标记`);
  }));
  want.fixed.forEach((c, j) => { assert.deepEqual(got.fixed[j].slice(0, 2), inPage.fixed[j]); assert.ok(Math.abs(got.fixed[j][0] - c.k) < 1e-9); assert.equal(got.fixed[j][2], M.classify(c)); });
  /* 与课文表 4-3 的分类逐格对照 */
  const T43 = ['无无无无无无无', '无无无无微弱微弱微弱', '微弱微弱微弱微弱有有有', '微弱有有有有有有', '有有有有有有有'];
  assert.deepEqual(got.grid.map(r => r.map(c => c[2]).join('')), T43);
  const tbl = await evaluate(`return document.querySelectorAll('#map-tbls table').length`);
  assert.equal(tbl, 4, '表格视图应有四张表');
});

test('种子 1 到 100（原文参数）：98 次「两样都有」，中位数 1.80，范围 1.20 到 2.53', async () => {
  await viewport(1280, 900, false);
  await load(LAB, LAB_READY);
  await evaluate(`document.getElementById('seeds-go').click(); return 1`);
  await until("document.getElementById('seeds').dataset.state==='done'", 120000);
  const r = await evaluate(`const q = k => document.querySelector('#seeds-st [data-v='+k+']');
    return { yes: +q('yes').dataset.raw, weak: +q('weak').dataset.raw, no: +q('no').dataset.raw, med: q('med').textContent, range: q('range').textContent,
      dots: document.querySelectorAll('#c-s svg.wd .sd').length, rows: document.querySelectorAll('#seeds-tbl tbody tr').length, ref: !!document.querySelector('#seeds-st .ref') }`);
  assert.equal(r.yes, 98); assert.equal(r.weak + r.no, 2);
  assert.equal(r.med, '1.80');
  assert.equal(r.range, '1.20 到 2.53');
  assert.equal(r.dots, 100); assert.equal(r.rows, 100); assert.ok(r.ref);
  /* 改参数后旧结果作废 */
  await evaluate(`document.querySelector('#presets [data-p=noherd]').click(); return 1`);
  await sleep(100);
  const st = await evaluate(`return [document.getElementById('seeds').dataset.state, document.getElementById('seeds-out').hidden]`);
  assert.deepEqual(st, ['idle', true]);
  assert.deepEqual(errorsSeen(), []);
});

test('预设、换种子、回到原文参数', async () => {
  await viewport(1280, 900, false);
  await load(LAB, LAB_READY);
  const click = sel => evaluate(`document.querySelector(${JSON.stringify(sel)}).click(); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); return 1`);
  const pressed = () => evaluate(`return [...document.querySelectorAll('#presets button')].filter(b => b.getAttribute('aria-pressed')==='true').map(b => b.dataset.p)`);
  assert.deepEqual(await pressed(), ['orig']);

  await click('#presets [data-p=fixed]');
  let r = await evaluate(READ_RUN);
  await expectRun(r, { fixedNc: 0.581 }, 1, '比例固定');
  assert.equal(r.kt, '0.00'); assert.equal(r.t4, 0); assert.equal(r.cl, '无');
  assert.deepEqual(await pressed(), ['fixed']);
  const fx = await evaluate(`return [document.getElementById('fx-on').checked, document.getElementById('n-share').value, document.getElementById('r-an').disabled]`);
  assert.deepEqual(fx, [true, '58.1', true]);

  await click('#presets [data-p=noherd]');
  r = await evaluate(READ_RUN);
  await expectRun(r, { an: 0 }, 1, '不从众');
  assert.deepEqual(await pressed(), ['noherd']);
  assert.equal(await evaluate(`return document.getElementById('n-an').value`), '0');

  await click('#seed-next');
  r = await evaluate(READ_RUN);
  await expectRun(r, { an: 0 }, 2, '不从众 种子 2');
  assert.equal(await evaluate(`return document.getElementById('seed').value`), '2');

  await click('#presets [data-p=orig]');
  r = await evaluate(READ_RUN);
  await expectRun(r, {}, 2, '原文参数 种子 2');      // 预设不改种子

  /* 手动改一个参数（数字框），再回到原文参数：参数与种子都回到默认 */
  await evaluate(`const n = document.getElementById('n-sc'); n.value = '0.758'; n.dispatchEvent(new Event('change')); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); return 1`);
  r = await evaluate(READ_RUN);
  await expectRun(r, { sc: 0.758 }, 2, '两组噪声一样大');
  assert.deepEqual(await pressed(), []);
  await click('#reset');
  r = await evaluate(READ_RUN);
  await expectRun(r, {}, 1, '回到原文参数');
  assert.match(r.now, /^原文参数，随机种子 1$/);
  assert.deepEqual(await pressed(), ['orig']);
  assert.deepEqual(errorsSeen(), []);
});

test('地图：点格子载入参数，键盘可移动并用回车载入，换坐标轴后重算并与 FWModel.cell 一致', async () => {
  await viewport(1280, 900, false);
  await load(LAB, LAB_READY);
  await until(mapDone);
  /* 点「从众 0，趋势型噪声 0.758」 */
  await evaluate(`document.getElementById('map-grid').tBodies[0].rows[0].cells[1].click(); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); return 1`);
  let r = await evaluate(READ_RUN);
  await expectRun(r, { an: 0, sc: 0.758 }, 1, '点格子');
  let cur = await evaluate(`return [...document.querySelectorAll('#map-grid td.c')].findIndex(td => td.classList.contains('cur'))`);
  assert.equal(cur, 0);
  /* 键盘：焦点在这一格，向右两格、向下一格，回车 */
  await key('ArrowRight', 'ArrowRight', 39); await key('ArrowRight', 'ArrowRight', 39); await key('ArrowDown', 'ArrowDown', 40);
  await key('Enter', 'Enter', 13, '\r');
  await sleep(100);
  r = await evaluate(READ_RUN);
  await expectRun(r, { an: 1.0, sc: 1.2 }, 1, '键盘载入');
  /* 「比例固定」一行的 25% 格 */
  await evaluate(`document.getElementById('map-fixed').tBodies[0].rows[0].cells[2].click(); await new Promise(r => requestAnimationFrame(() => setTimeout(r, 30))); return 1`);
  r = await evaluate(READ_RUN);
  await expectRun(r, { an: 1.0, sc: 1.2, fixedNc: 0.25 }, 1, '比例固定 25%');
  await evaluate(`document.getElementById('reset').click(); return 1`);
  await sleep(50);

  /* 换坐标轴：横轴趋势型的反应强度，纵轴偏好 */
  await evaluate(`const x = document.getElementById('ax-x'); x.value = 'chi'; x.dispatchEvent(new Event('change'));
    const y = document.getElementById('ax-y'); y.value = 'ao'; y.dispatchEvent(new Event('change')); return 1`);
  await sleep(50);
  assert.equal(await evaluate(`return document.getElementById('map').dataset.state`), 'busy');
  await until(mapDone);
  const g = await evaluate(`const g = document.getElementById('map-grid');
    return { n: g.querySelectorAll('td.c').length, cols: [...g.tHead.rows[0].cells].slice(1).map(c => c.textContent), rows: [...g.tBodies[0].rows].map(tr => tr.cells[0].textContent),
      cell: [+g.tBodies[0].rows[3].cells[2].dataset.k, g.tBodies[0].rows[3].cells[2].dataset.cl], orig: [...g.querySelectorAll('td.c')].findIndex(td => td.classList.contains('orig')) }`);
  assert.equal(g.n, 49);
  assert.deepEqual(g.cols, ['0', '0.5', '1', '1.5', '2', '2.5', '3']);
  assert.deepEqual(g.rows, ['−1', '−0.6', '−0.327', '0', '0.3', '0.6', '1']);
  const c = M.cell(M.params({ chi: 0.5, ao: 0 }));
  assert.ok(Math.abs(g.cell[0] - c.k) < 1e-9); assert.equal(g.cell[1], M.classify(c));
  assert.equal(g.orig, 2 * 7 + 3, '原文参数格应在偏好 −0.327、反应强度 1.5');
  /* 同一参数不能同时做两条轴：选同一个就交换 */
  const sw = await evaluate(`const x = document.getElementById('ax-x'); x.value = 'ao'; x.dispatchEvent(new Event('change')); return [x.value, document.getElementById('ax-y').value]`);
  assert.deepEqual(sw, ['ao', 'chi']);
  /* 计算中改参数：旧的计算作废，最后的地图对应新参数 */
  await evaluate(`const n = document.getElementById('n-phi'); n.value = '0.3'; n.dispatchEvent(new Event('change')); return 1`);
  await sleep(500);
  await evaluate(`const n = document.getElementById('n-phi'); n.value = '0.2'; n.dispatchEvent(new Event('change')); return 1`);
  await until(mapDone);
  const k = await evaluate(`return +document.getElementById('map-grid').tBodies[0].rows[0].cells[1].dataset.k`);
  assert.ok(Math.abs(k - M.cell(M.params({ phi: 0.2, ao: -1, chi: 0 })).k) < 1e-9);
  assert.deepEqual(errorsSeen(), []);
});

test('S07-05 课程页：有且只有一个指向泡沫实验室的链接，放在图 4 之后，能打开', async () => {
  await viewport(1280, 900, false);
  await load('/site/lessons/S07-05/index.html', '!!window.LessonSteps');
  const r = await evaluate(`const a = [...document.querySelectorAll('a')].filter(a => /lab\\/bubble/.test(a.getAttribute('href')));
    const f4 = document.getElementById('fig4');
    return { n: a.length, href: a[0] && a[0].href, after: a[0] ? !!(f4.compareDocumentPosition(a[0]) & Node.DOCUMENT_POSITION_FOLLOWING) && !f4.contains(a[0]) : false,
      prev: a[0] && a[0].closest('p').previousElementSibling.id, text: a[0] && a[0].textContent }`);
  assert.equal(r.n, 1);
  assert.ok(r.after, '链接应在图 4 之后');
  assert.equal(r.prev, 'fig4', '链接应紧跟图 4');
  assert.equal(r.text, '在泡沫实验室里自己调参数 →');
  assert.deepEqual(errorsSeen(), []);
  await cdp('Page.navigate', { url: r.href });
  await until(LAB_READY);
  assert.equal(await evaluate(`return document.querySelector('h1').textContent`), '泡沫实验室');
  /* 课程页的链接指向目录：打开的是 index.html */
  assert.ok(r.href.endsWith('/site/lab/bubble/'), r.href);
});

test('减少动态效果：页面照常可用，没有自动播放', async () => {
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await viewport(390, 844, true);
  await load(LAB, LAB_READY);
  const r = await evaluate(`return { seeds: document.getElementById('seeds').dataset.state, run: document.getElementById('run').dataset.state }`);
  assert.deepEqual(r, { seeds: 'idle', run: 'ok' });
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  assert.deepEqual(errorsSeen(), []);
});
