/* S04-01 的数字：全部是教学假设，与课文和本课的数值核验脚本一致。图上的数字和表格视图都由这里算出 */
(function () {
  'use strict';
  const D = {
    // 图 1：假设的 10 年期国债，面值 100，票面利率 4%，每年付息，折现率 5%
    F: 100, CPN: 4, R1: 0.05, N: 10,
    // 图 2：两个账户
    A0: { bal: 50, r: 0.05, c1: 2.5, g: 0, cur: '£', years: 3 },
    A1: { bal: 2000, r: 0.08, c1: 100, g: 0.03, cur: '$', years: 3 },
    // 图 3：明年 $100，前后同一个增长率 g；只取这 36 种组合
    C1: 100, RS: [0.06, 0.07, 0.08, 0.09, 0.10, 0.12], GS: [0, 0.01, 0.02, 0.03, 0.04, 0.05], R0: 0.08, G0: 0.03, NMAX: 10000
  };

  /* 图 1：十笔票息和一笔本金，各自折回今天；累计用未四舍五入的数相加 */
  D.flows = [];
  for (let t = 1; t <= D.N; t++) D.flows.push({ t, amt: D.CPN, kind: 'cpn' });
  D.flows.push({ t: D.N, amt: D.F, kind: 'prin' });
  let run = 0;
  D.flows.forEach(f => { f.pv = f.amt / Math.pow(1 + D.R1, f.t); run += f.pv; f.cum = run; });
  D.price = run;                                                  // 92.28
  D.contract = D.CPN * D.N + D.F;                                 // 140

  /* 图 2：每年先加利息、再取出；取款每年增长 g */
  D.account = function (a) {
    const rows = []; let b = a.bal;
    for (let y = 1; y <= a.years; y++) {
      const w = a.c1 * Math.pow(1 + a.g, y - 1), up = b * (1 + a.r), end = up - w;
      rows.push({ y, start: b, int: b * a.r, up, w, end, rate: w / b });
      b = end;
    }
    return rows;
  };

  /* 图 3：两段式估值。前 N 年逐笔折现；第 N 年末的终值 = 第 N + 1 年的现金流 ÷ (r − g)，再折回今天 */
  D.twoStage = function (r, g, N = 10) {
    const pvs = [];
    for (let k = 1; k <= N; k++) pvs.push(D.C1 * Math.pow(1 + g, k - 1) / Math.pow(1 + r, k));
    const first = pvs.reduce((s, x) => s + x, 0);
    const cNext = D.C1 * Math.pow(1 + g, N), tv = cNext / (r - g), ptv = tv / Math.pow(1 + r, N);
    const total = first + ptv;
    return { pvs, first, cNext, tv, ptv, total, share: ptv / total };
  };

  /* 金额：千分位，默认两位小数 */
  D.money = (x, cur = '$', dp = 2) => cur + x.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
  D.pct = (x, dp = 1) => (x * 100).toFixed(dp) + '%';
  D.rate = x => String(Math.round(x * 1000) / 10) + '%';
  window.S0401Data = D;
})();
