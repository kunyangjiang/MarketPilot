/* S09-03 浏览器测试：真实 Chrome（无头）＋ Chrome DevTools Protocol，不依赖任何 npm 包。
 * 运行：node --test site/tests/s0903-browser.test.js
 * 需要：本机 Chrome（默认 C:/Program Files/Google/Chrome/Application/chrome.exe，可用 CHROME 环境变量覆盖）；字体来自 Google Fonts。
 * 输出：截图写入 site/shots/S09-03-*.png。
 * CDP 小工具与 S02-02 的 browser.test.js 相同（复制而不是共享，避免改动 S02-02 的文件）。 */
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
const PAGE = '/site/lessons/S09-03/index.html';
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
  await cdp('Page.navigate', { url: base + (url || PAGE) });
  for (let i = 0; i < 100; i++) { await sleep(150); const ok = await evaluate('return document.readyState==="complete" && !!document.querySelector("#fig1 .pf-stage svg")').catch(() => false); if (ok) break; }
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
// 放大截取图 1 代理线（尼克博克—国民商业银行）及其文字附近
async function zoomAgency(name, n) {
  const box = await evaluate(FIG + `await to('fig1',${n}); const g=[...fig('fig1').querySelectorAll('g.e.agency')].find(x=>/尼克博克由国民商业银行/.test(x.querySelector('title').textContent));
    g.scrollIntoView({block:'center'}); await wait(200); const rs=[g.getBoundingClientRect(), ...[...g.querySelectorAll('text')].map(t=>t.getBoundingClientRect())];
    const x0=Math.min(...rs.map(r=>r.left)), y0=Math.min(...rs.map(r=>r.top)), x1=Math.max(...rs.map(r=>r.right)), y1=Math.max(...rs.map(r=>r.bottom));
    return {x:x0+scrollX-40, y:y0+scrollY-40, w:x1-x0+80, h:y1-y0+80}`);
  const r = await cdp('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: Math.max(0, box.x), y: Math.max(0, box.y), width: box.w, height: box.h, scale: 3 } });
  fs.writeFileSync(path.join(SHOTS, name + '.png'), Buffer.from(r.data, 'base64'));
}
async function key(k, code, vk, text) {
  await cdp('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk }, text ? { text } : {}));
  await cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk });
}
const errorsSeen = () => events.filter(e => e.method === 'Runtime.exceptionThrown' || (e.method === 'Runtime.consoleAPICalled' && e.params.type === 'error') || (e.method === 'Log.entryAdded' && e.params.entry.level === 'error'))
  .map(e => JSON.stringify(e.params).slice(0, 300));


const FIG = `
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const fig=id=>document.getElementById(id);
  const go=async(id,a)=>{fig(id).querySelector('[data-a='+a+']').click(); await wait(20);};
  const to=async(id,n)=>{await go(id,'again'); for(let i=1;i<n;i++) await go(id,'next');};
  const now=id=>fig(id).querySelector('.pf-now').textContent;
`;
/* 沙盘（图 2 = M5，图 3 = M6）：只通过界面元素操作 */
const SB = `
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  let F=null, R=null; const q=s=>R.querySelector(s);
  const use=id=>{F=document.getElementById(id); R=F.querySelector('.sim');};
  const radio=async(name,v)=>{const r=q('input[name='+name+'][value="'+v+'"]');r.click();await wait(20);};
  const noPred=async()=>{const c=q('[data-sb=predon]'); if(c&&c.checked){c.click();} await wait(10);};
  const run=async()=>{q('[data-sb=go]').click();await wait(30);};
  const end=async()=>{q('[data-sb=end]').click();await wait(30);};
  const reads=()=>[...R.querySelectorAll('.sheet:not(.wait)')].map(s=>({nw:(s.querySelectorAll('.read .big')[1]||{}).textContent,cash:(s.querySelectorAll('.read .big')[0]||{}).textContent,lbl:(s.querySelector('.lbl')||{}).textContent||''}));
  const gap=()=>(R.querySelector('.sb-out .gap')||{}).textContent||'';
`;

