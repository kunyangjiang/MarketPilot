/* S05-03 的数字。图 1、图 2 是教学假设；图 3 与开场是法玛与弗伦奇 2004 年综述正文报告的统计量。
 * 与课文和本课的数值核验脚本一致；图上的数字都由这里算出 */
(function () {
  'use strict';
  const D = {
    SM: 20,                          // 市场组合的波动率（%），假设
    S: 30,                           // 两只股票的总波动率（%），沿用上一课
    RF: 4, MRP: 5,                   // 无风险利率、市场风险溢价（%），假设
    STOCKS: [{ k: 'nl', name: '北岭电池', b: 1.4 }, { k: 'cs', name: '超市股', b: 0.5 }],
    BETAS: [0, 0.5, 1, 1.4, 2],
    // 图 3：Fama & French (2004), Journal of Economic Perspectives 18(3)，正文报告的年化平均回报与 CAPM 预测（%）
    FF: [
      { by: 'beta', span: '1928—2003 年', title: '按 beta 分成十组', groups: [
        { name: 'beta 最低的一组', short: 'beta 最低', pred: 8.3, act: 11.1 },
        { name: 'beta 最高的一组', short: 'beta 最高', pred: 16.8, act: 13.7 }] },
      { by: 'bm', span: '1963—2003 年', title: '按账面市值比分成十组', groups: [
        { name: '账面市值比最低的一组', short: '账面市值比最低', beta: 1.09, pred: 11.8, act: 10.1 },
        { name: '账面市值比最高的一组', short: '账面市值比最高', beta: 0.98, pred: 11.2, act: 16.7 }] }
    ],
    YMAX: 18
  };
  D.VM = D.SM * D.SM;                // 市场方差 400
  D.V = D.S * D.S;                   // 总方差 900
  D.STOCKS.forEach(s => {
    s.sys = s.b * s.b * D.VM;        // 跟着市场的部分：784 / 100
    s.own = D.V - s.sys;             // 自己的部分：116 / 800
    s.ownVol = Math.sqrt(s.own);     // 约 10.77% / 约 28.28%
    s.rho = s.b * D.SM / D.S;        // 与市场的相关系数：约 0.93 / 约 0.33
  });
  D.capm = b => D.RF + b * D.MRP;    // 期望回报（%）
  /* 数字格式：去掉多余的 0；负数用 − */
  D.num = (x, d) => { const v = +x.toFixed(d === undefined ? 2 : d); return (v < 0 ? '−' : '') + String(Math.abs(v)); };
  D.pct = (x, d) => D.num(x, d) + '%';
  window.S0503Data = D;
})();
