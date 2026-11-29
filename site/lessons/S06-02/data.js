/* S06-02 的数字：全部是教学假设（图 1 只有文字判断），与课文和本课的数值核验脚本一致。图和表都由这里算出 */
(function () {
  'use strict';
  const D = {};
  /* ---------- 图 2：同一个 11%，两把尺子 ---------- */
  D.F2 = { rf: 4, mkt: 5, val: 3, bm: 1.0, bv: 0.8, ret: 11, MAX: 12 };
  const F = D.F2;
  F.capm = F.rf + F.bm * F.mkt;                      // 9
  F.two = F.rf + F.bm * F.mkt + F.bv * F.val;        // 11.4
  F.valPart = F.bv * F.val;                          // 2.4
  F.aCapm = F.ret - F.capm;                          // +2
  F.aTwo = F.ret - F.two;                            // −0.4
  /* ---------- 图 3：研究值不值得做 ---------- */
  D.F3 = { A: 120, A2: 180, b: 2, costs: [1, 2, 4], N: 100 };
  D.perHead = (A, n) => (A - D.F3.b * n) / n;         // 每人分到
  D.nStar = (A, c) => A / (D.F3.b + c);              // 均衡人数
  D.absorb = c => D.F3.b / (D.F3.b + c);              // 价格吸收的信息
  D.frac = c => { const a = D.absorb(c); return Math.abs(a - 2 / 3) < 1e-9 ? '约三分之二' : Math.abs(a - 1 / 2) < 1e-9 ? '一半' : Math.abs(a - 1 / 3) < 1e-9 ? '约三分之一' : Math.round(a * 100) + '%'; };
  /* ---------- 图 4：价格错了 20% ---------- */
  D.F4 = { gap: 20, keep: 0.98, vol: 5, rows: [{ k: '1 个月', m: 1 }, { k: '1 年', m: 12 }, { k: '5 年', m: 60 }] };
  D.F4.rows.forEach(r => { r.fix = D.F4.gap * (1 - Math.pow(D.F4.keep, r.m)); r.rnd = D.F4.vol * Math.sqrt(r.m); });
  D.n1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '');
  D.f4 = v => (Math.round(v * 10) / 10).toFixed(1).replace(/^5\.0$/, '5');
  window.S0602Data = D;
})();
