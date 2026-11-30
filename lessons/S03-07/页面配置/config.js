// S03-07 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字和盈亏图的绘制函数只有一份：site/lessons/S03-07/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场图和各图的表格视图
// 本课不用照片；全部是课文写明的假设数，没有任何第三方价格
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S03-07', 'data.js'), 'utf8'), box);
const D = box.window.S0307Data, m = D.m;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 开场：四条盈亏线（形式 D，原创教学图；不动，不可点） ---------- */
const SHAPE = {
  bc: { t: '买入看涨', a: '最多亏 $3.00', b: '赚多少，没有上限', end: 'up' },
  sc: { t: '卖出看涨', a: '最多赚 $3.00', b: '亏多少，没有上限', end: 'down' },
  bp: { t: '买入看跌', a: '最多亏 $2.75', b: '最多赚 $47.25', end: 'cap' },
  sp: { t: '卖出看跌', a: '最多赚 $2.75', b: '最多亏 $47.25', end: 'cap' }
};
function mini(k) {
  const f = s => D.pay[k](s, 'pl');
  const c = D.chart({ W: 200, H: 112, L: 6, R: 194, T: 8, B: 104, x0: 0, x1: 100, y0: -55, y1: 55, lines: [{ f, bp: [0, 50, 100], cls: k[0] === 'b' ? 'pri' : 'sel' }], yt: [0], yf: () => '', xt: [], xf: () => '',
    extra(x, y, n) { return '<line class="vl" x1="' + n(x(50)) + '" x2="' + n(x(50)) + '" y1="8" y2="104"/>'; } });
  return `<svg viewBox="0 0 200 112" aria-hidden="true">${c.g.replace(/<text[^>]*>[^<]*<\/text>/g, '')}</svg>`;
}
const heroCells = D.KEYS.map(k => `<div class="sh ${k[0] === 'b' ? 'buy' : 'sell'}"><p class="sh-t"><b>${SHAPE[k].t}</b><small>${k[0] === 'b' ? '买方' : '卖方'}</small></p>${mini(k)}<p class="sh-n"><span>${SHAPE[k].a}</span><span class="${/没有上限/.test(SHAPE[k].b) && k === 'sc' ? 'inf' : ''}">${SHAPE[k].b}</span></p></div>`).join('');

/* ---------- 表格视图 ---------- */
const t1 = [40, 50, 53, 60, 70];
const rows1 = `<tr><th scope="row">到期收益</th>${t1.map(s => `<td class="n">${m(D.pay.bc(s, 'pay'), 0)}</td>`).join('')}</tr><tr><th scope="row">减去权利金后的盈亏</th>${t1.map(s => `<td class="n">${m(D.pay.bc(s, 'pl'), 0, true)}</td>`).join('')}</tr>`;
const rows2 = D.PRESETS.map(s => `<tr><td class="n">${m(s, s % 1 ? 2 : 0)}</td>${D.KEYS.map(k => `<td class="n">${m(D.pay[k](s, 'pl'), 2, true)}</td>`).join('')}</tr>`).join('');
const rows2c = D.PRESETS.map(s => `<tr><td class="n">${m(s, s % 1 ? 2 : 0)}</td>${D.KEYS.map(k => `<td class="n">${m(D.pay[k](s, 'pay'), 2, true)}</td>`).join('')}</tr>`).join('');
const rows3 = [['只持有股票', 'only'], ['加买行权价 $50 的看跌（' + m(D.fee50) + '）', 'k50'], ['加买行权价 $45 的看跌（' + m(D.fee45) + '）', 'k45']]
  .map(([lab, k]) => `<tr><th scope="row">${lab}</th>${D.COLS3.map(s => { const v = D.ins[k](s); return `<td class="n">${v === 0 ? '$0' : m(v, 0, true)}</td>`; }).join('')}</tr>`).join('');

const presets = D.PRESETS.map(s => `<button type="button" data-s="${s}" aria-pressed="${s === 50}">${m(s, s % 1 ? 2 : 0)}</button>`).join('');
const cells = D.KEYS.map(k => `<div class="cell ${k[0] === 'b' ? 'buy' : 'sell'}" data-k="${k}"><p class="ct"><b>${D.NAMES[k]}</b></p><svg viewBox="0 0 300 196" aria-hidden="true"></svg><p class="cp"></p><p class="cv"></p></div>`).join('');

