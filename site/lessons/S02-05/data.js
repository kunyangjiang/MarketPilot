/* S02-05 的数字：全部是教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里算出 */
(function () {
  'use strict';
  const D = {
    P0: 50,                     // 假设某一天北岭电池的收盘价
    // 融资买入（推演中的小林）
    N: 400, IM: 0.5, RATE: 0.08, DAYS: 30, MM: [0.25, 0.30],
    // 卖空（周岚）
    SN: 200, SHORT_REQ: 1.5, FEE: 0.03, DIV: 0.25, MMS: 0.30, PER_SHARE: 5, COVER_AT: 40,
    // 图 2 的滑块
    MIN: 10, MAX: 100, STEP: 0.5
  };
  D.cost = D.N * D.P0;                                   // 20,000
  D.own = D.cost * D.IM;                                 // 10,000
  D.loan = D.cost - D.own;                               // 10,000
  D.interest = D.loan * D.RATE * D.DAYS / 365;           // 65.75
  D.proceeds = D.SN * D.P0;                              // 10,000
  D.deposit = D.proceeds * D.SHORT_REQ - D.proceeds;     // 5,000
  D.credit = D.proceeds + D.deposit;                     // 15,000
  D.fee = D.proceeds * D.FEE * D.DAYS / 365;             // 24.66
  D.pil = D.SN * D.DIV;                                  // 50
  D.coverCost = D.SN * D.COVER_AT;                       // 8,000
  D.endCash = D.credit - D.fee - D.pil - D.coverCost;    // 6,925.34
  D.net = D.endCash - D.deposit;                         // 1,925.34

  /* 状态：倒欠 / 权益归零 / 追缴（差额与不补钱时要卖出或回补的整股数）/ 正常。
     卖出或回补用账户里的钱还债，权益不变，要求每次只降低成交金额的维持比例，所以要成交 缺口 ÷ 比例 的金额 */
  function state(r, perShare) {
    if (Math.abs(r.eq) < 1e-9) r.state = 'zero';
    else if (r.eq < 0) r.state = 'neg';
    else if (r.eq < r.req - 1e-9) { r.state = 'call'; r.gap = r.req - r.eq; r.fix = Math.ceil(r.gap / perShare - 1e-9); }
    else r.state = 'ok';
    return r;
  }
  /* 融资买入：价格 p、维持比例 m */
  D.margin = function (p, m) {
    const mv = D.N * p, eq = mv - D.loan, req = m * mv;
    const r = { mv, eq, req, line: D.loan / (D.N * (1 - m)), zero: D.loan / D.N };
    return state(r, m * p);
  };
  /* 卖空：价格 p；fees 为真时扣除 30 天借券费与股息替代款 */
  D.short = function (p, fees) {
    const c = fees ? D.credit - D.fee - D.pil : D.credit;
    const mv = D.SN * p, eq = c - mv, req = Math.max(D.PER_SHARE * D.SN, D.MMS * mv);
    const r = { mv, eq, req, line: c / (D.SN * (1 + D.MMS)), zero: c / D.SN };
    return state(r, D.MMS * p);
  };
  /* 金额：整数不带小数，非整数保留两位；负数用 − */
  D.usd = function (x) {
    const v = Math.round(Math.abs(x) * 100) / 100;
    const s = Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (x < 0 && v > 0 ? '−' : '') + '$' + s;
  };
  window.S0205Data = D;
})();
