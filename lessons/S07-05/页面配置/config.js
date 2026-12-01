// S07-05 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 模型只有一份：site/lessons/S07-05/model.js（浏览器里点按钮时也用它）。这里在生成页面时用同一份代码跑模型，
// 画出图 1、图 3 和开场的柱线图，算出图 4 参数地图的 35 格与「比例固定」的 5 格，以及各图的表格视图
const path = require('path');
const SITE = path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S07-05');
const M = require(path.join(SITE, 'model.js'));
const P = require(path.join(SITE, 'plot.js'));
const { fmt, int } = P;
const B0 = M.BASE;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 两次运行：B 段 = 原文参数；A 段 = 从众与偏离回归都为 0（比例固定）。都用随机种子 1 ---------- */
const RB = M.simulate(B0, { seed: 1 }), RA = M.simulate(M.params({ an: 0, ap: 0 }), { seed: 1 });
const sB = M.summary(RB.r), sA = M.summary(RA.r);
const Y1 = Math.max(P.scaleFor(RA.r), P.scaleFor(RB.r));          // 两段共用的纵轴：±6%
/* 正态分布的参照：每一万天超出 4 个标准差的天数（与数值核验脚本同一个 erfc 近似） */
const erfc = x => { const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
  const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
  return x >= 0 ? r : 2 - r; };
const NORMAL4 = fmt(erfc(4 / Math.SQRT2) * 1e4);

/* ---------- 开场：四条规则，和按它们算出的一万天 ---------- */
function heroStrip() {
  const c = { L: 2, R: 478, T: 4, B: 76, lo: -Y1, hi: Y1, bins: 476, base: 0, cls: 'bar' };
  return `<svg viewBox="0 0 480 80" aria-hidden="true">${P.chart(RB.r, c)}</svg>`;
}

/* ---------- 图 1：两段一万天 ---------- */
function f1Row(k) {
  const r = k === 'A' ? RA.r : RB.r;
  return `<div class="f1-row" data-seg="${k}">
      <p class="f1-h"><b>${k} 段</b><span>第 1 到第 10,000 天的日回报</span></p>
      ${P.returns(r, Y1, false, 150)}${P.returns(r, Y1, true, 132)}
      <dl class="f1-st" aria-live="polite">
        <div><dt>超额峰度</dt><dd data-v="k">··</dd></div>
        <div><dt>超出 4 个标准差的日子</dt><dd data-v="t4">··</dd></div>
        <div><dt>绝对回报相隔 10 天的自相关</dt><dd data-v="a10">··</dd></div>
      </dl>
    </div>`;
}
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">两段一万天</span><span class="kind model">模拟</span></figcaption>
  <p class="pf-desc f1-warn">两段都是模型模拟，不是真实市场的数据</p>
  <div class="pf-stage f1">
    ${f1Row('A')}
    ${f1Row('B')}
  </div>
  <div class="f1-go"><button type="button" class="pri" id="fig1-go" aria-expanded="false">显示数字</button><span class="f1-ref">正态分布的参照：一万天里超出 4 个标准差约 ${NORMAL4} 天</span></div>
  <p class="f1-live" id="fig1-live" hidden>数字由本页在你点按钮时现场计算：同一组规则，随机种子 1</p>
  <p class="sr">两段日回报，各一万天，纵轴都是 ${'−' + Y1}% 到 +${Y1}%。A 段大的涨跌零散分布；B 段有几段集中的动荡期。A 段：超额峰度约 ${fmt(sA.k)}，超出 4 个标准差的日子 ${sA.t4} 天，绝对回报相隔 10 天的自相关约 ${fmt(sA.a[10])}。B 段：超额峰度约 ${fmt(sB.k)}，超出 4 个标准差的日子 ${sB.t4} 天，绝对回报相隔 10 天的自相关约 ${fmt(sB.a[10])}</p>
  <details class="tbl"><summary>表格：两段的三个数</summary><div class="tblw"><table class="bs"><thead><tr><th></th><th>超额峰度</th><th>超出 4 个标准差的日子</th><th>绝对回报相隔 10 天的自相关</th></tr></thead><tbody>
    <tr><td>A 段</td><td class="n">${fmt(sA.k)}</td><td class="n">${sA.t4} 天</td><td class="n">${fmt(sA.a[10])}</td></tr>
    <tr><td>B 段</td><td class="n">${fmt(sB.k)}</td><td class="n">${sB.t4} 天</td><td class="n">${fmt(sB.a[10])}</td></tr>
    <tr><td>正态分布</td><td class="n">0</td><td class="n">约 ${NORMAL4} 天</td><td class="n">0</td></tr>
  </tbody></table></div></details>
  <p class="pf-note">两段只差一个设定，下文说明</p>