module.exports = {
  md: path.join(__dirname, '..', 'S03-07 课文 v1 候选.md'),
  n: 7,
  q: '期权的买方和卖方，各自承担什么？',
  goal: '能画出四种基本期权头寸到期时的盈亏线，说出买方的风险有底、卖方的风险为什么大，并解释持有股票再买看跌期权为什么像买保险',
  desc: 'MarketPilot S03-07：期权给买方权利、给卖方义务。买入与卖出看涨、看跌四种头寸的盈亏形状，盈亏平衡点，卖方为什么要交保证金，以及给股票买一份看跌期权的保险。',
  scripts: ['data.js'],
  hero: `    <figure class="shapes" aria-labelledby="shapes-t">
      <div class="shapes-hd"><span id="shapes-t">同一份合约，两边的形状</span><span class="shapes-x">每股 · 行权价 $50 · 到期时的盈亏</span></div>
      <div class="shapes-g">${heroCells}</div>
      <p class="shapes-n">买方：亏损有底。卖方：收益有顶。同一列的两个图互为镜像，一方所得正是另一方所失</p>
    </figure>`,
  credits: `  <p class="credits">开场与课内各图均为原创示意，所有价格都是课文假设的数；北岭电池、小林是虚构的。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：买方的盈亏线<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：卖方的盈亏线<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：当前价位、盈亏平衡点<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：行权价、到期收益、对照</div>
      <div><b>史实与模型</b>本课没有任何真实价格。北岭电池、小林和所有价格，权利金 $3.00、$2.75、$0.90，都是为了说明形状假设的数；权利金到底怎样算，要等后面讲衍生品定价时。图 1 至图 3 都是教学模型，只看到期那一天，不计钱的时间价值和手续费</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">画出一条盈亏线</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">买入看涨：行权价 $50，权利金每股 $3</p>
  <div class="pf-stage f1"><svg class="f1w" id="fig1-w" viewBox="0 0 640 330" aria-hidden="true"></svg><svg class="f1n" id="fig1-n" viewBox="0 0 360 350" aria-hidden="true"></svg></div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：几个到期价位（每股）</summary><div class="tblw"><table class="bs"><thead><tr><th>到期时的股价</th>${t1.map(s => `<th>$${s}</th>`).join('')}</tr></thead><tbody>${rows1}</tbody></table></div></details>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">拖动到期时的股价：四种头寸的盈亏</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">行权价 $50；看涨权利金每股 $3.00，看跌权利金每股 $2.75。同一列的两个图互为镜像</p>
  <div class="ctl">
    <span class="seg" role="group" aria-label="看什么" id="fig2-mode"><button type="button" data-k="pl" aria-pressed="true">盈亏（扣除权利金）</button><button type="button" data-k="pay" aria-pressed="false">到期收益</button></span>
    <span class="seg" role="group" aria-label="按什么算" id="fig2-unit"><button type="button" data-k="1" aria-pressed="true">每股</button><button type="button" data-k="100" aria-pressed="false">每张（×100）</button></span>
  </div>
  <div class="pf-stage f2"><div class="f2g">${cells}</div></div>
  <div class="f2pre" id="fig2-pre" role="group" aria-label="常用价位">${presets}</div>
  <div class="f2sl">
    <p class="verdict" id="fig2-out" aria-live="polite"></p>
    <div class="ctl"><label class="rng" for="fig2-s">到期时的股价 <span class="val" id="fig2-sv">$50.00</span><input type="range" id="fig2-s" min="0" max="100" step="0.25" value="50"></label></div>
  </div>
  <p class="pf-note">滑块止于 $100 只为画面。卖出看涨的线在右端一直向下：股价没有上限，亏损也没有。课文里的 $150，每张亏 $9,700</p>
  <details class="tbl"><summary>表格：九个价位的盈亏与到期收益（每股）</summary><div class="tblw">
    <table class="bs"><caption>盈亏（扣除权利金）</caption><thead><tr><th>到期股价</th>${D.KEYS.map(k => `<th>${D.NAMES[k]}</th>`).join('')}</tr></thead><tbody>${rows2}</tbody></table>
    <table class="bs"><caption>到期收益（不扣权利金）</caption><thead><tr><th>到期股价</th>${D.KEYS.map(k => `<th>${D.NAMES[k]}</th>`).join('')}</tr></thead><tbody>${rows2c}</tbody></table>
  </div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">给 600 股买一份保险</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">纵轴是相对今天市值 $30,000 的变化，不是相对小林的买入成本</p>
  <div class="ctl"><span class="seg" role="group" aria-label="选一种做法" id="fig3-sel"><button type="button" data-k="only" aria-pressed="true">只持有股票</button><button type="button" data-k="k50" aria-pressed="false">加买行权价 $50 的看跌</button><button type="button" data-k="k45" aria-pressed="false">加买行权价 $45 的看跌</button></span></div>
  <div class="pf-stage f3"><svg class="f3w" id="fig3-w" viewBox="0 0 640 330" aria-hidden="true"></svg><svg class="f3n" id="fig3-n" viewBox="0 0 360 350" aria-hidden="true"></svg></div>
  <div class="f3sl">
    <ul class="f3-rows" aria-label="三种做法在这个价位的结果">
      <li class="f3r" data-k="only"><i class="sw c-only"></i><span class="rl">只持有股票</span><b class="rv"></b></li>
      <li class="f3r" data-k="k50"><i class="sw c-k50"></i><span class="rl">加买行权价 $50 的看跌（${m(D.fee50)}）</span><b class="rv"></b></li>
      <li class="f3r" data-k="k45"><i class="sw c-k45"></i><span class="rl">加买行权价 $45 的看跌（${m(D.fee45)}）</span><b class="rv"></b></li>
    </ul>
    <p class="sr" id="fig3-out" aria-live="polite"></p>
    <div class="ctl"><label class="rng" for="fig3-s">到期时的股价 <span class="val" id="fig3-sv">$50</span><input type="range" id="fig3-s" min="20" max="80" step="1" value="50"></label></div>
  </div>
  <details class="tbl"><summary>表格：六个价位</summary><div class="tblw"><table class="bs"><thead><tr><th>到期时的股价</th>${D.COLS3.map(s => `<th>$${s}</th>`).join('')}</tr></thead><tbody>${rows3}</tbody></table></div></details>
  <p class="pf-note">行权价 $45 的一份，每股前 $5 的下跌自己承担，相当于带免赔额的保险</p>
</figure>`
  }
};
