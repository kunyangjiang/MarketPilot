/* S10-01 的数字：全部是本课的假设或沿用信息成本悖论那一课的教学模型，与课文和本课的数值核验脚本一致。图和表都由这里算出 */
(function () {
  'use strict';
  const D = {};
  D.n1 = v => { const r = Math.round(v * 10) / 10; return (Object.is(r, -0) ? 0 : r).toFixed(1).replace(/\.0$/, ''); };
  D.num = v => { const s = D.n1(Math.abs(v)); const [a, b] = s.split('.'); return (v < 0 ? '−' : '') + a.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (b ? '.' + b : ''); };
  D.n2 = v => (Math.round(v * 100) / 100).toFixed(2).replace(/0$/, '').replace(/\.0?$/, '');   // 0.25、0.02
  D.pct = v => (v > 0 ? '+' : v < 0 ? '−' : '') + D.n1(Math.abs(v)) + '%';   // 回报（百分数）

  /* ---------- 图 1：把市场切成两块 ---------- */
  // 年初总市值 M 亿美元；被动份额 p（%）；市场回报 R（%）；赢家比市场多 d 个百分点（输家少 d）；成本：被动 0.1%，主动 1%
  D.F1 = { M: 1000, P0: 40, R0: 10, D0: 4, PS: [0, 100, 10], RS: [-20, 30, 1], DS: [0, 10, 1], cP: 0.1, cA: 1, MAX: 1300,
    rows: [[40, 10], [70, 10], [40, -20]] };
  D.split = function (p, R, d) {
    const F = D.F1, P = F.M * p / 100, A = F.M - P, total = F.M * (1 + R / 100);
    const pEnd = P * (1 + R / 100), aEnd = total - pEnd;
    const rA = A > 0 ? (aEnd / A - 1) * 100 : null;
    const half = A / 2, w = R + d, l = 2 * R - w;
    return { p, R, d, P, A, total, pEnd, aEnd, rP: R, rA, half, w, l, wEnd: half * (1 + w / 100), lEnd: half * (1 + l / 100), shift: half * d / 100,
      netP: R - F.cP, netA: R - F.cA };
  };
  D.def = D.split(D.F1.P0, D.F1.R0, D.F1.D0);   // 400 → 440；600 → 660；赢家 300 → 342，输家 300 → 318；多赚 12

  /* ---------- 图 2：一次纳入，两种成交价 ---------- */
  D.F2 = { idx: 1000, frac: 10, shares: 1000, p0: 40, p1: 42, newShare: 5, rise: 5 };   // 亿美元、%、万股、美元
  (function () {
    const F = D.F2;
    F.fund = F.idx * F.frac / 100;                 // 100 亿美元
    F.cap0 = F.shares * F.p0 / 1e4;                // 4 亿美元
    F.buy = F.shares * F.frac / 100;               // 100 万股
    F.paid = F.buy * F.p1;                         // 4,200 万美元
    F.worth = F.buy * F.p0;                        // 4,000 万美元
    F.extra = F.paid - F.worth;                    // 200 万美元
    F.extraPct = F.extra / (F.fund * 1e4) * 100;   // 0.02%
    F.up = (F.p1 / F.p0 - 1) * 100;                // 5%
    F.year = F.newShare * F.rise / 100;            // 0.25%
    F.ladder = [F.p0, (F.p0 + F.p1) / 2, F.p1];
  })();

  /* ---------- 图 3：被动的钱从哪里来 ---------- */
  // 每人收入 f(n) = (π₀ − b·n) ÷ n；均衡 n = π₀ ÷ (b + c)，若愿意研究的人数上限更小则取上限；价格吸收的信息 = b·n ÷ π₀
  D.F3 = { b: 2, c: 2, XMAX: 60, YMAX: 8,
    cases: [
      { k: 'base', lab: '原来的市场', pi: 120, cap: 100 },
      { k: 'noise', lab: '不研究的人改买指数', pi: 96, cap: 100 },
      { k: 'cap', lab: '研究者改买指数，只剩 25 人', pi: 120, cap: 25 }
    ] };
  D.perHead = (pi, n) => (pi - D.F3.b * n) / n;
  D.eq = function (cs) {
    const free = cs.pi / (D.F3.b + D.F3.c), n = Math.min(free, cs.cap);
    return { n, free, f: D.perHead(cs.pi, n), abs: D.F3.b * n / cs.pi, full: cs.pi / D.F3.b, capped: cs.cap < free };
  };
  D.F3.cases.forEach(cs => Object.assign(cs, D.eq(cs)));
  D.absLab = a => Math.abs(a - 0.5) < 1e-9 ? '一半（50%）' : '约 ' + Math.round(a * 100) + '%（' + D.n1(a * 100) + '%）';

  window.S1001Data = D;
})();