test.before(async () => { await startServer(); await startChrome(); });
test.after(() => { try { ws.close(); } catch (e) {} try { chrome.kill(); } catch (e) {} server.close(); });

test('桌面 1280：加载无报错、无横向滚动；分步图都停在第 1 步，等待 3 秒后仍不自动前进；每张图有类型标签', async () => {
  await viewport(1280, 900);
  await load();
  const r = await evaluate(`return {figs:[...document.querySelectorAll('.pf[data-step]')].map(f=>[f.id,f.dataset.step]),
    over:document.documentElement.scrollWidth-innerWidth, h1:document.querySelector('h1').textContent,
    imgs:document.images.length, steps:[...document.querySelectorAll('.pf-steps')].map(e=>getComputedStyle(e).display),
    toc:[...document.querySelectorAll('#toc a')].map(a=>a.getAttribute('href')), reader:[...document.scripts].map(s=>s.getAttribute('src')),
    kinds:[...document.querySelectorAll('article .pf')].map(f=>f.id+':'+(f.querySelector('.kind')||{}).textContent),
    tbl:[...document.querySelectorAll('article .pf')].filter(f=>!f.querySelector('details.tbl')).map(f=>f.id)}`);
  assert.deepEqual(errorsSeen(), []);
  assert.deepEqual(r.figs.map(x => x[0]), ['fig1', 'fig5']);
  r.figs.forEach(([id, s]) => assert.equal(s, '1', id + ' 初始应在第 1 步'));
  assert.ok(r.over <= 0, '横向滚动 ' + r.over);
  assert.equal(r.h1, '1907 年，一场失败的铜矿股逼空，为什么让纽约的信托公司门前排起长队？');
  assert.equal(r.imgs, 1, '页面应只有开场这一张照片');
  assert.ok(r.steps.every(d => d === 'none'));
  assert.deepEqual(r.toc, ['#s1', '#s2', '#s3', '#s4', '#s5', '#s6', '#s7', '#s8', '#s9', '#s10', '#keys', '#srcs']);
  assert.ok(r.reader.includes('../S02-02/reader.js'));
  assert.deepEqual(r.kinds, ['fig1:史实', 'fig2:模型 · 示意数字', 'fig3:模型 · 示意数字', 'fig4:史实', 'fig5:示意', 'fig6:史实']);
  assert.deepEqual(r.tbl, ['fig4', 'fig5'], '图 4（文字链，打印时另有文字版）和图 5（文字说明逐步给出）之外，每张图都有表格视图');
  await shot('S09-03-desktop-hero', false);
  await shot('S09-03-desktop-full', true);
  const still = await evaluate(`for (const f of document.querySelectorAll('.pf[data-step]')) f.scrollIntoView({block:'center'});
    await new Promise(r=>setTimeout(r,3000)); return [...document.querySelectorAll('.pf[data-step]')].map(f=>f.dataset.step)`);
  assert.deepEqual(still, ['1', '1']);
});

test('reader.js 未修改，且在本页工作：目录高亮、进度条前进、点目录后焦点落在标题', async () => {
  const a = fs.readFileSync(path.join(ROOT, 'site/lessons/S02-02/reader.js'));
  assert.ok(!fs.existsSync(path.join(ROOT, 'site/lessons/S09-03/reader.js')), '不应复制一份 reader.js');
  assert.ok(a.length > 0);
  const r = await evaluate(`window.scrollTo(0,0); await new Promise(r=>setTimeout(r,200));
    const p0=getComputedStyle(document.getElementById('rprog')).transform;
    document.querySelector('#toc a[href="#s4"]').click();
    for(let i=0;i<40;i++){ await new Promise(r=>setTimeout(r,100)); const c=document.querySelector('#toc a[aria-current]'); if(c&&c.getAttribute('href')==='#s4'&&i>6) break; }
    return {p0, p1:getComputedStyle(document.getElementById('rprog')).transform, cur:(document.querySelector('#toc a[aria-current]')||{}).getAttribute&&document.querySelector('#toc a[aria-current]').getAttribute('href'), focus:document.activeElement.id}`);
  assert.notEqual(r.p0, r.p1, '进度条应前进');
  assert.equal(r.cur, '#s4');
  assert.equal(r.focus, 'h-s4');
});