</figure>`;

/* ---------- 图 2：模型里的一天 ---------- */
const ex = { df: B0.phi * (-0.10) + 0.5, dc: B0.chi * 0.01 - 1.0 };
ex.agg = 0.7 * ex.df + 0.3 * ex.dc; ex.det = 0.7 * B0.phi * (-0.10) + 0.3 * B0.chi * 0.01;
function sCurve() {
  const L = 40, R = 290, T = 12, Bt = 128, a0 = -5, a1 = 5;
  const x = a => L + (a - a0) / (a1 - a0) * (R - L), y = v => Bt - v * (Bt - T);
  let d = '';
  for (let i = 0; i <= 100; i++) { const a = a0 + (a1 - a0) * i / 100; d += (i ? 'L' : 'M') + x(a).toFixed(1) + ' ' + y(1 / (1 + Math.exp(-B0.beta * a))).toFixed(1); }
  const g = [];
  for (const [v, t] of [[0, '0'], [0.5, '50%'], [1, '100%']]) g.push(`<line class="gl" x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}"/><text class="ty" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${t}</text>`);
  for (const a of [-4, 0, 4]) g.push(`<text class="tx" x="${x(a)}" y="${Bt + 16}" text-anchor="middle">${a > 0 ? '+' + a : a < 0 ? '−' + -a : '0'}</text>`);
  g.push(`<path class="sc" d="${d}"/>`);
  g.push(`<line class="mk" x1="${x(0)}" x2="${x(0)}" y1="${Bt}" y2="${y(0.5)}"/><line class="mk" x1="${L}" x2="${x(0)}" y1="${y(0.5)}" y2="${y(0.5)}"/><circle class="dot" cx="${x(0)}" cy="${y(0.5)}" r="5"/>`);
  g.push(`<text class="lb" x="${x(0) + 10}" y="${y(0.5) + 18}">吸引力为 0 → 各占一半</text>`);
  g.push(`<text class="ax" x="${R}" y="${Bt + 34}" text-anchor="end">吸引力 →</text><text class="ax" x="${L}" y="${T - 2}" text-anchor="start" dy="-2">第二天基本面型的比例</text>`);
  return `<svg class="f2s" viewBox="0 0 300 168" aria-hidden="true">${g.join('')}</svg>`;
}
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">模型里的一天</span><span class="kind model">模型规则 · 原文参数</span></figcaption>
  <div class="pf-stage f2">
    <div class="f2-two">
      <section class="f2c" data-s="1" aria-labelledby="f2c1"><h3 id="f2c1"><i>1</i>基本面型下单</h3>
        <p class="rule">订单 = <b>${B0.phi.toFixed(2)}</b> ×（基本价值 − 价格）+ 噪声</p>
        <p class="par">反应强度 ${B0.phi.toFixed(2)} · 噪声标准差 ${B0.sf}</p></section>
      <section class="f2c" data-s="2" aria-labelledby="f2c2"><h3 id="f2c2"><i>2</i>趋势型下单</h3>
        <p class="rule">订单 = <b>${B0.chi.toFixed(2)}</b> ×（今天的价格 − 昨天的价格）+ 噪声</p>
        <p class="par">反应强度 ${B0.chi.toFixed(2)} · 噪声标准差 ${B0.sc}</p></section>
    </div>
    <section class="f2c" data-s="3" aria-labelledby="f2c3"><h3 id="f2c3"><i>3</i>做市商定价</h3>
      <p class="rule">价格调整 = <b>${B0.mu}</b> ×（基本面型比例 × 基本面型订单 + 趋势型比例 × 趋势型订单）</p>
      <div class="f2-ex"><p class="exh">走一遍：价格高于价值 10%，今天涨 1%，基本面型占 70%；噪声 +0.5 与 −1.0</p>
        <p>0.7 × ${fmt(ex.df, 3)} + 0.3 ×（${fmt(ex.dc, 3)}）≈ <b>${fmt(ex.agg, 4)}</b>，价格调高约 ${fmt(100 * B0.mu * ex.agg, 3)}%</p>
        <p class="ns">去掉噪声：只剩 ${fmt(ex.det, 4)}，价格本该下调</p></div></section>
    <section class="f2c" data-s="4" aria-labelledby="f2c4"><h3 id="f2c4"><i>4</i>收盘后换组</h3>
      <div class="f2-sw">
        <div><p class="rule">吸引力 = 偏好 + 从众 + 偏离回归</p>
          <ul class="terms"><li><b>偏好</b>${fmt(B0.ao, 3)}<small>负数：略偏向趋势型</small></li><li><b>从众</b>${B0.an} × 两组比例之差<small>人多的一组更吸引人</small></li><li><b>偏离回归</b>${B0.ap} × 偏离的平方<small>偏得越远，越多人回到基本面型</small></li></ul></div>
        ${sCurve()}
      </div></section>
    <p class="f2-back" data-s="5"><span class="arr" aria-hidden="true">↺</span><b>第二天</b>带着新的人数比例，回到第 1 步</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：一天的四步</summary><div class="tblw"><table class="bs"><thead><tr><th>步骤</th><th>谁</th><th>规则</th><th>原文参数</th></tr></thead><tbody>
    <tr><td>1</td><td>基本面型</td><td>订单 = 反应强度 ×（基本价值 − 价格）+ 噪声</td><td>反应强度 ${B0.phi.toFixed(2)}，噪声标准差 ${B0.sf}</td></tr>
    <tr><td>2</td><td>趋势型</td><td>订单 = 反应强度 ×（今天的价格 − 昨天的价格）+ 噪声</td><td>反应强度 ${B0.chi.toFixed(2)}，噪声标准差 ${B0.sc}</td></tr>
    <tr><td>3</td><td>做市商</td><td>两类订单按人数比例加总，价格调整 = 系数 × 买卖之差</td><td>系数 ${B0.mu}</td></tr>
    <tr><td>4</td><td>全体交易者</td><td>吸引力 = 偏好 + 从众 × 两组比例之差 + 偏离回归 × 偏离的平方；吸引力越高，第二天基本面型越多，吸引力为 0 时各占一半</td><td>偏好 ${fmt(B0.ao, 3)}，从众 ${B0.an}，偏离回归 ${B0.ap}</td></tr>
  </tbody></table></div></details>
