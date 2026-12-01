// S11-01 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S11-01/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、各图的默认画面与表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S11-01', 'data.js'), 'utf8'), box);
const D = box.window.S1101Data, pct = D.pct, spct = D.spct, usd = D.usd, f1 = D.f1, MINUS = D.MINUS;
const MD = path.join(__dirname, '..', 'S11-01 课文 v1 候选.md');
const f = n => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '');

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;

/* ---------- 开场：形式 D，原创教学图。基金甲的 20% 与借一倍钱买大盘的 20%，并排拆开 ---------- */
const H = D.HERO, gOwn = H.own * H.idx / 100, gLoan = H.loan * H.idx / 100, cost = H.loan * H.rate / 100, net = gOwn + gLoan - cost;
const P = v => v / H.own * 100;     // 金额折成自有资金的百分比
const JIA = D.J[D.J.length - 1];
const sgn = (v, s) => (v < 0 ? MINUS : '+') + s;
function heroSvg(narrow) {
  const W = narrow ? 340 : 640, T = narrow ? 40 : 46, SC = narrow ? 5.6 : 7.6;
  const y0 = T + 24 * SC, y = v => y0 - v * SC, H2 = y0 + (narrow ? 40 : 46);
  const bw = narrow ? 36 : 62, cx = narrow ? [36, 118, 174, 230, 304] : [80, 250, 346, 442, 566];
  const divX = narrow ? 76 : 165;
  const g = [];
  g.push(`<text class="gh" x="${narrow ? 4 : 18}" y="16">基金甲</text>`);
  g.push(`<text class="gh" x="${divX + (narrow ? 10 : 22)}" y="16">${narrow ? '借一倍钱买大盘' : '十分钟复刻：借一倍钱买大盘'}</text>`);
  g.push(`<line class="dv" x1="${divX}" x2="${divX}" y1="4" y2="${f(H2 - 4)}"/>`);
  g.push(`<line class="z" x1="4" x2="${W - 4}" y1="${f(y0)}" y2="${f(y0)}"/>`);
  // 同样 20% 的虚线
  const p20 = P(net);
  g.push(`<line class="eq" x1="${cx[0] + bw / 2}" x2="${cx[4] - bw / 2}" y1="${f(y(p20))}" y2="${f(y(p20))}"/>`);
  const bars = [
    [0, 0, JIA, 'jia', spct(JIA), '去年', ''],
    [1, 0, P(gOwn), 'own', spct(P(gOwn)), narrow ? '自有的钱' : '自有的钱涨', sgn(gOwn, usd(gOwn))],
    [2, P(gOwn), P(gOwn + gLoan), 'loan', spct(P(gLoan)), narrow ? '借来的钱' : '借来的钱也涨', sgn(gLoan, usd(gLoan))],
    [3, P(gOwn + gLoan), P(net), 'int', MINUS + pct(P(cost)), '付利息', sgn(-cost, usd(cost))],
    [4, 0, P(net), 'tot', spct(P(net)), '合计', sgn(net, usd(net))]
  ];
  bars.forEach(([k, a, b, cls, lab, c1, c2]) => {
    const top = y(Math.max(a, b)), bot = y(Math.min(a, b)), x = cx[k] - bw / 2;
    g.push(`<rect class="${cls}" x="${f(x)}" y="${f(top)}" width="${bw}" height="${f(bot - top)}" rx="3"/>`);
    const up = b >= a;
    g.push(`<text class="v ${cls}" x="${cx[k]}" y="${f(up ? top - 7 : bot + 16)}" text-anchor="middle">${lab}</text>`);
    g.push(`<text class="c1" x="${cx[k]}" y="${f(y0 + 18)}" text-anchor="middle">${c1}</text>`);
    if (c2) g.push(`<text class="c2" x="${cx[k]}" y="${f(y0 + 35)}" text-anchor="middle">${c2}</text>`);
  });
  // 台阶之间的细虚线
  [[1, 2, P(gOwn)], [2, 3, P(gOwn + gLoan)], [3, 4, P(net)]].forEach(([a, b, v]) =>
    g.push(`<line class="st" x1="${cx[a] + bw / 2}" x2="${cx[b] - bw / 2}" y1="${f(y(v))}" y2="${f(y(v))}"/>`));
  g.push(`<text class="eql" x="${divX + 8}" y="${f(y(p20) - 7)}">同样 ${pct(p20)}</text>`);
  return `<svg class="${narrow ? 'h11n' : 'h11w'}" viewBox="0 0 ${W} ${f(H2)}" aria-hidden="true">${g.join('')}</svg>`;
}
const ASKS = ['和谁比', '冒了多大的险', '看了多长时间', '扣掉了多少成本'];
const hero = `    <figure class="h11" aria-labelledby="h11-t">
      <div class="h11-hd"><span id="h11-t">同一个 ${pct(JIA)}，两种来历</span><span class="h11-k">原创示意 · 数字为本课假设</span></div>
      ${heroSvg(false)}
      ${heroSvg(true)}
      <p class="sr">示意图：左边是基金甲去年的回报 ${spct(JIA)}。右边是借一倍钱买大盘：自有的 ${usd(H.own)} 涨 ${H.idx}%，赚 ${usd(gOwn)}；借来的 ${usd(H.loan)} 也涨 ${H.idx}%，赚 ${usd(gLoan)}；付利息 ${usd(cost)}；合计赚 ${usd(net)}，同样是自有资金的 ${pct(P(net))}</p>
      <div class="h11-q"><span class="h11-ql">四个追问</span><ol>${ASKS.map((a, i) => `<li><b>${i + 1}</b>${a}</li>`).join('')}</ol></div>
      <p class="h11-src">自有 ${usd(H.own)}，再按 ${H.rate}% 借 ${usd(H.loan)}，全部买进跟踪大盘的指数基金；指数基金去年连股息涨 ${H.idx}%</p>
    </figure>`;

