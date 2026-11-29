/* S04-05 的数字：全部是课文里写明假设的教学模型，与课文和本课的数值核验脚本一致。图上的数字都由这里算出 */
(function () {
  'use strict';
  const D = {
    R: 0.10, E1: 1,                         // 折现率；明年利润（亿美元）
    BS: [0, 0.25, 0.5], ROIS: [0.05, 0.10, 0.15], B0: 0.5, ROI0: 0.15, YEARS: 40,
    // 回购：生意每年 1 亿、值 10 亿；闲置现金 2 亿、利息 4%；1,200 万股；按每股 $100 回购
    BIZ: 10, CASH: 2, INT: 0.04, N0: 1200, P0: 100
  };
  D.g = (b, roi) => b * roi;
  D.fcf = (b, roi, t) => (1 - b) * D.E1 * Math.pow(1 + D.g(b, roi), t - 1);
  D.value = (b, roi) => (1 - b) * D.E1 / (D.R - D.g(b, roi));
  D.pvgo = (b, roi) => D.value(b, roi) - D.E1 / D.R;
  D.pe = (b, roi) => D.value(b, roi) / D.E1;
  D.cross = (b, roi) => { for (let t = 1; t < 1000; t++) if (D.fcf(b, roi, t) >= D.E1 - 1e-12) return t; return null; };

  /* 回购前后的一股 */
  const Y = D.Y = {};
  Y.e0 = D.E1 + D.CASH * D.INT;                          // 1.08 亿
  Y.eps0 = Y.e0 * 1e8 / (D.N0 * 1e4);                    // $9.00
  Y.pe0 = D.P0 / Y.eps0;                                 // 约 11.1 倍
  Y.biz = D.BIZ * 1e8 / (D.N0 * 1e4);                    // $83.33
  Y.cash = D.CASH * 1e8 / (D.N0 * 1e4);                  // $16.67
  Y.bought = D.CASH * 1e8 / D.P0 / 1e4;                  // 200 万股
  Y.n1 = D.N0 - Y.bought;                                // 1,000 万股
  Y.eps1 = D.E1 * 1e8 / (Y.n1 * 1e4);                    // $10.00
  Y.pe1 = D.P0 / Y.eps1;                                 // 10 倍
  Y.v1 = D.BIZ * 1e8 / (Y.n1 * 1e4);                     // $100
  Y.cashPE = D.CASH / (D.CASH * D.INT);                  // 25 倍
  Y.ghost = Y.eps1 * Y.pe0;                              // 约 $111
  Y.epsUp = Y.eps1 / Y.eps0 - 1;                         // 约 11.1%

  /* 写法：整数不带小数，其余写「约」并保留两位；负数用 − */
  D.yi = x => {
    const r = Math.round(x * 100) / 100, s = Math.abs(r).toFixed(2).replace(/\.00$/, '');
    return (Math.abs(x - Math.round(x)) < 1e-9 ? '' : '约 ') + (r < 0 ? '−' : '') + s;
  };
  D.pc = x => +(x * 100).toFixed(2) + '%';
  window.S0405Data = D;
})();
