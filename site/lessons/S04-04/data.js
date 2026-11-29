/* S04-04 的数字。小批发商是教学假设；Delta Apparel 的数字取自它向 SEC 提交的 2022 财年 10-K（千美元，图上换算为万美元）。
 * 与课文和本课的数值核验脚本一致。图上的数字都由这里算出 */
(function () {
  'use strict';
  const W = {
    OWNER: 120000, VAN: 30000, LIFE: 5, COGS: 160000, SALES: 240000, OPEX: 50000,
    AR: 60000, INV: 40000,                                    // 年底没收回的货款、年底仓库里剩的货（默认）
    AR_MIN: 0, AR_MAX: 120000, INV_MIN: 0, INV_MAX: 80000, STEP: 10000
  };
  W.DEP = W.VAN / W.LIFE;                                     // 6,000
  W.NI = W.SALES - W.COGS - W.OPEX - W.DEP;                   // 24,000
  W.PURCH = W.COGS + W.INV;                                   // 200,000
  W.COLLECT = W.SALES - W.AR;                                 // 180,000
  W.VAN_NET = W.VAN - W.DEP;                                  // 24,000
  /* 经营现金流（间接法）与年末现金：净利润不随应收、存货而变 */
  W.ocf = (ar, inv) => W.NI + W.DEP - ar - inv;
  W.cash = (ar, inv) => W.OWNER - W.VAN + W.ocf(ar, inv);
  W.CASH = W.cash(W.AR, W.INV);                               // 20,000
  W.ASSETS = W.CASH + W.AR + W.INV + W.VAN_NET;               // 144,000
  W.EQUITY = W.OWNER + W.NI;                                  // 144,000

  /* Delta Apparel 2022 财年（截至 2022 年 10 月 1 日的 52 周），经营活动部分归并为七项，千美元 */
  const K = {
    ni: 19742,
    da: 12636 + 2396,
    nonCash: 336 + 2988 + 1804 + 2913 + 354 - 1897 - 848,
    inv: -88639, ap: 30435, ar: -1438,
    wc: 1593 + 624 - 415 + 342 - 1992 - 1049,
    ocf: -20115
  };
  const wan = k => Math.round(Math.abs(k) / 10) * Math.sign(k);
  const DA = [
    { k: 'ni', t: '净利润', v: wan(K.ni), total: true },
    { k: 'da', t: '折旧与摊销', v: wan(K.da) },
    { k: 'nc', t: '其他非现金项目', v: wan(K.nonCash) },
    { k: 'inv', t: '存货', v: wan(K.inv), key: true },
    { k: 'ap', t: '应付账款', v: wan(K.ap) },
    { k: 'ar', t: '应收账款', v: wan(K.ar) },
    { k: 'wc', t: '其他经营资产与负债', v: wan(K.wc) },
    { k: 'ocf', t: '经营现金流', v: wan(K.ocf), total: true }
  ];
  const sum = DA.slice(0, 7).reduce((a, d) => a + d.v, 0);
  if (sum !== DA[7].v) throw new Error('图 3 七项相加 ' + sum + ' ≠ ' + DA[7].v);

  /* 金额：$ 千分位；负数用 − */
  const usd = x => (x < 0 ? '−' : '') + '$' + Math.abs(x).toLocaleString('en-US');
  const sgn = x => (x < 0 ? '−' : '+') + '$' + Math.abs(x).toLocaleString('en-US');
  const wn = x => (x < 0 ? '−' : '') + Math.abs(x).toLocaleString('en-US');
  window.S0404Data = { W, K, DA, wan, usd, sgn, wn };
})();
