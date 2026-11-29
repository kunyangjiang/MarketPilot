/* S06-01 的数字：与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 图 1：FOMC 声明、美国财政部每日平价收益率曲线（前一交易日与当日），股市为伯南克与库特纳（2004）报告的统计量
 * 图 2：鲍尔与布朗（1968）报告的第 0 个月读数；中间的线形是示意，不是原论文的逐月数据
 * 图 3：教学模型（增长永续），全部是假设 */
(function () {
  'use strict';
  const D = {};
  /* ---------- 图 1 ---------- */
  D.days = [
    { date: '2001 年 1 月 3 日', to: 6, when: '两次例会之间宣布', exp: '出乎意料', b3: [5.87, 5.69], y10: [4.92, 5.14], stock: '上涨 5.3%', up: true },
    { date: '2001 年 3 月 20 日', to: 5, when: '例会', exp: '大致在期货市场的预期之内', b3: [4.53, 4.49], y10: [4.82, 4.78], stock: '下跌 2% 多', up: false }
  ];
  D.CUT = 0.5;
  /* 收益率变化：先取两位小数，再写成「上升 / 下降 x 个百分点」 */
  D.chg = function (a) {
    const d = Math.round((a[1] - a[0]) * 100) / 100;
    return (d > 0 ? '上升 ' : d < 0 ? '下降 ' : '不变 ') + Math.abs(d).toFixed(2) + ' 个百分点';
  };
  D.yld = a => a[0].toFixed(2) + '% → ' + a[1].toFixed(2) + '%';

  /* ---------- 图 2 ---------- */
  D.BB = { good: 1.071, bad: 0.907, share: '85% 到 90%', M0: -12, M1: 0, AX1: 4 };
  /* 示意线形：从公布前第 12 个月末的 1 出发，平缓、单调地走到第 0 个月的读数 */
  D.bbPath = function (end, m) {
    const t = (m - D.BB.M0) / (D.BB.M1 - D.BB.M0);
    return 1 + (end - 1) * (0.55 * t + 0.45 * t * t * (3 - 2 * t));
  };

  /* ---------- 图 3：增长永续 ---------- */
  D.price = (E1, b, roi, r) => E1 * (1 - b) / (r - b * roi);
  const base = { E1: 6.00, b: 0.5, roi: 0.14, r: 0.10 };
  D.base = base;
  D.cases = [
    Object.assign({}, base),
    Object.assign({}, base, { E1: 6.30 }),
    Object.assign({}, base, { E1: 6.30, roi: 0.13 }),
    Object.assign({}, base, { r: 0.105 })
  ];
  D.cases.forEach(c => { c.g = c.b * c.roi; c.fcf = c.E1 * (1 - c.b); c.P = D.price(c.E1, c.b, c.roi, c.r); });
  D.P0 = D.cases[0].P;
  /* 盈亏平衡：$3.15 ÷（10% − g*）= $100 */
  D.gStar = base.r - D.cases[1].fcf / D.P0;
  D.roiStar = D.gStar / base.b;

  /* 格式 */
  D.usd = v => '$' + (Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(2));
  D.pct = (v, dp) => (Math.round(v * 100 * Math.pow(10, dp || 0)) / Math.pow(10, dp || 0)) + '%';
  D.rel = v => { const x = Math.round((v / D.P0 - 1) * 1000) / 10; return (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x) + '%'; };
  window.S0601Data = D;
})();
