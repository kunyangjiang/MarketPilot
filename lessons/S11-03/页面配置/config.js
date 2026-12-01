// S11-03 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S11-03/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、图 1 与图 3 的 SVG、图 2 的默认画面和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S11-03', 'data.js'), 'utf8'), box);
const D = box.window.S1103Data, p1 = D.p1, minus = D.minus, comma = D.comma;
const f = n => n.toFixed(1);
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;

/* ---------- 开场：形式 D，原创教学图。看十年，有本事和没本事的两位经理，十年平均可能落在哪里：两条曲线大半重叠 ---------- */
function heroSvg(narrow) {
  const W = narrow ? 340 : 640, H = narrow ? 214 : 250, L = narrow ? 10 : 20, R = narrow ? 10 : 20, B = H - (narrow ? 30 : 34), TOP = narrow ? 50 : 56;
  const lo = -5, hi = 7, x = v => L + (v - lo) / (hi - lo) * (W - L - R);
  const pk = D.phi(0) / D.SE, y = d => B - d / pk * (B - TOP);
  const curve = mu => { const pts = []; for (let k = 0; k <= 240; k++) { const v = lo + k * (hi - lo) / 240; pts.push(x(v).toFixed(1) + ',' + y(D.phi((v - mu) / D.SE) / D.SE).toFixed(1)); } return pts; };
  const area = mu => `M${x(lo).toFixed(1)},${B} L${curve(mu).join(' L')} L${x(hi).toFixed(1)},${B} Z`;
  const g = [];
  g.push(`<path class="a0" d="${area(0)}"/><path class="a2" d="${area(D.HERO.skill)}"/>`);
  g.push(`<polyline class="c0" points="${curve(0).join(' ')}"/><polyline class="c2" points="${curve(D.HERO.skill).join(' ')}"/>`);
  g.push(`<line class="mu" x1="${x(0).toFixed(1)}" x2="${x(0).toFixed(1)}" y1="${TOP - 6}" y2="${B}"/><line class="mu" x1="${x(2).toFixed(1)}" x2="${x(2).toFixed(1)}" y1="${TOP - 6}" y2="${B}"/>`);
  // 两个均值之间：只差 2 个百分点
  const by = TOP - 16;
  g.push(`<path class="br" d="M${x(0).toFixed(1)},${by + 6} V${by} H${x(2).toFixed(1)} V${by + 6}"/>`);
  g.push(`<text class="bt" x="${x(1).toFixed(1)}" y="${by - 7}" text-anchor="middle">只差 2 个百分点</text>`);
  // 两条曲线的名字
  const ly = y(pk * 0.62), fs0 = narrow ? 1.35 : 1.25;
  const lg = narrow ? 15 : 18;
  g.push(`<text class="n0" x="${x(-fs0 - 1.1).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="end">没有本事</text><text class="s0" x="${x(-fs0 - 1.1).toFixed(1)}" y="${(ly + lg).toFixed(1)}" text-anchor="end">真实 alpha 0</text>`);
  g.push(`<text class="n2" x="${x(2 + fs0 + 1.1).toFixed(1)}" y="${ly.toFixed(1)}">有本事</text>` + (narrow
    ? `<text class="s2" x="${x(2 + fs0 + 1.1).toFixed(1)}" y="${(ly + lg).toFixed(1)}">真实 alpha</text><text class="s2" x="${x(2 + fs0 + 1.1).toFixed(1)}" y="${(ly + 2 * lg - 1).toFixed(1)}">每年 2%</text>`
    : `<text class="s2" x="${x(2 + fs0 + 1.1).toFixed(1)}" y="${(ly + lg).toFixed(1)}">真实 alpha 每年 2%</text>`));
  // 横轴
  g.push(`<line class="base" x1="${L}" x2="${W - R}" y1="${B}" y2="${B}"/>`);
  (narrow ? [-4, -2, 0, 2, 4, 6] : [-4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]).forEach(v => g.push(`<text class="tk" x="${x(v).toFixed(1)}" y="${B + 17}" text-anchor="middle">${minus(v)}${v === 0 ? '' : '%'}</text>`));
  return `<svg class="${narrow ? 'hdn' : 'hdw'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}
const hero = `    <figure class="hd3" aria-labelledby="hd3-t">
      <div class="hd3-hd"><span id="hd3-t">看十年，两位经理的平均落在哪里</span><span class="hd3-k">原创示意 · 模拟的设定</span></div>
      ${heroSvg(false)}
      ${heroSvg(true)}
      <p class="hd3-ax" aria-hidden="true">十年里平均每年比基准多赚的百分点</p>
      <p class="sr">示意图：两条钟形曲线，画的是两位经理十年平均超额回报可能落到的位置。没有本事的那位以 0 为中心，有本事的那位以每年 2% 为中心，两条曲线都向两边铺开约 ${f(D.SE)} 个百分点，大半重叠</p>
      <p class="hd3-say">两条曲线大半重叠：没有本事的那位十年平均反而更高，大约每四五次就有一次</p>
      <p class="hd3-src">两位经理每年和基准差开的幅度都是 ${D.TE}%，十年平均的标准误差约 ${f(D.SE)} 个百分点。曲线由这个设定算出，不是哪只真实基金</p>
    </figure>`;

/* ---------- 图 1：把基金甲的 14% 拆开（静态堆叠柱） ---------- */
function fig1Svg(narrow) {
  const W = narrow ? 340 : 640, TP = narrow ? 54 : 46, U = narrow ? 11 : 13, LO = -4, HI = 18;
  const y = v => TP + (HI - v) * U, H = y(LO) + 8;
  const geo = narrow ? [{ bx: 34, bw: 50, lx: 90 }, { bx: 186, bw: 50, lx: 242 }] : [{ bx: 84, bw: 104, lx: 198 }, { bx: 368, bw: 104, lx: 482 }];
  const g = [];
  [0, 5, 10, 15].forEach(v => {
    g.push(`<line class="grid" x1="${narrow ? 26 : 44}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}"/>`);
    g.push(`<text class="tk" x="${narrow ? 22 : 38}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`);
  });
  D.BARS.forEach((b, i) => {
    const { bx, bw, lx } = geo[i], c = D.r1(b.contrib), a = D.r1(b.a), sh = D.r1(b.shadow);
    // 标题
    if (narrow) b.short.forEach((s, k) => g.push(`<text class="bh" x="${bx}" y="${15 + k * 18}">${s}</text>`));
    else g.push(`<text class="bh" x="${bx}" y="18">${b.name}</text>`);
    // 三段
    g.push(`<rect class="rf" x="${bx}" y="${y(D.RF)}" width="${bw}" height="${D.RF * U}"/>`);
    g.push(`<rect class="ex" x="${bx}" y="${y(D.RF + b.contrib).toFixed(1)}" width="${bw}" height="${(b.contrib * U).toFixed(1)}"/>`);
    g.push(`<rect class="al" x="${bx}" y="${y(0)}" width="${bw}" height="${(-b.a * U).toFixed(1)}"/>`);
    // 影子与基金甲
    g.push(`<text class="shl" x="${bx + bw / 2}" y="${(y(b.shadow) - 7).toFixed(1)}" text-anchor="middle">影子 ${f(sh)}%</text>`);
    g.push(`<line class="fund" x1="${bx - 6}" x2="${lx + (narrow ? 58 : 80)}" y1="${y(D.FUND)}" y2="${y(D.FUND)}"/>`);
    g.push(`<line class="fund in" x1="${bx}" x2="${bx + bw}" y1="${y(D.FUND)}" y2="${y(D.FUND)}"/>`);
    g.push(`<text class="fl" x="${lx}" y="${y(D.FUND) - 5}">基金甲 ${D.FUND}%</text>`);
    // 各段的名字与数
    const lab = (yy, name, val, cls) => g.push(`<text class="ln${cls ? ' ' + cls : ''}" x="${lx}" y="${yy.toFixed(1)}">${name}</text><text class="lv${cls ? ' ' + cls : ''}" x="${lx}" y="${(yy + (narrow ? 14 : 16)).toFixed(1)}">${val}</text>`);
    lab(y(D.RF + c / 2) - 2, narrow ? (i ? '小盘成长股暴露' : '市场暴露') : b.exp, narrow ? '贡献 ' + f(c) + '%' : f(c) + '%');
    lab(y(D.RF / 2) - 4, '无风险利率', D.RF + '%');
    lab(y(0) + 15, narrow ? '剩下的' : '剩下的（alpha）', p1(a) + '%', 'v');
  });
  g.push(`<line class="zero" x1="${narrow ? 26 : 44}" x2="${W - 6}" y1="${y(0)}" y2="${y(0)}"/>`);
  return `<svg class="${narrow ? 'f1n' : 'f1w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}
const yrs = [1, 2, 3, 4, 5];
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">把基金甲的 14% 拆开</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">两根柱合计都是基金甲的 14%：零线以上是影子组合挣到的，零线以下是基金甲比影子少的</p>
  <div class="pf-stage f1">
    ${fig1Svg(false)}
    ${fig1Svg(true)}
    <p class="sr">左柱用大盘配影子：无风险利率 ${D.RF}%，市场暴露的贡献 ${f(D.r1(D.BARS[0].contrib))}%，影子五年平均 ${f(D.r1(D.BARS[0].shadow))}%，剩下的 ${p1(D.BARS[0].a)}%。右柱用小盘成长股指数配影子：无风险利率 ${D.RF}%，小盘成长股暴露的贡献 ${f(D.r1(D.BARS[1].contrib))}%，影子五年平均 ${f(D.r1(D.BARS[1].shadow))}%，剩下的 ${p1(D.BARS[1].a)}%。两边合计都是基金甲的 ${D.FUND}%</p>
  </div>
  ${tbl('表格：两种影子，同一个 14%', `<table class="bs"><thead><tr><th>影子用的指数</th><th>暴露</th><th>无风险利率</th><th>暴露的贡献</th><th>影子五年平均</th><th>剩下的（alpha）</th><th>基金甲</th></tr></thead><tbody>
    ${D.BARS.map(b => `<tr><td>${b.k === 'm' ? '大盘' : '小盘成长股指数'}</td><td class="n">${b.b.toFixed(2)}</td><td class="n">${D.RF}%</td><td class="n">${f(D.r1(b.contrib))}%</td><td class="n">${f(D.r1(b.shadow))}%</td><td class="n">${p1(b.a)}%</td><td class="n">${D.FUND}%</td></tr>`).join('\n    ')}
  </tbody></table>
  <table class="bs"><caption>五年的回报（%）</caption><thead><tr><th></th>${yrs.map(k => `<th>第 ${k} 年</th>`).join('')}<th>平均</th></tr></thead><tbody>
    ${[['基金甲', D.J], ['大盘', D.MKT], ['小盘成长股指数', D.SG]].map(([n, a]) => `<tr><td>${n}</td>${a.map(v => `<td class="n">${minus(v)}</td>`).join('')}<td class="n">${D.mean(a)}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">全部数字为假设；无风险利率 ${D.RF}%。暴露按五年年度数据估计，很粗：大盘 ${D.BARS[0].b.toFixed(2)}，小盘成长股指数 ${D.BARS[1].b.toFixed(2)}。影子 = 无风险利率 + 暴露 × 指数超出无风险利率的平均部分</p>
</figure>`;

/* ---------- 图 2：要多少年（交互计算） ---------- */
const seg = (k, lab, items, v0) => `<span class="sg"><span class="sgl" id="${k}-l">${lab}</span><span class="seg" role="group" aria-labelledby="${k}-l">${items.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === v0}">${t}</button>`).join('')}</span></span>`;
const o0 = D.read2(D.A.d, D.T.d, D.LINE0, D.POW0);
const yc = (a, te, z, add) => D.years(a, te, z, add).toFixed(1);
const zs = D.LINES.map(l => l.z), add8 = D.POWERS[1].add;
const t2 = `<table class="bs"><caption>跟踪误差 ${D.T.d}% 时所需的年数</caption><thead><tr><th>假设的 alpha</th><th>信息比率</th>${D.LINES.map(l => `<th>一半 · ${l.lab}</th>`).join('')}${D.LINES.map(l => `<th>八成 · ${l.lab}</th>`).join('')}</tr></thead><tbody>
    ${D.ALPHAS.map(a => `<tr><td class="n">${a.toFixed(1)}%</td><td class="n">${(a / D.T.d).toFixed(2)}</td>${zs.map(z => `<td class="n">${yc(a, D.T.d, z, 0)}</td>`).join('')}${zs.map(z => `<td class="n">${yc(a, D.T.d, z, add8)}</td>`).join('')}</tr>`).join('\n    ')}
  </tbody></table>
  <table class="bs"><caption>假设的 alpha 每年 2%，换跟踪误差</caption><thead><tr><th>跟踪误差</th><th>信息比率</th>${D.LINES.map(l => `<th>一半 · ${l.lab}</th>`).join('')}${D.LINES.map(l => `<th>八成 · ${l.lab}</th>`).join('')}</tr></thead><tbody>
    ${[2, 3, 4, 6, 8, 12].map(te => `<tr><td class="n">${te}%</td><td class="n">${(2 / te).toFixed(2)}</td>${zs.map(z => `<td class="n">${yc(2, te, z, 0)}</td>`).join('')}${zs.map(z => `<td class="n">${yc(2, te, z, add8)}</td>`).join('')}</tr>`).join('\n    ')}
  </tbody></table>`;
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">要多少年</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">拖动两个滑块（或用方向键），再选显著性水平和想有多大把握，看期望的 t 值碰到线要多少年</p>
  <div class="ctl f2-ctl">
    <label class="rng" for="fig2-a">假设的真实 alpha（每年） <span class="val" id="fig2-av">${D.A.d}%</span><input type="range" id="fig2-a" min="${D.A.min}" max="${D.A.max}" step="${D.A.step}" value="${D.A.d}" aria-valuetext="每年 ${D.A.d}%"></label>
    <label class="rng" for="fig2-te">跟踪误差 <span class="val" id="fig2-tv">${D.T.d}%</span><input type="range" id="fig2-te" min="${D.T.min}" max="${D.T.max}" step="${D.T.step}" value="${D.T.d}" aria-valuetext="${D.T.d}%"></label>
  </div>
  <div class="ctl f2-ctl2">
    ${seg('fig2-z', '显著性水平', D.LINES.map(l => [l.v, l.lab]), D.LINE0)}
    ${seg('fig2-p', '想有多大把握过线', D.POWERS.map(p => [p.v, p.lab]), D.POW0)}
    <button type="button" data-a="reset" disabled>回到默认</button>
  </div>
  <dl class="outs f2-outs">
    <div class="ox"><dt>所需年数</dt><dd id="fig2-y">${o0.y}</dd></div>
    <div><dt>信息比率</dt><dd id="fig2-ir">${o0.ir}</dd></div>
    <div><dt>期望的 t 值要碰到</dt><dd id="fig2-l">${o0.line}</dd></div>
  </dl>
  <div class="pf-stage f2">
    <div id="fig2-svg">${D.svg2(D.A.d, D.T.d, D.LINE0, D.POW0, false)}${D.svg2(D.A.d, D.T.d, D.LINE0, D.POW0, true)}</div>
  </div>
  <p class="verdict" id="fig2-say" aria-live="polite">${o0.say}</p>
  ${tbl('表格：各种假设下所需的年数', t2)}
  <p class="pf-note">年数 =（线 ÷ 信息比率）²，信息比率 = alpha ÷ 跟踪误差；想有八成把握过线，线再加 0.84，年数约乘 2。跟踪误差当作已知，线按双侧检验定。纵轴只画到 100 年</p>
</figure>`;

