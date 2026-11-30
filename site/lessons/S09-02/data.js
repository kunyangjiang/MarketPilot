/* S09-02 的数字：与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 桥头银行（教学模型，全部为本课假设）：100 位储户，每人 $1,000；现金 $20,000，贷款 $80,000，一年后到期，到期价值 = 面值 × g（基准 1.125）；
 * 提前卖贷款按七五折；提前取一律 $1,000，先到先得；每周 20 位储户必定来取；n 为这一周取走的总人数（含这 20 位） */
(function () {
  'use strict';
  const D = {
    DEP: 100, P: 1000, CASH: 20000, LOAN: 80000, S: 0.75, G0: 1.125, FORCED: 20,
    NS1: [20, 30, 40, 50, 60, 70, 80, 90, 100], N1: 50,          // 图 1 的九档与默认
    GS: [0.95, 1.0, 1.0625, 1.125, 1.25], G_DEF: 1.125,            // 图 2 的五档
    NS3: [20, 30, 40, 50, 60, 70, 80], N3: 60,                     // 图 3 的七档
    COVERS: [0, 1000, 900], COVER_DEF: 1000                        // 图 3：没有保险 / 保证本金 / 只保 90%
  };
  D.num = n => Math.round(n).toLocaleString('en-US');
  D.usd = n => '$' + D.num(n);
  D.gLab = g => ({ 0.95: '0.95', 1: '1.00', 1.0625: '1.0625', 1.125: '1.125', 1.25: '1.25' })[g];

  /* 留下的人每人拿多少：n ≤ 20 时贷款全部留到到期；卖光后为 0 */
  D.wait = function (n, g) {
    g = g === undefined ? D.G0 : g;
    if (n <= D.FORCED) return g * D.LOAN / (D.DEP - D.FORCED);
    const left = D.LOAN - (n * D.P - D.CASH) / D.S;
    if (left <= 1e-9 || n >= D.DEP) return 0;
    return g * left / (D.DEP - n);
  };
  /* 取的人拿多少：前 80 位各 $1,000；超过 80 人时按位置随机取期望 */
  D.take = n => (n <= 80 ? D.P : D.P * 80 / n);
  D.better = (w, t) => (Math.abs(w - t) < 1e-6 ? '一样' : w > t ? '等' : '取');

  /* 图 1 */
  D.rows1 = D.NS1.map(n => {
    const w = D.wait(n), t = D.take(n);
    return { n, w, t, exp: n > 80, better: D.better(w, t) };
  });

  /* 图 2：门槛（取走总人数）n* = (320g − 300) ÷ (4g − 3)；到期总额 = 现金 + 贷款 × g */
  D.thr = g => (320 * g - 300) / (4 * g - 3);
  D.rows2 = D.GS.map(g => {
    const total = D.CASH + D.LOAN * g;
    const insolvent = total < D.DEP * D.P - 1e-9;
    const thr = insolvent ? null : Math.round(D.thr(g));
    const first = insolvent ? null : thr - D.FORCED;
    const solv = insolvent ? '资不抵债' : Math.abs(total - D.DEP * D.P) < 1e-9 ? '刚够还' : '够还';
    const thrLab = insolvent ? '不适用' : String(thr);
    const firstLab = insolvent ? '不需要' : first === 0 ? '0' : '超过 ' + first + ' 位';
    const res = insolvent ? '每个人单独算都该取，只有挤兑一个结果'
      : first === 0 ? '只要有人多取，其余的人就该跟'
      : g >= 1.25 ? '两个局面都稳，门槛更高' : '两个局面都稳';
    return { g, total, insolvent, thr, first, solv, thrLab, firstLab, res, calm: D.wait(D.FORCED, g) };
  });

  /* 图 3：等的人最少拿到 = max(w, 保证额)；保险机构赔 = (保证额 − w) × 留下的人（为正时），假设挤兑仍然发生 */
  D.cell3 = function (n, cover) {
    const w = D.wait(n), floor = Math.max(w, cover), t = D.take(n);
    const pay = Math.round(Math.max(0, cover - w) * (D.DEP - n));
    return { n, w, floor, t, pay, better: D.better(floor, t) };
  };
  D.rows3 = D.COVERS.map(c => D.NS3.map(n => D.cell3(n, c)));
  D.coverLab = c => (c === 0 ? '没有保险' : c === 1000 ? '保证本金 $1,000' : '只保 90%（$900）');

  /* 开场：同一本账，两种结局 */
  D.calmTotal = D.FORCED * D.P + (D.DEP - D.FORCED) * D.wait(D.FORCED);   // $110,000
  D.runTotal = D.CASH + D.LOAN * D.S;                                     // $80,000
  D.lost = D.calmTotal - D.runTotal;                                      // $30,000
  window.S0902Data = D;
})();