</figure>`;

/* ---------- 图 3：动荡的时候，谁在市场上（B 段） ---------- */
const absB = Array.from(RB.r, Math.abs);
const grp = { hi: [], mid: [], lo: [] };
for (let i = 0; i < absB.length; i++) (RB.nc[i] > 0.5 ? grp.hi : RB.nc[i] < 0.2 ? grp.lo : grp.mid).push(absB[i]);
const avg = a => a.reduce((s, v) => s + v, 0) / a.length;
const top100 = [...absB.keys()].sort((a, b) => absB[b] - absB[a]).slice(0, 100);
const top100hi = top100.filter(i => RB.nc[i] > 0.5).length;
const F3 = { hi: grp.hi.length, mid: grp.mid.length, lo: grp.lo.length, mhi: fmt(avg(grp.hi)), mmid: fmt(avg(grp.mid)), mlo: fmt(avg(grp.lo)), top100hi };
function fig3Svg(narrow) {
  const W = narrow ? 340 : 640, L = narrow ? 34 : 44, R = W - 6, bins = narrow ? 300 : 590, id = narrow ? 'f3h-n' : 'f3h-w';
  const top = { L, R, T: 8, B: 118, lo: -Y1, hi: Y1, bins, yt: P.yTicksR(Y1), base: 0, cls: 'bar' };
  const bot = { L, R, T: 140, B: 226, lo: 0, hi: 1, bins, yt: [[0, '0'], [0.5, '50%'], [1, '100%']], xt: true, narrow, base: null, cls: 'ncb' };
  const spans = P.runs(RB.nc, v => v > 0.5, Math.ceil(10000 / bins));
  return `<svg class="${narrow ? 'nw' : 'wd'}" viewBox="0 0 ${W} 250" aria-hidden="true">
    <defs><pattern id="${id}" patternUnits="userSpaceOnUse" width="6" height="6" patternTransform="rotate(45)"><rect width="6" height="6" class="hb"/><line x1="0" y1="0" x2="0" y2="6" class="hl"/></pattern></defs>
    <g data-s="3" class="f3-sh">${P.shade(spans, 10000, { L, R, top: 4, bot: 228 }, 'sh').replace(/class="sh"/g, `class="sh" fill="url(#${id})"`)}</g>
    <g data-s="1">${P.chart(RB.r, top)}<text class="gt" x="${L + 4}" y="${top.T + 12}">每天的回报</text></g>
    <g data-s="2">${P.chart(RB.nc, bot)}<line class="half" x1="${L}" x2="${R}" y1="${(bot.B - 0.5 * (bot.B - bot.T)).toFixed(1)}" y2="${(bot.B - 0.5 * (bot.B - bot.T)).toFixed(1)}"/><text class="gt" x="${L + 4}" y="${bot.T + 12}">趋势型的比例</text></g>
  </svg>`;
}
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t" data-hi="${int(F3.hi)}" data-lo="${int(F3.lo)}" data-mhi="${F3.mhi}" data-mlo="${F3.mlo}" data-top="${F3.top100hi}">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">动荡的时候，谁在市场上</span><span class="kind model">模拟</span></figcaption>
  <p class="pf-desc">B 段：原文参数，随机种子 1</p>
  <div class="pf-stage f3">
    <div class="f3-plot">${fig3Svg(false)}${fig3Svg(true)}</div>
    <dl class="f3-side" data-s="3">
      <div><dt><span class="sw-h"></span>趋势型过半</dt><dd><b>${int(F3.hi)} 天</b>绝对回报平均约 ${F3.mhi}%</dd></div>
      <div><dt>趋势型不到两成</dt><dd><b>${int(F3.lo)} 天</b>平均约 ${F3.mlo}%</dd></div>
      <div class="top"><dt>涨跌最大的 100 天</dt><dd><b>${F3.top100hi === 100 ? '全部' : F3.top100hi + ' 天'}</b>落在趋势型过半的日子里</dd></div>
    </dl>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="sr">上图是 B 段每天的回报，下图是当天趋势型的比例，斜纹标出趋势型超过一半的日子。趋势型过半的 ${int(F3.hi)} 天，绝对回报平均约 ${F3.mhi}%；两成到一半的 ${int(F3.mid)} 天，平均约 ${F3.mmid}%；不到两成的 ${int(F3.lo)} 天，平均约 ${F3.mlo}%。涨跌最大的 100 天中有 ${F3.top100hi} 天落在趋势型过半的日子里</p>
  <details class="tbl"><summary>表格：按趋势型的比例分组</summary><div class="tblw"><table class="bs"><thead><tr><th>当天趋势型的比例</th><th>天数</th><th>绝对回报的平均</th></tr></thead><tbody>
    <tr><td>超过一半</td><td class="n">${int(F3.hi)}</td><td class="n">${F3.mhi}%</td></tr>
    <tr><td>两成到一半</td><td class="n">${int(F3.mid)}</td><td class="n">${F3.mmid}%</td></tr>
    <tr><td>不到两成</td><td class="n">${int(F3.lo)}</td><td class="n">${F3.mlo}%</td></tr>
  </tbody></table></div></details>
  <p class="pf-note">一万天画不下一万根线：每一列合并相邻的几天，画出其中最低到最高</p>
</figure>`;