test('图 1：圈只表示直接会员；10-21 只标"已宣布终止"、10-22 才变灰虚线；美国信托 / 林肯 / 布鲁克林的未知关系不画线', async () => {
  const r = await evaluate(FIG + `
    const ag=()=>{const g=[...fig('fig1').querySelectorAll('g.e.agency')].find(x=>/尼克博克由国民商业银行/.test(x.querySelector('title').textContent)); return g?{cls:g.getAttribute('class'), lab:[...g.querySelectorAll('text')].map(t=>t.textContent).join(''), dash:getComputedStyle(g.querySelector('polyline')).strokeDasharray}:null;};
    const st={}; for(const n of [1,5,6,10]){ await to('fig1',n); st[n]={ag:ag(), marks:[...fig('fig1').querySelectorAll('.mk text')].map(t=>t.textContent), now:now('fig1'), ghost:!!fig('fig1').querySelector('g.n.ghost')}; }
    const lines=[...fig('fig1').querySelectorAll('g.e title')].map(t=>t.textContent).join('|');
    const nodes=n=>{const g=fig('fig1').querySelector('g.n[data-id='+n+']'); return [...g.querySelectorAll('text')].map(t=>t.textContent).join('');};
    return {st, lines, TCA:nodes('TCA'), LIN:nodes('LIN'), BRK:nodes('BRK'), KNI:fig('fig1').querySelector('g.n[data-id=KNI]').getAttribute('class'), cnt:fig('fig1').querySelector('.cnt').textContent,
      eq:fig('fig1').querySelector('.legend .eq').textContent, lg:fig('fig1').querySelector('.legend').textContent, tv:fig('fig1').querySelector('.tv').textContent, vb:fig('fig1').querySelector('.pf-stage svg').getAttribute('viewBox')}`);
  assert.equal(r.cnt, '10 / 10');
  assert.equal(r.eq, '直接会员 ≠ 清算代理 ≠ 紧急援助');
  assert.equal(r.st[1].ag.lab, '清算代理'); assert.equal(r.st[1].ag.dash, 'none');
  assert.equal(r.st[5].ag.lab, '清算代理10-21 已宣布终止'); assert.equal(r.st[5].ag.dash, 'none', '10-21 不画切断');
  assert.ok(r.st[5].marks.includes('✕ 清算所拒绝援助'));
  assert.match(r.st[6].ag.cls, /ended/); assert.equal(r.st[6].ag.lab, '已宣布终止（10-21）实际停止时间未核实', '10-22 的虚线要注明实际停止时间未核实');
  assert.match(r.st[6].now, /实际停止时间未核实/); assert.match(r.st[6].now, /不表示代理服务在哪一刻真正停止/);
  assert.ok(!/实际停止/.test(r.st[5].ag.lab), '10-21 只标"已宣布"');
  assert.match(r.lg, /灰虚线：已宣布终止（实际停止时间未核实）/);
  assert.match(r.tv, /服务实际停止的时间未核实/); assert.notEqual(r.st[6].ag.dash, 'none');
  assert.ok(r.st[6].marks.includes('暂停营业'));
  assert.ok(!r.st[6].marks.includes('✕ 清算所拒绝援助'), '"被拒"标记只在 10-21 这一步');
  assert.equal(r.st[1].ghost, false); assert.equal(r.st[10].ghost, true, '两家布鲁克林信托公司在后面的步骤才出现');
  assert.match(r.KNI, /m-non/, '尼克博克不在圈内');
  assert.match(r.TCA, /清算代理关系未确立/); assert.match(r.LIN, /清算代理关系未确立/); assert.match(r.BRK, /纽约清算所会员身份：本课未核实/);
  assert.ok(!/美国信托公司由|林肯信托由/.test(r.lines), '不应为美国信托 / 林肯画清算代理线');
  assert.match(r.tv, /清算代理关系未确立/);
  assert.equal(r.vb, '0 70 700 630');
  for (let n = 1; n <= 10; n++) { await evaluate(FIG + `await to('fig1',${n}); return 1`); await shotOf('#fig1 .pf-stage', 'S09-03-desktop-fig1-step' + String(n).padStart(2, '0'), 0); }
  for (const n of [5, 6]) await zoomAgency('S09-03-desktop-fig1-agency-zoom-' + String(n).padStart(2, '0'), n);
});

