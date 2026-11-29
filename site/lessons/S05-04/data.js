/* S05-04 的数字：全部是教学假设（股价 $50，每三个月涨 20% 或跌 20%，利率每三个月 1%，行权价 $50，欧式，不分红）。
 * 图上的数字都由这里算出，浏览器与 config.js 读同一份。不出现任何两期期权价格 */
(function () {
  'use strict';
  const D = { S0: 50, U: 1.2, DN: 0.8, R: 1.01, K: 50, LOT: 100 };
  const call = s => Math.max(s - D.K, 0), put = s => Math.max(D.K - s, 0);
  /* 一个节点上复制：解「Δ 股 + 现金」，只用于得到 delta */
  const delta = (Vu, Vd, s) => (Vu - Vd) / (s * D.U - s * D.DN);
  const back = (Vu, Vd) => { const q = (D.R - D.DN) / (D.U - D.DN); return (q * Vu + (1 - q) * Vd) / D.R; };
  D.PU = D.S0 * D.U; D.PD = D.S0 * D.DN;                 // 60, 40
  D.LEAF = [D.PU * D.U, D.PU * D.DN, D.PD * D.DN];       // 72, 48, 32
  D.CALL_LEAF = D.LEAF.map(call);                        // 22, 0, 0
  D.PUT_LEAF = D.LEAF.map(put);                          // 0, 2, 18
  // 一期
  D.pay = [call(D.PU), call(D.PD)];                      // 10, 0
  D.half = (D.pay[0] - D.pay[1]) / (D.PU - D.PD);        // 0.5
  D.stk = [D.half * D.PU, D.half * D.PD];                // 30, 20
  D.debt = D.stk[1] - D.pay[1];                          // 20
  D.loan = D.debt / D.R;                                 // 19.80
  D.cost = D.half * D.S0 - D.loan;                       // 5.198 → $5.20
  // 两期的 delta：[起点, 涨到 $60 后, 跌到 $40 后]
  D.DC = [delta(back(D.CALL_LEAF[0], D.CALL_LEAF[1]), back(D.CALL_LEAF[1], D.CALL_LEAF[2]), D.S0),
          delta(D.CALL_LEAF[0], D.CALL_LEAF[1], D.PU), delta(D.CALL_LEAF[1], D.CALL_LEAF[2], D.PD)];
  D.DP = [delta(back(D.PUT_LEAF[0], D.PUT_LEAF[1]), back(D.PUT_LEAF[1], D.PUT_LEAF[2]), D.S0),
          delta(D.PUT_LEAF[0], D.PUT_LEAF[1], D.PU), delta(D.PUT_LEAF[1], D.PUT_LEAF[2], D.PD)];
  /* 图 3：三种人的持股（带符号，正 = 持有，负 = 卖空；1 张 = 100 股）。位置序号：0 起点，1 涨到 $60 后，2 跌到 $40 后 */
  D.rows = (type) => {
    const dl = type === 'call' ? D.DC : D.DP, L = D.LOT;
    const hold = type === 'call'
      ? [dl.map(x => -L * x), dl.map(x => L * x), dl.map(x => L * x)]
      : [dl.map(x => -L * x), dl.map(x => L * x), dl.map(x => L * (1 + x))];
    // 看跌：持有并对冲 = 持有 −L·Δ 股；卖出并对冲 = −(…)；合成 = L·(1+Δ)。上面第二行按「卖出」取反
    if (type === 'put') { hold[0] = dl.map(x => -L * x); hold[1] = dl.map(x => L * x); }
    return hold;
  };
  /* 金额、股数的格式：负数用 − */
  D.n1 = x => String(Math.round(Math.abs(x) * 10) / 10);
  D.n2 = x => (x < 0 ? '−' : '') + String(+Math.abs(x).toFixed(2));
  D.usd = x => (x < 0 ? '−' : '') + '$' + (Number.isInteger(+Math.abs(x).toFixed(2)) ? Math.abs(x).toFixed(0) : Math.abs(x).toFixed(2));
  window.S0504Data = D;
})();