/* ---------- 图 4：参数地图（35 格 + 比例固定 5 格，都是种子 1 到 5 的平均） ---------- */
const MAPD = M.map();
const AN = M.MAP.AN, SC = M.MAP.SC, FX = M.MAP.FIXED;
const KMAX = 5, AMAX = 0.25;                                  // 颜色的满格：超额峰度 5、自相关 0.25
const pct = x => Math.round(x * 100) + '%';
function cellTd(c, lab, attrs, orig) {
  const cl = M.classify(c), h = P.heat(c.k / KMAX);
  const name = `${lab}，超额峰度 ${fmt(c.k)}，${cl}`;
  return `<td role="gridcell" tabindex="${orig ? 0 : -1}" class="c ${cl === '有' ? 'yes' : cl === '微弱' ? 'weak' : 'no'}${orig ? ' orig' : ''}${h.dark ? ' dk' : ''}" style="background:${h.bg}" ${attrs} data-k="${c.k}" data-a="${c.a10}" data-cl="${cl}" data-lab="${lab}" aria-label="${name}" aria-selected="false"><span>${fmt(c.k)}</span></td>`;
}
const gridRows = SC.map((sc, r) => `<tr><th scope="row">${sc}${r === 0 ? '<small>同基本面型</small>' : ''}</th>${AN.map((an, j) =>
  cellTd(MAPD.grid[r][j], `从众 ${an.toFixed(an === 1.79 ? 2 : 1)}，趋势型噪声 ${sc}`, `data-an="${an}" data-sc="${sc}"`, sc === B0.sc && an === B0.an)).join('')}</tr>`).join('\n      ');