/* ---------- 图 3：一千只没有本事的基金（静态直方图，固定种子模拟） ---------- */
const S3 = D.sim3();
function fig3Svg(narrow) {
  const W = narrow ? 340 : 640, H = narrow ? 268 : 302, L = narrow ? 34 : 44, R = narrow ? 8 : 16, TP = 30, B = H - 58;
  const x = v => L + (v + 4) / 8 * (W - L - R), YM = 220, y = n => B - n / YM * (B - TP);
  const g = [];
  // 两边的尾部
  g.push(`<rect class="tail" x="${x(-4).toFixed(1)}" y="${TP - 8}" width="${(x(-1.96) - x(-4)).toFixed(1)}" height="${(B - TP + 8).toFixed(1)}"/>`);
  g.push(`<rect class="tail" x="${x(1.96).toFixed(1)}" y="${TP - 8}" width="${(x(4) - x(1.96)).toFixed(1)}" height="${(B - TP + 8).toFixed(1)}"/>`);
  for (let v = 0; v <= 200; v += 50) {
    g.push(`<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/>`);
    g.push(`<text class="tk" x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`);
  }
  const gap = narrow ? 1 : 2;
  S3.bins.forEach(b => {
    const x0 = x(b.lo) + gap, x1 = x(b.lo + 0.5) - gap;
    g.push(`<rect class="bar" x="${x0.toFixed(1)}" y="${y(b.n).toFixed(1)}" width="${(x1 - x0).toFixed(1)}" height="${(B - y(b.n)).toFixed(1)}"/>`);
    if (!narrow) g.push(`<text class="bn" x="${((x0 + x1) / 2).toFixed(1)}" y="${(y(b.n) - 5).toFixed(1)}" text-anchor="middle">${b.n}</text>`);
  });
  // 理论上的运气分布：每 0.5 一格的期望只数
  const pts = []; for (let k = 0; k <= 160; k++) { const v = -4 + k / 20; pts.push(x(v).toFixed(1) + ',' + y(1000 * 0.5 * D.phi(v)).toFixed(1)); }
  g.push(`<polyline class="nc" points="${pts.join(' ')}"/>`);
  // 三条线
  [[-1.96, '−1.96'], [1.96, '1.96'], [3, '3.0']].forEach(([v, t]) => {
    g.push(`<line class="ln" x1="${x(v).toFixed(1)}" x2="${x(v).toFixed(1)}" y1="${TP - 12}" y2="${B + 16}"/>`);
    g.push(`<text class="lt" x="${x(v).toFixed(1)}" y="${TP - 16}" text-anchor="middle">${t}</text>`);
  });
  // 尾部的只数（手机版只在图下的读数里）
  if (!narrow) {
    g.push(`<text class="tc" x="${((x(-4) + x(-1.96)) / 2).toFixed(1)}" y="${y(110).toFixed(1)}" text-anchor="middle">${S3.dn} 只</text>`);
    g.push(`<text class="tc" x="${((x(1.96) + x(3)) / 2).toFixed(1)}" y="${y(110).toFixed(1)}" text-anchor="middle">${S3.up} 只</text>`);
  }
  // 尾部每一只基金一根短线
  S3.t.filter(v => Math.abs(v) > 1.96).forEach(v => g.push(`<line class="rug" x1="${x(v).toFixed(1)}" x2="${x(v).toFixed(1)}" y1="${B + 3}" y2="${B + 13}"/>`));
  g.push(`<line class="base" x1="${L}" x2="${W - R}" y1="${B}" y2="${B}"/>`);
  (narrow ? [-4, -2, 0, 2, 4] : [-4, -3, -2, -1, 0, 1, 2, 3, 4]).forEach(v => g.push(`<text class="tk" x="${x(v).toFixed(1)}" y="${B + 32}" text-anchor="middle">${minus(v)}</text>`));
  g.push(`<text class="ax" x="${W - R}" y="${H - 6}" text-anchor="end">十年的 t 值</text>`);
  g.push(`<text class="ax" x="${L - 6}" y="${TP - 16}" text-anchor="end">只数</text>`);
  return `<svg class="${narrow ? 'f3n' : 'f3w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}
const bl = v => v.toFixed(1).replace(/^-/, '−');
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">一千只没有本事的基金</span><span class="kind model">模拟</span></figcaption>
  <p class="pf-desc">1,000 只基金的真实 alpha 都是 0，跟踪误差都是 ${D.TE}%，各看十年。每 0.5 一格，数每格有几只</p>
  <div class="pf-stage f3">
    ${fig3Svg(false)}
    ${fig3Svg(true)}
    <p class="f3-key" aria-hidden="true"><span class="ki"><i class="k-bar"></i>模拟的 1,000 只</span><span class="ki"><i class="k-nc"></i>理论上的运气分布</span><span class="ki"><i class="k-rug"></i>t 值在 ±1.96 之外的每一只</span></p>
    <p class="sr">直方图：1,000 只真实 alpha 为零的基金，十年 t 值大多落在 −2 到 2 之间，形状贴着理论上的钟形曲线。t 值高于 1.96 的 ${S3.up} 只，低于 −1.96 的 ${S3.dn} 只，没有一只高于 3.0</p>
  </div>
  <dl class="outs f3-outs">
    <div class="ox"><dt>t 值高于 1.96</dt><dd>${S3.up} 只<small>运气平均会造出约 ${Math.round(S3.expUp)} 只</small></dd></div>
    <div><dt>t 值低于 −1.96</dt><dd>${S3.dn} 只</dd></div>
    <div><dt>t 值高于 3.0</dt><dd>${S3.up3} 只</dd></div>
    <div class="wide"><dt>最好的一只</dt><dd>十年平均每年多 ${f(D.r1(S3.bestMu))} 个百分点<small>t 值 ${S3.bestT.toFixed(2)}</small></dd></div>
  </dl>
  ${tbl('表格：每一格的只数', `<table class="bs"><thead><tr><th>t 值区间</th><th>模拟的只数</th><th>运气分布的期望只数</th></tr></thead><tbody>
    ${S3.bins.map(b => `<tr><td class="n">${bl(b.lo)} 到 ${bl(b.lo + 0.5)}</td><td class="n">${b.n}</td><td class="n">${(1000 * (D.Phi(b.lo + 0.5) - D.Phi(b.lo))).toFixed(1)}</td></tr>`).join('\n    ')}
    <tr class="tot"><td>合计</td><td class="n">${comma(S3.bins.reduce((s, b) => s + b.n, 0))}</td><td></td></tr>
  </tbody></table>`)}
  <p class="pf-note">按固定的随机种子模拟，每只基金每年的超额回报都从同一个分布里抽：平均 0，标准差 ${D.TE}%。t 值 = 十年平均 ÷（${D.TE} ÷ √10）。期望只数按标准正态分布算</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S11-03 课文 v1 候选.md'),
  n: 3,
  q: '一份超额收益里有多少可以用承担的风险解释？剩下的部分，我们能有多大把握说不是运气？',
  goal: '能把一份超额回报拆成市场与因子暴露加剩下的部分，估算在给定显著性水平下认出一定大小的本事需要多长的业绩记录，并解释为什么有限的数据只能削弱、不能消除「只是运气」这个解释',
  desc: 'MarketPilot S11-03：两份十年的业绩记录，没有本事的那位反而更好看。用指数和国库券给基金甲配一个影子组合，扣掉花很少的钱就能买到的暴露，看剩下的 alpha；用 t 值和显著性水平问「是不是运气」，算出认出几个百分点的本事要看多少年；一千只没有本事的基金里为什么总有一些「显著跑赢」，以及对同一批美国基金的两种读法。',
  scripts: ['data.js'],
  hero,
  replace: [
    ['<ol class="flow"><li>基金甲平均 14% ≈ 无风险利率 4% + 市场暴露 1.91 × 大盘超出无风险利率的 6% + 剩下的 −1.5%</li><li>≈ 4% + 11.5% − 1.5%</li></ol>',
      '<div class="fml"><p class="fml-h">基金甲平均 14% ≈ 无风险利率 4% + 市场暴露 1.91 × 大盘超出无风险利率的 6% + 剩下的 −1.5%</p><p class="fml-c">≈ 4% + 11.5% <b>− 1.5%</b></p></div>'],
    ['<ol class="flow"><li>t 值 = 平均每年的 alpha ÷（跟踪误差 ÷ √年数）</li></ol>',
      '<div class="fml"><p class="fml-h">t 值 = 平均每年的 alpha ÷（跟踪误差 ÷ √年数）</p></div>'],
    ['<ol class="flow"><li>期望的 t 值 = 信息比率 × √年数</li><li>要让期望的 t 值达到线：年数 =（线 ÷ 信息比率）²</li></ol>',
      '<div class="fml"><p class="fml-h">期望的 t 值 = 信息比率 × √年数</p><p class="fml-c"><span>要让期望的 t 值达到线</span>年数 =（线 ÷ 信息比率）²</p></div>']
  ],
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创示意。基金甲、大盘与小盘成长股指数的回报、两位经理的记录和一千只基金都是本课的教学假设或按固定随机种子的模拟；没有画出任何真实基金、指数或研究论文里的数据</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>墨黑：暴露挣来的部分、模拟的基金、有本事的那位<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：剩下的 alpha、理论上的运气分布、没有本事的那位<br><span class="sw" style="border-top:3px dashed var(--ink)"></span>虚线：基金甲的实际回报、要过的线</div>
      <div><b>史实与模型</b>各图都是假设或模拟，没有一只真实基金。基金甲和两只指数五年的回报、无风险利率 4% 是本课的假设；图 2 是按公式算的教学模型，跟踪误差当作已知；开场与图 3 按跟踪误差 6% 的设定算出或抽出。法玛和弗伦奇、哈维和刘等研究的数字只在正文转述，不进任何图</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
