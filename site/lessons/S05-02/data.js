/* S05-02 的数字：全部是教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里算出 */
(function () {
  'use strict';
  const D = { SD: 30, UP: 40, DN: -20, MEAN: 10 };
  /* 图 1：每页的年景（每项是 [北岭电池, 超市股]，每种年景同样可能） */
  D.scen = {
    sync: { name: '完全同步', rows: [[40, 40], [-20, -20]] },
    opp: { name: '完全反向', rows: [[40, -20], [-20, 40]] },
    indep: { name: '互不相干', rows: [[40, 40], [40, -20], [-20, 40], [-20, -20]] },
    eight: { name: '八种年景', rows: [[40, 40], [40, 40], [40, 40], [-20, -20], [-20, -20], [-20, -20], [40, -20], [-20, 40]] }
  };
  D.order = ['sync', 'opp', 'indep', 'eight'];
  D.port = r => (r[0] + r[1]) / 2;
  D.stats = k => {
    const rows = D.scen[k].rows, p = rows.map(D.port), n = p.length, m = p.reduce((a, b) => a + b, 0) / n;
    const sd = Math.sqrt(p.reduce((a, b) => a + (b - m) * (b - m), 0) / n);
    return { p, m, sd };
  };
  /* 图 2：两只各占一半、波动率都是 30%，组合波动率 = 30% × √[(1 + ρ) ÷ 2] */
  D.RHO = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1];
  D.vol2 = r => D.SD * Math.sqrt(Math.max(0, (1 + r) / 2));
  /* 图 3：N 只等额持有、两两相关系数都是 ρ。方差 = 900 × [1/N + (1 − 1/N) ρ] */
  D.N = [1, 2, 5, 10, 20, 50, 100]; D.R3 = [0.1, 0.2, 0.4];
  D.v3 = (n, r) => D.SD * D.SD * (1 / n + (1 - 1 / n) * r);
  D.common = r => D.SD * D.SD * r;
  D.own = (n, r) => D.SD * D.SD * (1 - r) / n;
  D.vol3 = (n, r) => Math.sqrt(D.v3(n, r));
  D.floor = r => D.SD * Math.sqrt(r);
  /* 图 4：二元正态，真实相关系数 0.5，按资产甲涨跌最大的 10%（两侧各 5%）分堆 */
  D.RHO4 = 0.5; D.Z = 1.6448536269514722;
  (function () {
    const phi = Math.exp(-D.Z * D.Z / 2) / Math.sqrt(2 * Math.PI);
    const vT = 1 + D.Z * phi / 0.05, vM = (1 - 0.1 * vT) / 0.9, r = D.RHO4;
    const c = v => r * Math.sqrt(v) / Math.sqrt(r * r * v + 1 - r * r);
    D.vT = vT; D.vM = vM; D.cT = c(vT); D.cM = c(vM);
  })();
  D.f2 = (x, d) => x.toFixed(d);
  D.sgn = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);
  window.S0502Data = D;
})();