const fixedRow = `<tr><th scope="row">比例固定</th>${FX.map((x, j) => cellTd(MAPD.fixed[j], `比例固定，趋势型占 ${pct(x)}`, `data-fx="${x}"`, false)).join('')}</tr>`;
const tblRows = (val) => SC.map((sc, r) => `<tr><th scope="row">${sc}</th>${AN.map((an, j) => `<td class="n">${val(MAPD.grid[r][j])}</td>`).join('')}</tr>`).join('');
const tblHead = `<thead><tr><th>趋势型噪声 ＼ 从众</th>${AN.map(a => `<th>${a.toFixed(a === 1.79 ? 2 : 1)}</th>`).join('')}</tr></thead>`;
const fig4 = `<figure class="pf" id="fig4" aria-labelledby="fig4-t" data-kmax="${KMAX}" data-amax="${AMAX}" data-y="${Y1}">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">参数地图</span><span class="kind model">模拟</span></figcaption>
  <p class="pf-desc">点任何一格，下面画出这组参数在随机种子 1 下的一万天；也可以用方向键移动、回车选中</p>
  <div class="ctl"><span class="seg" role="group" aria-label="格子里显示哪一个数" id="fig4-seg"><button type="button" data-m="k" aria-pressed="true">超额峰度</button><button type="button" data-m="a" aria-pressed="false">绝对回报滞后 10 天的自相关</button></span></div>
  <div class="pf-stage f4">
    <p class="f4-x" aria-hidden="true"><span class="wd">从众系数 →</span><span class="nw">从众 →</span></p>
    <table class="f4g" role="grid" id="fig4-grid" aria-label="参数地图：横向是从众系数，纵向是趋势型的噪声">
      <thead><tr><th scope="col"><span class="wd">趋势型噪声 ↓</span><span class="nw">噪声 ↓</span></th>${AN.map(a => `<th scope="col">${a.toFixed(a === 1.79 ? 2 : 1)}</th>`).join('')}</tr></thead>
      <tbody>
      ${gridRows}
      </tbody>
    </table>
    <table class="f4g f4f" role="grid" id="fig4-fixed" aria-label="比例固定：从众与偏离回归都为 0，趋势型的比例固定">
      <thead><tr><th scope="col"><span class="wd">趋势型固定占</span><span class="nw">固定占</span></th>${FX.map(x => `<th scope="col">${pct(x)}</th>`).join('')}</tr></thead>
      <tbody>${fixedRow}</tbody>
    </table>
    <div class="f4-key" aria-hidden="true">
      <span class="ramp"><i style="background:linear-gradient(90deg,${[0, 0.25, 0.5, 0.75, 1].map(t => P.heat(t).bg).join(',')})"></i><em id="fig4-r0">0</em><em id="fig4-r1">${KMAX} 以上</em></span>
      <span><b class="k yes"></b>两样都有</span><span><b class="k weak"></b>微弱</span><span><b class="k no"></b>两样都没有</span><span><b class="k orig"></b>原文参数</span>
    </div>
  </div>
  <div class="f4-pv" id="fig4-pv">
    <p class="f4-hint" id="fig4-hint">还没有选格子。点上面任何一格，这里画出那组参数的一次运行</p>
    <div id="fig4-run" hidden>
      <p class="f4-ph" id="fig4-ph" aria-live="polite"></p>
      <div class="f4-plot" id="fig4-plot"></div>
      <dl class="f4-st" id="fig4-st"></dl>
    </div>
  </div>
  <p class="pf-note">每格是种子 1 到 5 的平均；有 / 微弱 / 无 的划分是本课的教学约定；除横轴、纵轴两项外，其余参数都是原文参数。地图上的 40 格由本页的同一份模型代码预先算好；下面的预览在你点格子时现场计算</p>
  <details class="tbl"><summary>表格：地图的数字</summary><div class="tblw">
    <table class="bs"><caption>超额峰度（种子 1 到 5 平均）</caption>${tblHead}<tbody>${tblRows(c => fmt(c.k))}</tbody></table>
    <table class="bs"><caption>绝对回报滞后 10 天的自相关（种子 1 到 5 平均）</caption>${tblHead}<tbody>${tblRows(c => fmt(c.a10))}</tbody></table>
    <table class="bs"><caption>分类（本课的教学约定）</caption>${tblHead}<tbody>${tblRows(c => M.classify(c))}</tbody></table>
    <table class="bs"><caption>比例固定（从众与偏离回归都为 0）</caption><thead><tr><th>趋势型固定占</th><th>超额峰度</th><th>滞后 10 天的自相关</th><th>分类</th></tr></thead><tbody>${FX.map((x, j) => `<tr><td>${pct(x)}</td><td class="n">${fmt(MAPD.fixed[j].k)}</td><td class="n">${fmt(MAPD.fixed[j].a10)}</td><td>${M.classify(MAPD.fixed[j])}</td></tr>`).join('')}</tbody></table>
  </div></details>
</figure>`;

