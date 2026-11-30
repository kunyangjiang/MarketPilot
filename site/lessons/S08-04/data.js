/* S08-04 的数字：全部是教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 北岭电池起始价 $50；净卖出每 1,000 股压低价格 $0.10（市场深一倍时 $0.05）
 * 四批融资账户，每户 1,000 股；一批账户相同，合起来当一个账户计算 */
(function () {
  'use strict';
  const D = { P0: 50, SHOCKS: [0, 15000, 30000, 45000], MS: [25, 30], KS: [10, 5], MODES: ['all', 'line'] };
  D.GROUPS = [
    { id: '甲', a: 20, d: 36000 },
    { id: '乙', a: 30, d: 34500 },
    { id: '丙', a: 40, d: 33000 },
    { id: '丁', a: 50, d: 27000 }
  ];
  /* 追缴线：每户欠款 ÷（1,000 股 ×（1 − 维持要求）） */
  D.line = (d, m) => d / (1000 * (1 - m / 100));

  /* 图 1：一个账户的三张快照（1,000 股，欠款 $36,000，维持要求 25%） */
  D.ACCT = { n: 1000, debt: 36000, m: 25, p1: 45, sold: 200 };
  D.snaps = function () {
    const A = D.ACCT, out = [];
    const snap = (p, n, debt) => { const v = n * p, e = v - debt, r = v * A.m / 100; return { p, n, v, debt, e, r, gap: Math.max(0, r - e), pct: Math.round(e / v * 1000) / 10 }; };
    out.push(snap(D.P0, A.n, A.debt));
    out.push(snap(A.p1, A.n, A.debt));
    out.push(snap(A.p1, A.n - A.sold, A.debt - A.sold * A.p1));
    return out;
  }();

  /* 图 2：连锁抛售。mode = 'all' 整户卖掉，'line' 只卖到维持线；m 维持要求（%）；k 每 1,000 股价格变动（美分）
   * 价格以美分计、保留三位小数；每一轮只看本轮起始价，卖出按本轮起始价成交，所得全部还债 */
  D.run = function (o) {
    const shock = o.shock, k = o.k, m = o.m, mode = o.mode;
    const g = D.GROUPS.map(x => ({ id: x.id, n: x.a * 1000, D: x.a * x.d }));
    const lineOf = a => a.n ? a.D / (a.n * (1 - m / 100)) : null;
    const state = () => g.map(a => ({ id: a.id, n: a.n, line: lineOf(a) }));
    let P = 5000 - shock / 1000 * k;
    const start = P / 100, rows = [], s0 = state();
    for (let r = 1; r <= 100; r++) {
      const p = P / 100, sold = [];
      for (const a of g) {
        if (!a.n) continue;
        const E = a.n * p - a.D;
        if (E * 100 >= m * a.n * p - 1e-6) continue;
        const x = mode === 'all' ? a.n : Math.min(a.n, Math.ceil(a.n - E / (m / 100 * p) - 1e-9));
        sold.push({ id: a.id, x, all: x === a.n, lineWas: lineOf(a) });
        a.n -= x; a.D -= x * p;
      }
      const tot = sold.reduce((u, v) => u + v.x, 0);
      if (!tot) break;
      P = Math.round((P - tot / 1000 * k) * 1000) / 1000;
      rows.push({ at: p, sold, tot, after: P / 100, st: state() });
    }
    return { shock, k, m, mode, start, s0, end: P / 100, rows, total: rows.reduce((u, r) => u + r.tot, 0) };
  };
  D.key = o => o.mode + '-' + o.m + '-' + o.k + '-' + o.shock;
  D.ALL = {};
  D.MODES.forEach(mode => D.MS.forEach(m => D.KS.forEach(k => D.SHOCKS.forEach(shock => { const o = { mode, m, k, shock }; D.ALL[D.key(o)] = D.run(o); }))));
  D.BASE = { mode: 'all', m: 25, k: 10, shock: 30000 };

  /* 金额：整数不带小数，其余两位；不是整美分时加「约」 */
  D.usd = x => {
    const c = Math.round(x * 100000) / 1000;            // 美分，三位小数
    const exact = Math.abs(c - Math.round(c)) < 1e-9;
    const v = Math.round(c) / 100;
    const s = '$' + (Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
    return (exact ? '' : '约 ') + s;
  };
  D.usd2 = x => '$' + (Math.round(x * 100) / 100).toFixed(2);   // 表格：一律两位
  D.num = n => n.toLocaleString('en-US');
  D.depth = k => '$' + (k / 100).toFixed(2);
  window.S0804Data = D;
})();
