/* S03-03 的数字：本课假设（国债收益率 4.00%、违约损失率 60%、两家虚构公司）与 Elton 等工作论文的推算值。图上的数字都由这里算出 */
(function () {
  'use strict';
  const D = { R: 4, LGD: 60 };
  /* 一年期零息债券，面值 $100。p、L 为百分数，s 为市场利差（个百分点） */
  D.calc = function (p, L, s) {
    const r = D.R / 100, el = p * L / 100;                       // 预期违约损失（百分数）
    const back = 100 * (1 - el / 100), fair = back / (1 + r);   // 平均拿回、精算价
    const fairYield = (100 / fair - 1) * 100, fairSpread = fairYield - D.R;
    const mkt = 100 / (1 + r + s / 100);
    const q = L > 0 ? (1 - mkt * (1 + r) / 100) / (L / 100) * 100 : null;   // 价格里隐含的违约概率（百分数）
    return { p, L, s, el, back, fair, fairYield, fairSpread, mkt, gap: s - fairSpread, q, mult: q !== null && p > 0 ? q / p : null, share: s > 0 ? el / s : null, yld: D.R + s };
  };
  D.CO = {
    dc: { name: '东川电力', p: 0.1, L: 60, s: 0.9 },
    bl: { name: '北岭电池', p: 4, L: 60, s: 4 }
  };
  D.co = k => D.calc(D.CO[k].p, D.CO[k].L, D.CO[k].s);
  /* Elton, Gruber, Agrawal & Mann，工作论文（1999 年 9 月 24 日修订版），10 年期工业公司债，1987–1996 平均，个百分点 */
  const E = { A: { tot: 0.785, el: 0.140, elTax: 0.423 }, BBB: { tot: 1.180, el: 0.409, elTax: 0.683 } };
  D.ELT = Object.keys(E).map(k => {
    const e = E[k], tax = e.elTax - e.el, rest = e.tot - e.elTax;
    return { k, tot: e.tot, el: e.el, tax: +tax.toFixed(3), rest: +rest.toFixed(3), share: e.el / e.tot };
  });
  const f2 = (x, d) => x.toFixed(d === undefined ? 2 : d);
  D.f2 = f2;
  D.usd = x => '$' + x.toFixed(2);
  D.pct = (x, d) => x.toFixed(d === undefined ? 2 : d) + '%';
  window.S0303Data = D;
})();
