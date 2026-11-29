/* S03-02 的数字：教学国债（2 年、票面 4%、每年付息）与真实国债 91282CDR9。图上的数字都由这里算出，与数值核验脚本一致 */
(function () {
  'use strict';
  const D = { CPN: 4, FACE: 100, RATES: [3, 4, 5], T: [4, 104] };
  const pv = (cfs, r) => cfs.reduce((s, c, k) => s + c / Math.pow(1 + r, k + 1), 0);
  D.pv = pv;
  /* 某个收益率（百分数）下：两笔现值、价格、一年后的价格、少拿或多拿的两笔 $1 */
  D.at = function (r) {
    const y = r / 100, a = 4 / (1 + y), b = 104 / Math.pow(1 + y, 2);
    const d1 = 1 / (1 + y), d2 = 1 / Math.pow(1 + y, 2), price = pv(D.T, y);
    const newCpn = r;                                  // 新债每年付 $r，按 $100 卖
    return { r, a, b, price, p1: 104 / (1 + y), d1, d2, dsum: d1 + d2, newCpn, diff: 4 - newCpn, withHeld: price * (1 + y), after: price * (1 + y) - 4 };
  };
  /* 真实国债 91282CDR9 */
  const semi = 0.375;
  D.CDR = [
    { k: '2021-12-27', lab: '拍卖', price: 99.962362, real: true, m: 0 },
    { k: '2022-12-30', lab: '估算', price: pv([semi, 100 + semi], 0.0473 / 2), real: false, m: 12, y: '1 年期国债收益率 4.73%' },
    { k: '2023-06-30', lab: '估算', price: (100 + semi) / (1 + 0.0547 / 2), real: false, m: 18, y: '6 个月期国债收益率 5.47%' },
    { k: '2023-12-31', lab: '到期', price: 100, real: true, m: 24 }
  ];
  D.usd = (x, dec) => (x < 0 ? '−' : '') + '$' + Math.abs(x).toFixed(dec === undefined ? 2 : dec);
  window.S0302Data = D;
})();