test('图 5：四步；没有凭证时现金付出、有凭证时现金留下', async () => {
  const r = await evaluate(FIG + `const o=[]; await to('fig5',1); for(let i=1;i<=4;i++){ o.push({v:fig('fig5').querySelector('.pf-stage').dataset.v, note:fig('fig5').querySelector('.vnote').textContent}); if(i<4) await go('fig5','next'); }
    return {o, cnt:fig('fig5').querySelector('.cnt').textContent}`);
  assert.equal(r.cnt, '4 / 4');
  assert.deepEqual(r.o.map(x => x.v), ['full', 'out', 'kept', 'kept']);
  assert.match(r.o[1].note, /付出 75 万/); assert.match(r.o[2].note, /75 万现金留在金库/);
});

test('图 6：利率只有三个有记载的点；存款只有两个时点；分类开关只改变突出显示；点一条记载显示来源与核验状态', async () => {
  const r = await evaluate(`const f=document.getElementById('fig6'); const w=f.querySelector('svg.f6w');
    const rates=[...w.querySelectorAll('.rt text')].map(t=>t.textContent), dep=w.querySelector('.dep').textContent, deps=w.querySelectorAll('.dep rect').length;
    const all=w.querySelectorAll('g.nd').length;
    const b=f.querySelector('.cats [data-cat=trust]'); b.click(); await new Promise(r=>setTimeout(r,20));
    const res={rates, dep, deps, all, pressed:b.getAttribute('aria-pressed'), hit:w.querySelectorAll('g.nd.hit').length, filtered:f.classList.contains('filtered'),
      dim:getComputedStyle(w.querySelector('g.nd:not(.hit)')).opacity};
    b.click(); await new Promise(r=>setTimeout(r,20)); res.off=f.classList.contains('filtered'); res.after=w.querySelectorAll('g.nd').length;
    const half=[...w.querySelectorAll('g.nd')].find(g=>g.classList.contains('half')); half.dispatchEvent(new MouseEvent('click',{bubbles:true}));
    res.det=f.querySelector('.f6-det').textContent; res.key=f.querySelector('.f6-key').textContent;
    return res`);
  assert.deepEqual(r.rates, ['70%', '100%', '约 50%']);
  assert.equal(r.deps, 2); assert.match(r.dep, /只有两个时点/);
  assert.equal(r.pressed, 'true'); assert.ok(r.hit > 0 && r.hit < r.all); assert.equal(r.filtered, true); assert.ok(+r.dim < 1, '其他记载变淡');
  assert.equal(r.off, false); assert.equal(r.after, r.all, '分类开关不删除条目');
  assert.match(r.det, /不同来源的说法/);
  assert.match(r.key, /触发事实清楚/); assert.match(r.key, /哪一项最关键仍有争论/);
  await shotOf('#fig6', 'S09-03-desktop-fig6');
});