/* ---------- 图 1：给基金乙加杠杆（交互计算） ---------- */
const o0 = D.out1(D.L0, D.RATE0), t0 = o0.t, J0 = D.txt(D.JIA);
const trow = (L, r, lab) => { const t = D.txt(D.stat(D.lev(L, r))); return `<tr><td>${lab || D.lx(L)}</td><td>${t.yrs.replace(/　/g, '、')}</td><td class="n">${t.m}</td><td class="n">${t.v}</td><td class="n">${t.s}</td><td class="n">${t.d}</td><td class="n">${t.w}</td></tr>`; };
const head = '<thead><tr><th>杠杆</th><th>五年各年的回报</th><th>平均</th><th>波动率</th><th>夏普比率</th><th>最大回撤</th><th>$10,000 五年后</th></tr></thead>';
const fixRows = D.FIX.map(p => { const t = D.txt(p.st); return `<tr><td>${p.name}</td><td>${t.yrs.replace(/　/g, '、')}</td><td class="n">${t.m}</td><td class="n">${t.v}</td><td class="n">${t.s}</td><td class="n">${t.d}</td><td class="n">${t.w}</td></tr>`; }).join('');
const t1 = `<table class="bs"><caption>基金乙，借钱的利率 4%</caption>${head}<tbody>${D.LS.map(L => trow(L, 4)).join('')}</tbody></table>
    <table class="bs"><caption>基金乙，借钱的利率 6%（1 倍及以下与 4% 相同）</caption>${head}<tbody>${D.LS.filter(L => L > 1).map(L => trow(L, 6)).join('')}</tbody></table>
    <table class="bs"><caption>图上固定的三个点</caption>${head.replace('杠杆', '组合')}<tbody>${fixRows}</tbody></table>`;
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">给基金乙加杠杆</span><span class="kind model">交互计算 · 数字均为假设</span></figcaption>
  <p class="pf-desc">拖动滑块（或用方向键）调基金乙的杠杆倍数，再切换借钱的利率，看基金乙的点沿哪条线走</p>
  <div class="ctl f1-ctl">
    <label class="rng" for="fig1-l">基金乙的杠杆倍数 <span class="val" id="fig1-lv">${D.lx(D.L0)}</span><input type="range" id="fig1-l" min="0" max="3" step="0.5" value="${D.L0}" aria-valuetext="${D.lx(D.L0)}"></label>
    <span class="sg"><span class="sgl" id="fig1-r-l">借钱的利率</span><span class="seg" id="fig1-r" role="group" aria-labelledby="fig1-r-l">${D.RATES.map(r => `<button type="button" data-v="${r}" aria-pressed="${r === D.RATE0}">${r}%</button>`).join('')}</span></span>
    <button type="button" data-a="reset" disabled>回到默认</button>
  </div>
  <div class="pf-stage f1">
    <div id="fig1-svg">${D.svg1(D.L0, D.RATE0, false)}${D.svg1(D.L0, D.RATE0, true)}</div>
    <p class="f1-key" aria-hidden="true"><span><i class="k-cur"></i>当前的基金乙</span><span><i class="k-ln"></i>基金乙的杠杆线</span><span><i class="k-fx"></i>固定的点</span><span><i class="k-rf"></i>国库券</span><span>点旁的数是夏普比率</span></p>
  </div>
  <p class="sr">散点图：横轴是波动率，纵轴是平均回报。国库券在 4%、波动率 0；基金甲平均 ${J0.m}、波动率 ${J0.v}，夏普比率 ${J0.s}；大盘平均 ${D.txt(D.FIX[1].st).m}、波动率 ${D.txt(D.FIX[1].st).v}，夏普比率 ${D.txt(D.FIX[1].st).s}；借一倍钱买大盘平均 ${D.txt(D.FIX[2].st).m}、波动率 ${D.txt(D.FIX[2].st).v}，夏普比率 ${D.txt(D.FIX[2].st).s}。基金乙加减杠杆的点在一条从 4% 出发的直线上，夏普比率都是 0.71，基金甲在这条线下方</p>
  <dl class="outs f1-outs">
    <div class="yr"><dt>五年各年的回报</dt><dd id="fig1-y">${t0.yrs}</dd></div>
    <div><dt>平均</dt><dd id="fig1-m">${t0.m}</dd></div>
    <div><dt>波动率</dt><dd id="fig1-v">${t0.v}</dd></div>
    <div class="hi"><dt>夏普比率</dt><dd id="fig1-s">${t0.s}</dd></div>
    <div><dt>最大回撤</dt><dd id="fig1-d">${t0.d}</dd></div>
    <div class="wl"><dt>$10,000 五年后</dt><dd id="fig1-w">${t0.w}</dd></div>
  </dl>
  <p class="f1-cmp"><b>对照 · 基金甲</b>平均 ${J0.m}，波动率 ${J0.v}，夏普比率 ${J0.s}，最大回撤 ${J0.d}，五年后${J0.w}</p>
  <p class="verdict" id="fig1-say" aria-live="polite">${o0.say}</p>
  ${tbl('表格：每一档杠杆的五年成绩', t1)}
  <p class="pf-note">0 倍表示全部放在国库券里，0.5 倍表示一半在基金乙、一半在国库券，大于 1 倍时借钱，借的部分按借钱的利率付息；国库券始终按 4% 计。波动率用五年的年度回报算出，只作比较之用；借款按每年固定利率计，不计保证金要求与被迫卖出的风险</p>
