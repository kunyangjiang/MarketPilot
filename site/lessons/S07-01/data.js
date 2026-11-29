/* S07-01 的数字：全部是本课的教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里的规则算出 */
(function () {
  'use strict';
  const D = {
    SHARES_OUT: 10000000,             // 北岭电池已发行 1,000 万股
    V: 52, K: 1000, CAP: 10000,       // 价值型：估值、每 $1 偏离的股数、上限；不卖空
    TREND: 3000,                      // 趋势型：±3,000 股，回看一个月
    IDX_FRAC: 0.015, INFLOW: 0.01,    // 指数基金持有每家 1.5%；当天申购相当于基金规模 1%
    HOLDER: 5000,                     // 老股东卖出
    MID: 46.00, HALF: 0.02, SHADE: 0.02,   // 做市商：参考中间价、半个价差、每 1,000 股存货的调整
    PATH: [48, 50, 46, 44, 47, 52, 55, 53] // 图 2：第 0 个月到第 7 个月的价格（第 2 个月是开场那天）
  };
  D.value = p => Math.min(D.CAP, Math.max(0, D.K * (D.V - p)));
  D.trend = (p, prev) => (p > prev ? D.TREND : -D.TREND);

  /* 开场那天：一个月前 $50（再前一个月 $48），今天 $46 */
  D.v0 = D.value(50); D.v1 = D.value(46);                         // 2,000 → 6,000
  D.t0 = D.trend(50, 48); D.t1 = D.trend(46, 50);                 // +3,000 → −3,000
  D.idx0 = D.SHARES_OUT * D.IDX_FRAC; D.idxBuy = D.idx0 * D.INFLOW; // 150,000；买 1,500
  D.vTrade = D.v1 - D.v0; D.tTrade = D.t1 - D.t0;                 // +4,000；−6,000
  D.mm = -(D.vTrade + D.tTrade + D.idxBuy - D.HOLDER);            // 做市商接下 5,500
  D.buys = D.vTrade + D.idxBuy + D.mm; D.sells = -D.tTrade + D.HOLDER;   // 11,000 = 11,000
  D.shift = D.mm / 1000 * D.SHADE;                                // 0.11
  D.bid0 = D.MID - D.HALF; D.ask0 = D.MID + D.HALF;
  D.bid1 = D.bid0 - D.shift; D.ask1 = D.ask0 - D.shift;

  /* 图 2：每个月的持仓与变化 */
  D.months = D.PATH.map((p, i) => i === 0 ? { p } : { p, v: D.value(p), t: D.trend(p, D.PATH[i - 1]) });
  D.months.forEach((m, i) => { if (i > 1) { m.dv = m.v - D.months[i - 1].v; m.dt = m.t - D.months[i - 1].t; } });

  D.n = x => Math.abs(x).toLocaleString('en-US');
  D.s = x => (x > 0 ? '+' : x < 0 ? '−' : '') + D.n(x);           // +3,000 / −3,000 / 0
  D.m = x => '$' + x.toFixed(2);
  D.chg = x => x > 0 ? '买 ' + D.n(x) : x < 0 ? '卖 ' + D.n(x) : '';
  window.S0701Data = D;
})();