test('沙盘 M5（图 2）：四个分支都能通过界面复现（+6、−9、+7.5、−7.5）；揭晓前只给区间；历史对照句在沙盘外', async () => {
  const out = {};
  for (const basis of [25, 40]) {
    out[basis] = await evaluate(SB + `use('fig2'); await radio('fig2-basis',${basis}); await run(); await end();
      const before=reads()[0]; const rv=q('.sb-reveal'); const hidden=rv.hidden; const histHidden=F.querySelector('.sb-hist').hidden;
      rv.querySelector('[data-rv=rand]').click(); await wait(30);
      const k1=+rv.querySelector('b').textContent; const r1=Object.assign(reads()[0],{gap:gap()});
      rv.querySelector('[data-rv=other]').click(); await wait(30);
      const k2=+rv.querySelector('b').textContent; const r2=Object.assign(reads()[0],{gap:gap()});
      const h=F.querySelector('.sb-hist');
      return {before, hidden, histHidden, k1, r1, k2, r2, hist:h.textContent, histVis:!h.hidden, histIn:!!h.closest('.sim')}`);
  }
  const at = (o, k) => (o.k1 === k ? o.r1 : o.r2);
  for (const b of [25, 40]) { assert.equal(out[b].hidden, false); assert.deepEqual([out[b].k1, out[b].k2].sort(), [25, 40]); }
  assert.equal(out[25].before.nw, '揭晓前未知：在 −9 到 6 之间');
  assert.equal(out[40].before.nw, '揭晓前未知：在 −7.5 到 7.5 之间');
  assert.equal(out[25].before.cash, '69.75'); assert.equal(out[40].before.cash, '81');
  assert.equal(at(out[25], 40).nw, '6'); assert.match(at(out[25], 40).lbl, /净资产仍为正，但当日可支付现金不足/);
  assert.equal(at(out[25], 25).nw, '−9'); assert.match(at(out[25], 25).lbl, /抵押贷款减值 15（40 → 25）＋ 甩卖损失 4（通知贷款 1、证券 3），超过了原有资本 10，差额为 9/);
  assert.equal(at(out[40], 40).nw, '7.5'); assert.match(at(out[40], 40).lbl, /净资产为正，当日可支付全部提款/);
  assert.equal(at(out[40], 25).nw, '−7.5'); assert.match(at(out[40], 25).gap, /抵押品覆盖缺口 5（借款 30 − 抵押品 25）/);
  assert.match(at(out[40], 25).gap, /不等于出借人的实际信用损失/);
  assert.equal(at(out[40], 40).gap, ''); assert.equal(at(out[25], 25).gap, '');
  assert.equal(out[25].histHidden, true, '揭晓前不显示历史对照句');
  assert.equal(out[25].hist, '在模型里你可以揭晓答案。1907 年 10 月 21 日夜里，没有人能。');
  assert.equal(out[25].histVis, true); assert.equal(out[25].histIn, false, '历史对照句不在沙盘区域里');
  await evaluate(SB + `use('fig2'); await radio('fig2-basis',40); await run(); await end(); F.__sandbox.reveal(25); return 1`);
  await shotOf('#fig2', 'S09-03-desktop-sandbox-M5-40-25');
});

test('沙盘 M6（图 3）：三条路径的读数与手算一致；每一步都有"发生了什么 / 为什么 / 要看出什么"', async () => {
  const r = await evaluate(SB + `use('fig3'); const o={};
    for (const p of [1,2,3]) { await radio('fig3-path',p); await noPred(); await run(); const first=q('.sb-now').textContent; await end(); o[p]={r:reads(), first}; }
    return o`);
  assert.equal(r[1].r[1].nw, '4.5'); assert.match(r[1].r[1].lbl, /当日可支付现金不足/);
  assert.equal(r[2].r[1].nw, '9.375'); assert.match(r[2].r[1].lbl, /当日可支付全部提款/);
  assert.equal(r[3].r[1].nw, '≈9.792');
  for (const p of [1, 2, 3]) assert.match(r[p].first, /发生了什么.*为什么.*要看出什么/);
  await shotOf('#fig3', 'S09-03-desktop-sandbox-M6-1');
});

