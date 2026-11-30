/* S08-02 的数字：与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 图 1、图 2 是教学假设；图 3 是格林伍德、施莱弗等人 2017 年工作论文报告的汇总数字（美国行业） */
(function () {
  'use strict';
  const D = {};
  D.usd = (x, d = 2) => '$' + x.toFixed(d);
  D.pct = (x, d = 2) => (x * 100).toFixed(d) + '%';
  /* 百分比：整数直接写；否则保留两位并加「约」 */
  D.pc = x => { const s = x * 100, k = Math.round(s); return Math.abs(s - k) < 1e-9 ? k + '%' : '约 ' + s.toFixed(2) + '%'; };

  /* ---------- 图 1：增长永续，价值 = f ÷（r − g） ---------- */
  D.V = (f, r, g) => f / (r - g);
  D.PRICE = 300;
  D.BASE = { f: 4, r: 0.08, g: 0.04 };
  D.F1 = [
    { key: 'g', lab: '增长预期升高', f: 4, r: 0.08, g: 0.08 - 4 / 300, why: '现金流和折现率不动，增长率从 4% 升到约 6.67%，r − g 缩到约 1.33%' },
    { key: 'r', lab: '要求的回报降低', f: 4, r: 0.04 + 4 / 300, g: 0.04, why: '现金流和增长率不动，大家要求的回报从 8% 降到约 5.33%' },
    { key: 'fg', lab: '现金流与增长都升高', f: 6, r: 0.08, g: 0.06, why: '眼前和长远一起变了：明年的现金流升到 $6，增长率升到 6%' },
    { key: 'none', lab: '什么都没变', f: 4, r: 0.08, g: 0.04, why: '公司仍然值 $100，多出来的 $200 只是因为买的人相信，以后能以更高的价卖给别人' }
  ];
  D.F1.forEach(m => {
    m.v = Math.round(D.V(m.f, m.r, m.g) * 1e6) / 1e6;
    m.fs = '$' + m.f; m.rs = D.pc(m.r); m.gs = D.pc(m.g); m.rgs = D.pc(m.r - m.g);
  });

  /* ---------- 图 2：理性泡沫 ---------- */
  D.RB = { d: 5, r: 0.05, F: 100, B0: 20, YEARS: 10, YMAX: 420 };
  D.rb = function (p) {
    const k = (1 + D.RB.r) / p, rows = [];
    for (let y = 0; y <= D.RB.YEARS; y++) {
      const b = D.RB.B0 * Math.pow(k, y);
      rows.push({ y, bubble: b, price: D.RB.F + b, alive: Math.pow(p, y) });
    }
    return { p, k, rows };
  };
  D.P90 = D.rb(0.9);
  D.P80 = D.rb(0.8);
  D.alive = (a, y) => y ? (a * 100).toFixed(1) + '%' : '100%';

  /* ---------- 图 3：40 次大涨之后（格林伍德、施莱弗等人 2017 年工作论文，美国行业） ---------- */
  D.IND = {
    n: 40, crash: 21, nocrash: 19, rCrash: -42, rNo: 46,
    thr: [{ t: 50, p: 20 }, { t: 100, p: 53 }, { t: 150, p: 80, n: 15 }],
    base: 14
  };
  D.IND.avg = (D.IND.crash * D.IND.rCrash + D.IND.nocrash * D.IND.rNo) / D.IND.n;   // 约 −0.2%
  window.S0802Data = D;
})();
