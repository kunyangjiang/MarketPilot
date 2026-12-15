/* S10-08 的数字（只有这一份）。课程页配置用 vm 读它生成图 3 的静态画面和表格；lesson.js 在浏览器里用它算图 2
 * 图 3：1973 年《总统经济报告》表 C-87（U.S. balance of payments, 1946–72），百万美元，按当时公布的数字，不用后来的修订
 *   m：货物贸易差额（Merchandise, net balance）；q：流动性口径的总差额（Net liquidity balance，表里从 1960 年起才列） */
(function () {
  'use strict';
  const T = [
    [1950, 1122, null], [1951, 3067, null], [1952, 2611, null], [1953, 1437, null], [1954, 2576, null],
    [1955, 2897, null], [1956, 4753, null], [1957, 6271, null], [1958, 3462, null], [1959, 1148, null],
    [1960, 4906, -3676], [1961, 5588, -2251], [1962, 4561, -2864], [1963, 5241, -2713], [1964, 6831, -2696],
    [1965, 4942, -2477], [1966, 3824, -2151], [1967, 3817, -4683], [1968, 612, -1610], [1969, 621, -6122],
    [1970, 2164, -3851], [1971, -2689, -22002]
  ].map(([y, m, q]) => ({ y, m, q }));
  const yi = v => Math.round(v / 100);          // 百万美元 → 亿美元
  const n0 = v => (v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US');
  const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toLocaleString('en-US');

  /* 图 3：货物贸易差额（柱）与流动性口径总差额（折线），单位亿美元；纵轴 −80 到 +80，1971 年的 −220 超出下边，用箭头标出 */
  function svg3(narrow) {
    const L = narrow ? { W: 340, H: 300, x0: 36, x1: 330, t: 18, b: 262, fs: 11.5, bw: 8 } : { W: 760, H: 360, x0: 52, x1: 744, t: 20, b: 314, fs: 12.5, bw: 20 };
    const MAX = 80, r = v => Math.round(v * 10) / 10;
    const X = y => L.x0 + (y - 1950 + 0.5) * (L.x1 - L.x0) / 22;
    const Y = v => L.t + (MAX - Math.max(-MAX, Math.min(MAX, v))) * (L.b - L.t) / (2 * MAX);
    const g = [];
    for (const v of [-80, -40, 0, 40, 80]) g.push(`<line class="${v ? 'gd' : 'zr'}" x1="${L.x0}" x2="${L.x1}" y1="${r(Y(v))}" y2="${r(Y(v))}"/><text class="ax" x="${L.x0 - 6}" y="${r(Y(v) + 4)}" text-anchor="end">${v > 0 ? '+' + v : v < 0 ? '−' + -v : 0}</text>`);
    for (let y = 1950; y <= 1970; y += 5) g.push(`<text class="ax" x="${r(X(y))}" y="${L.b + 18}" text-anchor="middle">${y}</text>`);
    // 特里芬作证：1959 年 10 月 28 日
    const xt = r(L.x0 + (1959 + 300 / 365 - 1950) * (L.x1 - L.x0) / 22);
    g.push(`<line class="ev" x1="${xt}" x2="${xt}" y1="${L.t - 4}" y2="${L.b}"/><text class="evl" x="${xt - 6}" y="${r(Y(70))}" text-anchor="end">特里芬作证</text>`);
    for (const d of T) {
      const v = yi(d.m), y0 = Y(0), y1 = Y(v);
      g.push(`<rect class="mb${v < 0 ? ' neg' : ''}" x="${r(X(d.y) - L.bw / 2)}" y="${r(Math.min(y0, y1))}" width="${L.bw}" height="${r(Math.abs(y1 - y0))}"><title>${d.y} 年货物贸易差额 ${sg(v)} 亿美元</title></rect>`);
    }
    const Q = T.filter(d => d.q !== null);
    g.push(`<polyline class="ql" points="${Q.map(d => r(X(d.y)) + ',' + r(Y(yi(d.q)))).join(' ')}"/>`);
    for (const d of Q) {
      const v = yi(d.q);
      if (v < -MAX) g.push(`<path class="qcut" d="M${r(X(d.y) - 6)},${r(Y(-MAX) - 2)}L${r(X(d.y))},${r(Y(-MAX) + 8)}L${r(X(d.y) + 6)},${r(Y(-MAX) - 2)}z"><title>${d.y} 年总差额 ${sg(v)} 亿美元，超出图的下边</title></path><text class="qcl" x="${r(X(d.y) - 10)}" y="${r(Y(-MAX) + 6)}" text-anchor="end">${d.y}：${sg(v)}</text>`);
      else g.push(`<circle class="qd" cx="${r(X(d.y))}" cy="${r(Y(v))}" r="${narrow ? 3 : 4}"><title>${d.y} 年总差额 ${sg(v)} 亿美元</title></circle>`);
    }
    return { vb: `0 0 ${L.W} ${L.H}`, inner: g.join('') };
  }

  /* 图 2：两国账本。甲、乙两国只和对方做生意，资本账户和误差与遗漏都按 0 */
  const ledger = (a, b) => {
    const ca = a - b; // 买卖：出口 − 进口；储蓄和投资：储蓄 − 投资，算法相同，说法不同
    return { ca, fa: ca, caB: -ca, faB: -ca };
  };

  window.S1008Data = { T, yi, n0, sg, svg3, ledger, SL: { max: 200, step: 10, a0: 120, b0: 80 } };
})();