/* 开场：照片铺底，日期、三个数字和来源说明压在暗部，照片说明在底部遮幅里；桌面和手机都检查可读性与遮挡 */
const HERO = `const f=document.querySelector('figure.ph'), img=f.querySelector('img.ph-img'), cap=f.querySelector('.ph-cap'), sub=f.querySelector('.ph-sub'), big=f.querySelector('.ph-big');
  const fb=f.getBoundingClientRect(), cb=cap.getBoundingClientRect(), sb=sub.getBoundingClientRect(), ib=img.getBoundingClientRect();
  const z=e=>+getComputedStyle(e).zIndex||0;
  return {txt:f.innerText, kids:[...f.children].map(e=>e.tagName.toLowerCase()+'.'+e.className), label:document.getElementById(f.getAttribute('aria-labelledby')).textContent,
    credits:document.querySelector('.credits').innerText, loaded:img.complete&&img.naturalWidth>0, alt:img.alt, href:cap.querySelector('a').getAttribute('href'), cap:cap.textContent,
    fills:Math.abs(ib.width-fb.width)<2&&Math.abs(ib.height-fb.height)<2, capIn:cb.left>=fb.left&&cb.right<=fb.right&&cb.bottom<=fb.bottom+1, capBelowSub:cb.top>=sb.bottom-1,
    textOnTop:z(sub)>z(img)&&z(big)>z(img), bigColor:getComputedStyle(big).color, fh:fb.height}`;
test('开场照片：照片铺满开场、文字压在上层、照片说明在遮幅里且不挡住文字；链接到 NYPL 馆藏；加 ?review 也一样', async () => {
  const get = () => evaluate(HERO);
  const pub = await get();
  assert.ok(!/待核实|预留|内部审阅|版权/.test(pub.txt + pub.credits), '不应出现审阅或版权状态文字');
  assert.deepEqual(pub.kids, ['span.hkind', 'img.ph-img', 'span.ph-shade', 'p.ph-date', 'p.ph-big', 'p.ph-sub', 'figcaption.ph-cap']);
  assert.ok(pub.loaded, '开场照片没有加载'); assert.ok(pub.fills, '照片没有铺满开场');
  assert.ok(pub.alt.length >= 8 && !/尼克博克|10 月 22/.test(pub.alt));
  assert.equal(pub.href, 'https://old-digitalcollections.nypl.org/items/510d47dd-5b2c-a3d9-e040-e00a18064a99');
  assert.equal(pub.cap, '华尔街金融恐慌时期的人群。纽约公共图书馆馆藏，1907 年（馆藏推定）。');
  assert.ok(pub.capIn && pub.capBelowSub, '照片说明超出开场或挡住来源说明');
  assert.ok(pub.textOnTop, '文字应压在照片上层');
  assert.match(pub.txt, /约三个小时/); assert.match(pub.label, /尼克博克信托公司被挤兑的那个上午/);
  assert.match(pub.credits, /纽约公共图书馆/); assert.match(pub.credits, /723882F/);
  await shotOf('figure.ph', 'S09-03-desktop-hero-public', 0);
  await load(PAGE + '?review');
  assert.deepEqual(await get(), pub, '?review 不应改变页面');
  await load();
});

