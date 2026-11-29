/* S03-04 的数字：全部是教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里算出 */
(function () {
  'use strict';
  const r2 = x => Math.round(x * 100) / 100;
  const D = {
    // 模型 A：假设的股票 ETF
    N: 50000, NAV: 25, FEE: 500, SEC31: 20.60 / 1e6, TICK: 0.01,
    basket: [
      { n: '股票甲', q: 10000, p: 50, hs: 0.01 },
      { n: '股票乙', q: 5000, p: 100, hs: 0.02 },
      { n: '股票丙', q: 12500, p: 20, hs: 0.01 }
    ],
    PREM_MID: 25.10, DISC_MID: 24.90, HARD: 5,
    // 图 2 的滑块（单位：0.01%）
    MIN: -100, MAX: 100, P0: 40,
    // 模型 B：示意的公司债 ETF
    NAVb: 100, BIDb: 94.95, ASKb: 95.05, NB: 50000, FEEB: 1000,
    TERMS: ['评估价比真实可卖价高出', '债券的半个价差', '大批卖出的价格冲击', '资产负债表和持有成本'],
    PRESETS: { one: [0, 1, 1.5, 2], two: [4, 1, 0, 0] }
  };
  D.r2 = r2;
  D.B = D.basket.reduce((s, x) => s + x.q * x.p, 0);              // 1,250,000
  D.HS = D.basket.reduce((s, x) => s + x.q * x.hs, 0);            // 325

  /* 图 1：溢价与折价两种情形的账 */
  D.prem = (D.PREM_MID - D.NAV) / D.NAV * 100;                     // 0.40
  D.disc = (D.DISC_MID - D.NAV) / D.NAV * 100;                     // −0.40
  D.cr = { bid: r2(D.PREM_MID - D.TICK), buy: D.B + D.HS };
  D.cr.sell = D.N * D.cr.bid;                                       // 1,254,500
  D.cr.fee31 = r2(D.cr.sell * D.SEC31);                             // 25.84
  D.cr.net = r2(D.cr.sell - D.cr.fee31 - D.cr.buy - D.FEE);         // 3,649.16
  D.rd = { ask: r2(D.DISC_MID + D.TICK), sell: D.B - D.HS };
  D.rd.buy = D.N * D.rd.ask;                                        // 1,245,500
  D.rd.fee31 = r2(D.rd.sell * D.SEC31);                             // 25.74
  D.rd.net = r2(D.rd.sell - D.rd.fee31 - D.rd.buy - D.FEE);         // 3,649.26

  /* 图 2：溢价或折价 p（%），k = 半个价差的倍数 */
  D.point = function (p, k) {
    const hs = D.HS * k, mid = D.NAV * (1 + p / 100), bid = mid - D.TICK, ask = mid + D.TICK;
    const cre = r2(D.N * bid - r2(D.N * bid * D.SEC31) - (D.B + hs) - D.FEE);
    const red = r2((D.B - hs) - r2((D.B - hs) * D.SEC31) - D.N * ask - D.FEE);
    let act = 'none', net;
    if (cre > 0) { act = 'cre'; net = cre; }
    else if (red > 0) { act = 'red'; net = red; }
    else net = p < 0 ? red : cre;
    return { cre, red, act, net, mid, bid, ask };
  };
  /* 无套利区间的两端（%） */
  D.band = function (k) {
    const hs = D.HS * k;
    const bid = (D.B + hs + D.FEE) / (D.N * (1 - D.SEC31));
    const ask = ((D.B - hs) * (1 - D.SEC31) - D.FEE) / D.N;
    return { up: ((bid + D.TICK) / D.NAV - 1) * 100, down: ((ask - D.TICK) / D.NAV - 1) * 100, bid, mid: bid + D.TICK };
  };
  D.TABLE_PTS = [-1, -0.4, -0.15, -0.1, 0, 0.1, 0.11, 0.4, 1];

  /* 图 4：四项（%）之和 s */
  D.costB = D.NB * D.ASKb;                                          // 4,752,500
  D.navB = D.NB * D.NAVb;                                           // 5,000,000
  D.realize = s => r2(D.navB * (1 - s / 100));
  D.netB = s => r2(D.realize(s) - D.costB - D.FEEB);
  D.gapB = r2(D.NAVb - D.ASKb);                                     // 4.95
  D.even = (1 - (D.costB + D.FEEB) / D.navB) * 100;                 // 4.93
  D.evenAsk = s => (D.realize(s) - D.FEEB) / D.NB;                  // 盈亏平衡的卖一
  D.evenDisc = s => (1 - (D.evenAsk(s) - (D.ASKb - D.BIDb) / 2) / D.NAVb) * 100;

  /* 金额：整数不带小数，非整数保留两位；sign 为真时带 + / − */
  D.usd = function (x, sign, dp) {
    const v = Math.round(Math.abs(x) * 100) / 100;
    const s = dp === 2 || !Number.isInteger(v) ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : v.toLocaleString('en-US');
    return (x < 0 && v > 0 ? '−' : sign && v > 0 ? '+' : '') + '$' + s;
  };
  D.pct = function (p, dp) {
    const v = Math.abs(p).toFixed(dp === undefined ? 2 : dp);
    return (Number(v) === 0 ? '' : p < 0 ? '−' : '+') + v + '%';
  };
  window.S0304Data = D;
})();
