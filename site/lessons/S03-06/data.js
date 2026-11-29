/* S03-06 的数字。图 1–3 是课文写明的教学假设；图 4 是 EIA 的库欣周度库存（EIA 调查数据，2026-11-18 发布）；
 * 2020 年 4 月的价格只取 CFTC 工作人员中期报告里的单个数字。与课文和本课的数值核验脚本一致。图上的数字都由这里算出 */
(function () {
  'use strict';
  const D = {
    // 图 1：农户的两个秋天
    Q: 10000, F0: 6.00, BASIS: -0.20,
    SCEN: { down: { fut: 5.00, cash: 4.80 }, up: { fut: 7.00, cash: 6.80 } },
    // 图 2：一个期货账户的五天
    SIZE: 1000, P0: 60.00, IM: 6000, MM: 5000,
    SETTLE: [61.20, 59.80, 58.50, 59.10, 57.90],
    // 图 3：基差一天天收窄 [距到期, 现货, 期货]
    CONV: [['60 天前', 58.00, 59.20], ['30 天前', 57.40, 58.00], ['10 天前', 59.30, 59.50], ['到期', 58.80, 58.80]],
    // 图 4：库欣原油库存（千桶，周末日期 2020 年）
    CUSH: [['01/03', 35501], ['01/10', 35843], ['01/17', 34882], ['01/24', 35640], ['01/31', 36708], ['02/07', 38376], ['02/14', 38243],
      ['02/21', 39149], ['02/28', 37178], ['03/06', 37882], ['03/13', 38445], ['03/20', 39303], ['03/27', 42824], ['04/03', 49241],
      ['04/10', 54965], ['04/17', 59741], ['04/24', 63378], ['05/01', 65446], ['05/08', 62444], ['05/15', 56857], ['05/22', 53462], ['05/29', 51723]],
    CAP: 7600,            // 工作库容约 7,600 万桶（EIA 文章口径）
    HL: '04/17',
    // CFTC 报告里的单个数字（美元/桶）
    CFTC: { open: 17.73, low: -40.32, settle: -37.63, spread: -58.06, expiry: 10.01 }
  };

  /* 图 1：四种组合 */
  D.hedge = function (sc, hedged) {
    const s = D.SCEN[sc], sale = D.Q * s.cash, fut = hedged ? D.Q * (D.F0 - s.fut) : 0, tot = sale + fut;
    return { fut: s.fut, cash: s.cash, sale, futPL: fut, tot, per: tot / D.Q };
  };

  /* 图 2：每一步的账户（第 0 步是买入） */
  D.days = (function () {
    const out = [{ p: D.P0, vm: null, pre: D.IM, bal: D.IM, call: 0, dep: D.IM }];
    let bal = D.IM, prev = D.P0, dep = D.IM;
    D.SETTLE.forEach(p => {
      const vm = Math.round((p - prev) * D.SIZE * 100) / 100;
      bal += vm;
      const pre = bal;
      let call = 0;
      if (bal < D.MM) { call = D.IM - bal; bal = D.IM; dep += call; }
      out.push({ p, d: Math.round((p - prev) * 100) / 100, vm, pre, bal, call, dep });
      prev = p;
    });
    return out;
  })();
  D.vmSum = D.days.slice(1).reduce((a, r) => a + r.vm, 0);

  /* 金额：整数不带小数，非整数保留两位；负数用 − */
  D.usd = function (x, sign) {
    const v = Math.round(Math.abs(x) * 100) / 100;
    const s = Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (x < 0 && v > 0 ? '−' : sign && v > 0 ? '+' : '') + '$' + s;
  };
  /* 每桶价格：总是两位小数 */
  D.px = function (x, sign) {
    const v = Math.abs(x).toFixed(2);
    return (x < 0 && +v > 0 ? '−' : sign && +v > 0 ? '+' : '') + '$' + v;
  };
  /* 千桶 → 万桶，取整，千位分隔 */
  D.wan = k => Math.round(k / 10).toLocaleString('en-US');
  window.S0306Data = D;
})();