</figure>`;

/* ---------- 图 2：换一个起点（分步表） ---------- */
const yrs = D.J.map((a, i) => `<li class="f2-yr"><span class="y">第 ${i + 1} 年</span><b>${spct(a)}</b><small>${spct(D.I[i])}</small></li>`).join('');
const rows2 = D.WIN.map(w => `<tr data-s="${w.k}"><td class="k">${w.k} 年</td><td class="n">${f1(w.a)}%</td><td class="n">${f1(w.b)}%</td><td class="n">${w.dt}</td></tr>`).join('');
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">换一个起点</span><span class="kind model">简化例子 · 数字均为假设</span></figcaption>
  <p class="pf-desc">都截止到去年年底，只是往前算的年数不同。点「下一步」，一次加一行</p>
  <div class="pf-stage f2">
    <div class="f2-tl">
      <p class="f2-tlh"><span>五年里的每一年 · 大字基金甲，小字大盘</span><b id="fig2-win">往前算 1 年</b></p>
      <ol class="f2-yrs">${yrs}</ol>
      <p class="f2-hitn" id="fig2-hitn" hidden>第 2 年的 ${spct(D.J[1])} 进入窗口</p>
    </div>
    <div class="tblw"><table class="bs f2-t"><thead><tr><th>往前算</th><th>基金甲（每年）</th><th>大盘（每年）</th><th>相差（个百分点）</th></tr></thead><tbody>${rows2}</tbody></table></div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">每一行是那段时间的回报连乘之后，换算成每年按多少复利增长（几何平均）。五年的算术平均是 ${pct(D.mean(D.J))}，一直拿着的人每年实际只增长约 ${f1(D.WIN[4].a)}%</p>
</figure>`;

/* 图 2 本身就是课文那张「换一个起点」的表，课文里紧跟在图后的同一张表不再重复 */
const { convert } = require(path.join(__dirname, '..', '..', '..', 'site', 'tools', 'lesson-build', 'md2html.js'));
const raw = convert(fs.readFileSync(MD, 'utf8')).body;
const afterFig2 = raw.slice(raw.indexOf('<!--FIG:2-->') + '<!--FIG:2-->\n'.length).split('\n')[0];
if (!/^<div class="tblw"><table class="bs">.*往前算/.test(afterFig2)) throw new Error('图 2 后面不是「换一个起点」的表');

module.exports = {
  md: MD,
  n: 1,
  q: '评价一份业绩至少要问哪几个问题？',
  goal: '能对一份业绩提出基准、风险、时间长度和成本四个追问',
  desc: 'MarketPilot S11-01：一则「去年赚了 20%」的基金宣传，借钱买指数十分钟就能复刻。用基准、风险、时间、成本四个追问拆开这个数：尺子怎么选，夏普比率为什么不受杠杆影响，换一个起点结论怎样翻转，费用为什么年年复利。',
  scripts: ['data.js'],
  hero,
  replace: [
    ['<ol class="flow"><li>夏普比率 =（平均回报 − 无风险利率）÷ 波动率</li></ol>', '<div class="fml"><p>夏普比率 =（平均回报 − 无风险利率）÷ 波动率</p></div>'],
    [afterFig2, '']
  ],
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创示意。基金甲、基金乙和它们的各年回报，大盘与小盘成长股指数的回报，借钱的利率，都是本课的教学假设；没有画出任何真实基金、指数、价格或利率的序列</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>墨黑：基金甲、固定的点、自有的钱<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：基金乙的杠杆线、借来的钱<br><span class="sw" style="border-top:2px dashed var(--ink)"></span>虚线：同样的回报、借钱 4% 时的原线<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：当前的基金乙、当前这一步</div>
      <div><b>史实与模型</b>基金甲、基金乙、大盘与小盘成长股指数的各年回报都是本课的假设，不是任何真实基金或指数；开场与两张图都由这些假设算出。夏普与弗伦奇的研究、美国证券交易委员会和中国证监会的规定只在正文转述，不进图</div>`,
  figs: { 1: fig1, 2: fig2 }
};
