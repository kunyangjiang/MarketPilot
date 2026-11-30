/* S09-04 的数字。图上的数字都由这里算出，config.js 用 vm 读同一个文件生成开场、图 1 与表格视图
 * 一、GSAMP Trust 2006-NC2 的资本结构：取自该交易的招股说明书（经纽约联储 2008 年工作论文的表整理），按评级字母合并各档
 * 二、教学池子与单因子模型：池子 $1 亿，三层（次级 0–8%、中间 8%–A、高级 A–100%），损失程度 40%；
 *     算法与本课的数值核验脚本逐条相同（Φ 用泰勒级数与连分式，Φ⁻¹ 二分；随机数 mulberry32，种子 90401） */
(function () {
  'use strict';
  const D = {};

  /* ---------- 一、GSAMP Trust 2006-NC2 ---------- */
  // [档, 名义金额（美元）, 占池子 %, 票面差额（相对一个月 LIBOR，百分点；X 无票面利率）]
  D.groups = [
    { k: 'X', name: '超额抵押', rate: '无评级', n: '一档', tr: [['X', 12340995, 1.40, null]] },
    { k: 'BB', name: 'BB', rate: 'BB+、BB', n: '两档', tr: [['B-1', 6170000, 0.70, 2.50], ['B-2', 8815000, 1.00, 2.50]] },
    { k: 'BBB', name: 'BBB', rate: 'BBB+ 至 BBB−', n: '三档', tr: [['M-7', 12341000, 1.40, 0.90], ['M-8', 11019000, 1.25, 1.00], ['M-9', 7052000, 0.80, 2.05]] },
    { k: 'A', name: 'A', rate: 'A+ 至 A−', n: '三档', tr: [['M-4', 14986000, 1.70, 0.35], ['M-5', 14545000, 1.65, 0.37], ['M-6', 13663000, 1.55, 0.46]] },
    { k: 'AA', name: 'AA', rate: 'AA+ 至 AA−', n: '三档', tr: [['M-1', 35700000, 4.05, 0.30], ['M-2', 28649000, 3.25, 0.31], ['M-3', 16748000, 1.90, 0.32]] },
    { k: 'AAA', name: 'AAA', rate: 'AAA（穆迪记作 Aaa）', n: '五档', tr: [['A-1', 239618000, 27.18, 0.15], ['A-2A', 214090000, 24.29, 0.07], ['A-2B', 102864000, 11.67, 0.09], ['A-2C', 99900000, 11.33, 0.15], ['A-2D', 42998000, 4.88, 0.24]] }
  ];
  let below = 0;
  D.groups.forEach(g => {
    g.pct = Math.round(g.tr.reduce((s, t) => s + t[2], 0) * 100) / 100;
    g.below = Math.round(below * 100) / 100;
    below += g.pct;
    g.amt = g.tr.reduce((s, t) => s + t[1], 0);
  });
  D.GS = { loans: 3949, total: D.groups.reduce((s, g) => s + g.amt, 0), aaa: D.groups[5].pct, cushion: D.groups[5].below };

  /* ---------- 二、模型 ---------- */
  const LGD = 0.40, EQ = 0.08;
  D.LGD = LGD; D.EQ = EQ; D.POOL = 1e8;
  D.PS = [0.10, 0.15, 0.20]; D.AS = [0.15, 0.20, 0.25, 0.30]; D.SS = [0, 0.02, 0.04];
  D.RHO_MAX = 0.60; D.RHO_STEP = 0.05; D.L_MAX = 0.40;
  D.BASE = { p: 0.15, rho: 0.10, A: 0.20, s: 0, L: 0.12 };
  D.SEED = 90401;
  D.SCALE = [[0.0019, 'AAA'], [0.0115, 'AA'], [0.0244, 'A'], [0.0726, 'BBB']];

  // 标准正态累积分布 Φ：|x|≤3 泰勒级数，|x|>3 连分式（200 层）
  function Phi(x) {
    if (x < -37) return 0; if (x > 37) return 1;
    const ax = Math.abs(x); let q;
    const phi = Math.exp(-ax * ax / 2) / Math.sqrt(2 * Math.PI);
    if (ax <= 3) {
      let term = ax, sum = ax;
      for (let n = 1; n < 200; n++) { term *= ax * ax / (2 * n + 1); sum += term; if (term < 1e-18) break; }
      q = 1 - (0.5 + phi * sum);
    } else {
      let f = ax; for (let k = 200; k >= 1; k--) f = ax + k / f;
      q = phi / f;
    }
    return x >= 0 ? 1 - q : q;
  }
  // Φ⁻¹：在 [−12, 12] 上二分。区间宽度降到双精度分辨率以下后结果不再变化，所以取 64 次即与 200 次相同
  const invCache = new Map();
  function PhiInv(u) {
    if (invCache.has(u)) return invCache.get(u);
    let lo = -12, hi = 12;
    for (let i = 0; i < 64; i++) { const m = (lo + hi) / 2; if (Phi(m) < u) lo = m; else hi = m; }
    const r = (lo + hi) / 2;
    if (invCache.size < 20000) invCache.set(u, r);
    return r;
  }
  // 池子损失率 L 超过 x 的概率
  function S(x, p, rho) {
    if (x < 0) return 1; const d = x / LGD; if (d >= 1) return 0; if (d === 0) return 1;
    if (rho === 0) return (LGD * p > x) ? 1 : 0;
    return Phi((PhiInv(p) - Math.sqrt(1 - rho) * PhiInv(d)) / Math.sqrt(rho));
  }
  // 给定天气 Z 的池子损失率
  const lossGivenZ = (z, p, rho) => LGD * Phi((PhiInv(p) - Math.sqrt(rho) * z) / Math.sqrt(1 - rho));
  // 各层预期损失（占本层），复合辛普森 2,000 段
  function ETL(a, b, p, rho, s) {
    const n = 2000, h = (b - a) / n; let sum = S(a + s, p, rho) + S(b + s, p, rho);
    for (let i = 1; i < n; i++) sum += S(a + s + i * h, p, rho) * (i % 2 ? 4 : 2);
    return sum * h / 3 / (b - a);
  }
  const quantile = (c, p, rho) => rho === 0 ? LGD * p : LGD * Phi((PhiInv(p) + Math.sqrt(rho) * PhiInv(c)) / Math.sqrt(1 - rho));
  const scale = pr => { for (const [t, r] of D.SCALE) if (pr <= t) return r; return '低于投资级'; };
  function reqAAA(p, rho, s) { let lo = 0, hi = LGD; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (S(m + s, p, rho) > 0.0019) lo = m; else hi = m; } return hi; }
  Object.assign(D, { Phi, PhiInv, S, ETL, quantile, scale, reqAAA, lossGivenZ });

  /* 瀑布：池子已实现的损失率 L、超额利差先吸收 s、垫层厚度 A。返回每层亏损（占池子）与占本层 */
  D.cuts = A => [{ k: 'eq', name: '次级层', a: 0, b: EQ }, { k: 'mz', name: '中间层', a: EQ, b: A }, { k: 'sn', name: '高级层', a: A, b: 1 }];
  D.waterfall = function (L, s, A) {
    const eff = Math.max(L - s, 0);
    const tr = D.cuts(A).map(c => { const loss = Math.min(Math.max(eff - c.a, 0), c.b - c.a); return Object.assign({ loss, own: loss / (c.b - c.a) }, c); });
    return { L, s, A, eff, absorbed: Math.min(L, s), tr };
  };

  /* 损失分布的全部输出（按参数缓存） */
  const memo = new Map();
  D.dist = function (p, rho, A, s) {
    const key = [p, rho, A, s].join('|');
    if (memo.has(key)) return memo.get(key);
    const hist = [];
    for (let k = 0; k < 40; k++) hist.push(Math.max(0, S(k / 100, p, rho) - S((k + 1) / 100, p, rho)));
    const tr = D.cuts(A).map(c => {
      const hit = S(c.a + s, p, rho);
      return Object.assign({ hit, etl: ETL(c.a, c.b, p, rho, s), rate: scale(hit) }, c);
    });
    const r = { p, rho, A, s, hist, tr, mean: LGD * p, q99: quantile(0.99, p, rho), req: reqAAA(p, rho, s) };
    memo.set(key, r);
    return r;
  };

  /* 随机数：mulberry32；每个情景用两个均匀数，Box–Muller 只取 cos 一支 */
  D.draws = function (seed) {
    let a = seed >>> 0;
    const u = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    return () => { let u1 = u(); const u2 = u(); if (u1 === 0) u1 = 1 / 4294967296; return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); };
  };

  /* ---------- 格式 ---------- */
  D.num = n => n.toLocaleString('en-US');
  D.wan = x => '$' + D.num(Math.round(x * D.POOL / 1e4)) + ' 万';           // 占池子的比例 → 万美元
  D.pc = (x, d) => (x * 100).toFixed(d) + '%';
  D.own = x => x >= 1 - 1e-12 ? '100%' : (x * 100).toFixed(1) + '%';
  D.lpc = x => { const v = Math.round(x * 10000) / 100; return (Number.isInteger(v) ? String(v) : v.toFixed(2)) + '%'; };  // 损失率：整数不带小数
  D.prob = (x, rho) => rho === 0 || x === 0 ? (x >= 1 ? '100%' : '0') : x >= 0.99995 ? '100%' : x < 0.00005 ? '不到 0.005%' : (x * 100).toFixed(2) + '%';
  D.etl = x => x <= 0 ? '0' : x < 0.000005 ? '不到 0.001%' : x < 0.01 ? (x * 100).toFixed(3) + '%' : (x * 100).toFixed(1) + '%';
  D.rho = r => r.toFixed(2);
  D.spread = v => v == null ? '无票面利率' : '+' + v.toFixed(2);
  window.S0904Data = D;
})();
