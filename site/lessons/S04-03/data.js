/* S04-03 的数字：教学债券与教学股票，全部由公开公式算出，与课文和本课的数值核验脚本一致。
   2022 年的两个日期的收益率来自美国财政部每日平价收益率（公共领域）。图上的数字和表格视图都由这里算出 */
(function () {
  'use strict';
  const D = {};
  const r2 = x => (Math.round(x * 100) / 100).toFixed(2);
  /* 债券：票面利率 c、收益率 y（都是年率）、期限 n 年、每年付 m 次；面值 100。返回价格、麦考利久期（年）、修正久期、各期现值 */
  D.bond = function (c, y, n, m) {
    m = m || 1; const N = n * m, cp = 100 * c / m, i = y / m, pv = []; let P = 0, W = 0;
    for (let k = 1; k <= N; k++) { const cf = cp + (k === N ? 100 : 0), v = cf / Math.pow(1 + i, k); pv.push(v); P += v; W += (k / m) * v; }
    const D1 = W / P;
    return { P, D: D1, MD: D1 / (1 + i), pv };
  };
  /* 图 1：收益率 4%，每年付息；三种债券 */
  D.tabs = [
    { id: 't10', name: '10 年期，票面利率 4%', n: 10, c: 0.04 },
    { id: 't30', name: '30 年期，票面利率 4%', n: 30, c: 0.04 },
    { id: 'z30', name: '30 年期零息', n: 30, c: 0 }
  ];
  D.tabs.forEach(t => {
    const b = D.bond(t.c, 0.04, t.n, 1);
    t.pv = b.pv; t.price = b.P; t.dur = b.D;
    if (t.c === 0) { t.pv = new Array(t.n).fill(0); t.pv[t.n - 1] = 100 / Math.pow(1.04, t.n); t.price = t.pv[t.n - 1]; t.dur = t.n; }
    t.w = t.pv.map(v => v / t.price);
  });
  D.F1MAX = 36;                                            // 竖条的满格（$）；超过的竖条画断轴
  /* 图 2：2021-12-31 与 2022-12-30 的平价收益率（%） */
  D.rows = [[2, 0.73, 4.41], [10, 1.52, 3.88], [30, 1.90, 3.97]].map(([n, a, b]) => {
    const p0 = D.bond(a / 100, a / 100, n, 2), p1 = D.bond(a / 100, b / 100, n, 2), dy = b - a;
    return { n, a, b, dy, dur: p0.D, est: p0.MD * dy, drop: 100 - p1.P, price: p1.P };
  });
  /* 图 3：两只教学股票，折现率 8%；价格 = 明年的现金 ÷ (折现率 − 增长率) */
  D.stocks = [{ id: 'a', name: '股票甲', c1: 7, g: 0.01 }, { id: 'b', name: '股票乙', c1: 2, g: 0.06 }];
  D.R = 0.08; D.R2 = 0.09;
  D.stocks.forEach(s => { s.p8 = s.c1 / (D.R - s.g); s.p9 = s.c1 / (D.R2 - s.g); s.fall = 1 - s.p9 / s.p8; s.cum = t => 1 - Math.pow((1 + s.g) / (1 + D.R), t); });
  D.f2 = r2; D.pct = x => r2(x * 100) + '%'; D.usd = x => '$' + r2(x);
  window.S0403Data = D;
})();