test('沙盘：分步由读者推进；预测可以关闭；M5 没选估价不能开始；模型界面不出现真实机构名和被禁止的措辞', async () => {
  await load();
  const r = await evaluate(SB + `
    use('fig2'); const r0=R.querySelectorAll('input[name=fig2-basis]:checked').length; const goOff=q('[data-sb=go]').disabled;
    use('fig3'); await radio('fig3-path',1); const c=q('[data-sb=predon]'); if(!c.checked) c.click(); await run();
    const pred=!q('.sb-pred').hidden; const opts=[...q('.sb-pred').querySelectorAll('button')].map(b=>b.textContent);
    q('.sb-pred button[data-p="0"]').click(); await wait(30);
    const s1=q('.sb-bar .cnt').textContent; await new Promise(r=>setTimeout(r,1500)); const s1b=q('.sb-bar .cnt').textContent;
    await end(); const res=q('.sb-predres').textContent;
    const all=[];
    use('fig2'); for (const b of [25,40]) { await radio('fig2-basis',b); await run(); await end(); q('[data-rv=rand]').click(); await wait(20); all.push(R.textContent); }
    use('fig3'); for (const p of [1,2,3]) { await radio('fig3-path',p); await noPred(); await run(); await end(); all.push(R.textContent); }
    return {r0, goOff, pred, opts, s1, s1b, res, text:all.join('|')}`);
  assert.equal(r.r0, 0, 'M5 不预选估价'); assert.equal(r.goOff, true, '没选估价时不能开始');
  assert.equal(r.pred, true); assert.deepEqual(r.opts, ['乙撑得过', '乙也撑不过']);
  assert.equal(r.s1, r.s1b, '不自动前进'); assert.match(r.s1, /^1 \//);
  assert.match(r.res, /你的预测：乙撑得过.*模型的结果是：乙也撑不过/);
  for (const bad of ['尼克博克', '摩根', '斯特朗', '商业国民银行', '国民商业银行', '美国信托', '林肯', '纽约', '1907', '无清算安排', '出借人损失', '资不抵债', '没有一家信托公司是会员'])
    assert.ok(!r.text.includes(bad), '模型界面出现了"' + bad + '"');
});

test('键盘：只用键盘就能推进图 1 和沙盘；图 6 的记载可用键盘打开；焦点可见', async () => {
  await evaluate(FIG + `await to('fig1',1); fig('fig1').querySelector('[data-a=next]').focus(); return 1`);
  await key('Enter', 'Enter', 13, '\r');
  const a = await evaluate(`return document.getElementById('fig1').dataset.step`);
  assert.equal(a, '2');
  await evaluate(`const R=document.querySelector('#fig2 .sim'); R.querySelector('input[name=fig2-basis][value="25"]').click(); R.querySelector('[data-sb=go]').focus(); return 1`);
  await key('Enter', 'Enter', 13, '\r');
  const f = await evaluate(`return document.activeElement.dataset.sb`);
  assert.equal(f, 'next', '开始后焦点落在「下一步」');
  await key(' ', 'Space', 32, ' ');
  const b = await evaluate(`return document.querySelector('#fig2 .sb-bar .cnt').textContent`);
  assert.match(b, /^2 \//);
  await key('Tab', 'Tab', 9);
  const ring = await evaluate(`return getComputedStyle(document.activeElement).outlineStyle`);
  assert.match(ring, /^solid/);
  await evaluate(`document.querySelector('#fig6 svg.f6w g.nd').focus(); return 1`);
  await key('Enter', 'Enter', 13, '\r');
  const d = await evaluate(`return document.querySelector('#fig6 .f6-det').textContent`);
  assert.ok(!/点图上的一个点/.test(d), '键盘打开记载');
});

test('减少动态效果：分步图直接显示最后一步和全部步骤；表格展开；页面上没有「改看静态版」按钮；关闭后回到分步版', async () => {
  await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  await load();
  const r = await evaluate(`return {body:document.body.classList.contains('static'), figs:[...document.querySelectorAll('.pf[data-step]')].map(f=>f.dataset.step),
    lists:[...document.querySelectorAll('.pf-steps')].map(e=>[getComputedStyle(e).display, e.children.length]), ctrl:getComputedStyle(document.querySelector('#fig1 .pf-ctrl')).display,
    open:[...document.querySelectorAll('details.tbl')].every(d=>d.open), ghost:!!document.querySelector('#fig1 g.n.ghost'), v:document.querySelector('#fig5 .pf-stage').dataset.v, btn:!!document.getElementById('modebtn')}`);
  assert.equal(r.body, true); assert.deepEqual(r.figs, ['static', 'static']);
  assert.ok(r.lists.every(([d, n]) => d === 'flex' && n > 0)); assert.equal(r.ctrl, 'none');
  assert.equal(r.open, true, '静态版的表格展开'); assert.equal(r.ghost, true, '图 1 显示最后一步'); assert.equal(r.v, 'kept', '图 5 显示最后一步');
  assert.equal(r.btn, false, '页面上不应再有静态版切换按钮');
  await shotOf('#fig1', 'S09-03-reduced-fig1');
  await cdp('Emulation.setEmulatedMedia', { features: [] });
  const back = await evaluate(`await new Promise(r=>setTimeout(r,100)); return [document.getElementById('fig1').dataset.step, document.body.classList.contains('static')]`);
  assert.deepEqual(back, ['1', false]);
});

test('打印：静态版；导出 PDF', async () => {
  await load();
  await cdp('Emulation.setEmulatedMedia', { media: 'print' });
  const r = await evaluate(`return {ctrl:getComputedStyle(document.querySelector('#fig1 .pf-ctrl')).display, steps:getComputedStyle(document.querySelector('#fig1 .pf-steps')).display, toc:getComputedStyle(document.querySelector('.ltoc')).display}`);
  assert.equal(r.ctrl, 'none'); assert.equal(r.steps, 'flex'); assert.equal(r.toc, 'none');
  await cdp('Emulation.setEmulatedMedia', { media: '' });
  const pdf = await cdp('Page.printToPDF', { printBackground: true });
  fs.writeFileSync(path.join(SHOTS, 'S09-03-print.pdf'), Buffer.from(pdf.data, 'base64'));
  assert.ok(Buffer.from(pdf.data, 'base64').length > 50000);
});

test('来源可见：图中每个来源代号都能跳到文末来源区；书目十条', async () => {
  const r = await evaluate(`const codes=[...new Set([...document.querySelectorAll('.srcs-in a')].map(a=>a.getAttribute('href')))];
    return {codes, missing:codes.filter(h=>!document.querySelector(h)), n:document.querySelectorAll('#srcs li:not([id^=src-])').length, keys:document.querySelectorAll('#srcs li[id^=src-]').length, vis:getComputedStyle(document.getElementById('srcs')).display}`);
  assert.deepEqual(r.missing, []); assert.ok(r.codes.length >= 8); assert.equal(r.n, 10); assert.ok(r.keys >= 8); assert.notEqual(r.vis, 'none');
  await shotOf('#srcs', 'S09-03-desktop-sources');
});

test('手机 390：无横向滚动；标题在首屏；图 1、图 6 换成竖排；沙盘可用', async () => {
  await viewport(390, 844, true);
  await load();
  const r = await evaluate(`const over=[];document.querySelectorAll('main *').forEach(e=>{const b=e.getBoundingClientRect(); if(b.width&&b.right>innerWidth+1&&!e.closest('.tblw')) over.push(e.tagName+'.'+e.className)});
    const h=document.querySelector('h1').getBoundingClientRect();
    return {sw:document.documentElement.scrollWidth-innerWidth, over:over.slice(0,8), h1:h.top>=0&&h.bottom<=innerHeight, vb:document.querySelector('#fig1 .pf-stage svg').getAttribute('viewBox'),
      f6:[getComputedStyle(document.querySelector('#fig6 .f6w')).display, getComputedStyle(document.querySelector('#fig6 .f6n')).display]}`);
  assert.ok(r.sw <= 0, '横向滚动 ' + r.sw); assert.deepEqual(r.over, []);
  assert.ok(r.h1, '标题不在首屏');
  assert.equal(r.vb, '0 0 380 990');
  assert.deepEqual(r.f6, ['none', 'block']);
  assert.deepEqual(errorsSeen(), []);
  const hero = await evaluate(HERO);
  assert.ok(hero.loaded && hero.fills && hero.capIn && hero.capBelowSub && hero.textOnTop, '手机开场照片布局：' + JSON.stringify(hero));
  await shot('S09-03-mobile-hero', false);
  await shot('S09-03-mobile-full', true);
  for (let n = 1; n <= 10; n++) { await evaluate(FIG + `await to('fig1',${n}); return 1`); await shotOf('#fig1 .pf-stage', 'S09-03-mobile-fig1-step' + String(n).padStart(2, '0'), 0); }
  for (const n of [5, 6]) await zoomAgency('S09-03-mobile-fig1-agency-zoom-' + String(n).padStart(2, '0'), n);
  const m = await evaluate(SB + `use('fig2'); await radio('fig2-basis',25); await run(); await end(); F.__sandbox.reveal(25); return reads()[0].nw`);
  assert.equal(m, '−9');
  await shotOf('#fig2', 'S09-03-mobile-sandbox-M5', 0);
  await shotOf('#fig6', 'S09-03-mobile-fig6', 0);
  await viewport(1280, 900);
});