/* 图 4 之后：去泡沫实验室（site/lab/bubble/，同一个模型，读者自己调参数）的唯一入口 */
const labLink = `
<p class="lab-go"><a href="../../lab/bubble/">在泡沫实验室里自己调参数 →</a></p>`;

module.exports = {
  md: path.join(__dirname, '..', 'S07-05 课文 v1 候选.md'),
  n: 5,
  q: '基于主体的模型能解释什么，不能证明什么？',
  goal: '能描述一个指定的基本面 / 趋势交易者模型，说明在哪些参数条件下它会产生肥尾和波动聚集、在哪些条件下不会，并解释「复现」与「解释」的区别',
  desc: 'MarketPilot S07-05：基本面型、趋势型和做市商的四条规则，让电脑一天一天算出价格。肥尾和波动聚集在哪些参数下长出来、在哪些参数下长不出来，以及复现为什么不等于解释。',
  scripts: ['model.js', 'plot.js'],
  hero: `    <figure class="rules" aria-labelledby="rules-t">
      <div class="rules-hd"><span id="rules-t">一个市场 · 四条规则</span><span class="rules-no">每天算一遍</span></div>
      <ol class="rules-l">
        <li><b>基本面型</b><span>订单 = ${B0.phi.toFixed(2)} ×（价值 − 价格）+ 噪声</span></li>
        <li><b>趋势型</b><span>订单 = ${B0.chi.toFixed(2)} ×（今天 − 昨天）+ 噪声</span></li>
        <li><b>做市商</b><span>调价 = ${B0.mu} × 买卖之差</span></li>
        <li><b>换组</b><span>吸引力 = 偏好 + 从众 + 偏离回归</span></li>
      </ol>
      <div class="rules-out">${heroStrip()}<p>照这四条规则算出的一万天 · 模型模拟</p></div>
      <figcaption class="rules-src">规则与参数：弗兰克与韦斯特霍夫的模型（2011）</figcaption>
    </figure>`,
  credits: `  <p class="credits"><b>图</b> 开场与课内各图均为原创。图中的每一天都由本页的模型代码按固定的随机种子算出，模型与原文参数取自 Franke 与 Westerhoff，BERG Working Paper No. 78（2011），没有使用任何市场的价格数据</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑竖线：每天的回报<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：趋势型的比例<br><span class="sw" style="border-top:8px solid var(--pale)"></span>浅紫斜纹：趋势型过半的日子<br><span class="sw" style="border-top:2px solid var(--ink)"></span>图 4 实线框：两样都有<br><span class="sw" style="border-top:2px dashed var(--ink)"></span>图 4 虚线框：微弱</div>
      <div><b>史实与模型</b>本课的回报、人数比例和参数地图都是模型模拟，不是任何真实市场的数据。规则和原文参数取自弗兰克与韦斯特霍夫的论文，图 1 的 A 段、图 4 里横轴纵轴的其他取值是本课改动的教学参数。正文里标普 500 和日元的几个数是引用的统计量，没有画成图</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3, 4: fig4 + labLink }
};
