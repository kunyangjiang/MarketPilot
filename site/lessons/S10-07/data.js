/* S10-07 的数字：全部是本课的假设（不具名基金、本钱、汇率跳动），与课文和本课的数值核验脚本一致。图 1 的画面和表格都由这里算出 */
(function () {
  'use strict';
  const D = {};
  D.n1 = v => { const r = Math.round(v * 10) / 10; return (Object.is(r, -0) ? 0 : r).toFixed(1); };
  D.n2 = v => (Math.round(v * 100) / 100).toFixed(2);
  D.num = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  /* ---------- 利差交易的账 ---------- */
  // 汇率写作 1 美元换多少日元；借 15 亿日元（1%），按 156 换成美元存一年（4%）
  const A = D.A = { S0: 156, iU: 0.04, iJ: 0.01, JPY: 15e8 };
  A.B = A.JPY / A.S0;                    // 961.54 万美元
  A.USD1 = A.B * (1 + A.iU);             // 1,000 万美元
  A.OWE = A.JPY * (1 + A.iJ);            // 15.15 亿日元
  A.carry = A.USD1 - A.OWE / A.S0;       // 汇率不变的一年利差 28.85 万美元
  A.monthly = A.carry / 12;              // 每月 2.40 万美元
  A.BE = A.OWE / A.USD1;                 // 盈亏平衡 151.5

  /* ---------- 图 1：第二天的汇率 × 本钱 ---------- */
  D.RATES = [156, 152, 150, 148, 145, 142, 140];
  D.KS = [100, 200];                     // 万美元
  D.S_DEF = 145; D.K_DEF = 100;
  const W = x => x / 1e4;
  D.wipe = K => A.JPY / (A.B + K * 1e4); // 本钱亏光的汇率：100 万约 141.30，200 万约 129.14
  D.row = function (S, K) {
    const loss = A.JPY / S - A.B;         // 第二天跳到 S 的账面亏损（不计一天利息）
    return { S, K, owe: W(A.JPY / S), loss: W(loss), share: loss / (K * 1e4), months: loss / A.monthly, short: loss > K * 1e4 };
  };
  D.rows = D.RATES.map(S => ({ S, a: D.row(S, 100), b: D.row(S, 200) }));

  /* 图 1 的台阶图：横轴是月份，纵轴是万美元。每个月一级台阶（2.40 万）；这一跳的亏损 = 一段竖直的「电梯」，
   * 底下的括号标出它相当于几级台阶；横虚线是本钱。宽版、窄版同一套算法，浏览器和配置文件都用它 */
  D.MONTHS = 48; D.YMAX = 120;
  D.svg1 = function (S, K, narrow) {
    const L = narrow ? { W: 340, H: 300, l: 38, r: 326, t: 30, b: 246, fs: 13 } : { W: 760, H: 300, l: 52, r: 738, t: 28, b: 240, fs: 14 };
    const x = m => L.l + m / D.MONTHS * (L.r - L.l), y = v => L.b - v / D.YMAX * (L.b - L.t);
    const f = v => (Math.round(v * 10) / 10).toString();
    const r = D.row(S, K), m = r.months, g = [];
    // 网格与纵轴
    [0, 40, 80, 120].forEach(v => g.push(`<line class="gd" x1="${L.l}" x2="${L.r}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${L.l - 7}" y="${f(y(v) + 4)}" text-anchor="end">${v}</text>`));
    g.push(`<text class="ax" x="${L.l - 7}" y="${L.t - 12}" text-anchor="start" dx="${narrow ? -30 : -44}">万美元</text>`);
    // 横轴：每 12 个月一格
    for (let k = 0; k <= D.MONTHS; k += 12) g.push(`<line class="tk" x1="${f(x(k))}" x2="${f(x(k))}" y1="${L.b}" y2="${L.b + 5}"/><text class="ax" x="${f(x(k))}" y="${L.b + 19}" text-anchor="middle">${k === 0 ? '0' : k}</text>`);
    g.push(`<text class="ax" x="${L.r}" y="${L.b + 38}" text-anchor="end">月</text>`);
    // 台阶：每个月 2.40 万
    const st = ['M' + L.l + ' ' + L.b];
    for (let k = 1; k <= D.MONTHS; k++) { st.push('H' + f(x(k))); st.push('V' + f(y(k * A.monthly * 1e-4))); }
    g.push(`<path class="stair" d="${st.join(' ')}"/>`);
    g.push(`<line class="axl" x1="${L.l}" x2="${L.r}" y1="${L.b}" y2="${L.b}"/>`);
    // 本钱
    if (K <= D.YMAX) {
      g.push(`<line class="cap${r.short ? ' over' : ''}" x1="${L.l}" x2="${L.r}" y1="${f(y(K))}" y2="${f(y(K))}"/>`);
      g.push(`<text class="capl" x="${L.l + 6}" y="${f(y(K) - 7)}">本钱 ${K} 万</text>`);
    } else {
      g.push(`<text class="capl" x="${L.r}" y="${L.t - 12}" text-anchor="end">本钱 ${K} 万，在图外</text>`);
    }
    // 这一跳：竖直的「电梯」与底下的括号
    if (r.loss > 0) {
      const xm = x(Math.min(m, D.MONTHS)), yt = y(Math.min(r.loss, D.YMAX));
      g.push(`<rect class="lift" x="${f(xm - (narrow ? 5 : 7))}" y="${f(yt)}" width="${narrow ? 10 : 14}" height="${f(L.b - yt)}"/>`);
      g.push(`<line class="drop" x1="${f(xm)}" x2="${f(xm)}" y1="${f(yt + 6)}" y2="${f(L.b - 8)}"/><path class="droph" d="M${f(xm - 6)} ${f(L.b - 16)}L${f(xm)} ${f(L.b - 5)}L${f(xm + 6)} ${f(L.b - 16)}z"/>`);
      const right = xm > (L.l + L.r) / 2;
      g.push(`<text class="lossl" x="${f(right ? xm - 12 : xm + 12)}" y="${f(right ? Math.max(yt - 10, L.t + 12) : yt + 20)}" text-anchor="${right ? 'end' : 'start'}">一天亏 ${D.n1(r.loss)} 万</text>`);
      const by = L.b + (narrow ? 48 : 52);
      g.push(`<path class="brk" d="M${L.l} ${by - 8}V${by}H${f(xm)}V${by - 8}"/>`);
      g.push(`<text class="brkl" x="${L.l}" y="${by + 18}">这一跳相当于 ${D.n1(m)} 个月的利差</text>`);
    } else {
      const by = L.b + (narrow ? 48 : 52);
      g.push(`<text class="brkl" x="${L.l}" y="${by + 18}">汇率没动：没有这一跳</text>`);
    }
    const H = L.b + (narrow ? 74 : 78);
    return { vb: `0 0 ${L.W} ${H}`, inner: g.join('') };
  };

  window.S1007Data = D;
})();
