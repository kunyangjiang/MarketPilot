/* S11-02 的模型与数字：与课文和本课的数值核验脚本逐条一致。图上的每一个数都由这里算出，课程页配置在生成页面时也读这个文件
 * 1. 伪随机数 mulberry32；2. 标准正态 Box–Muller（只用余弦一支，用 1 − u1 避开 ln 0）
 * 3. 20 只模拟股票：种子 20261129 + j，日回报 1% × z，P0 = 100；第 1–250 天预热，第 251–1,500 天前五年，第 1,501–2,750 天后五年
 * 4. 64 条规则：均线、双均线、过滤、连涨连跌；5. 第 t 天的持仓由第 t − lag 天收盘的信号决定，lag = 1 正确，lag = 0 前视
 * 6. 贝利等人的期望最大值近似；7. 1,000 只基金的幸存者模拟（种子 1996） */
(function () {
  'use strict';
  const D = {};
  const BASE = 20261129, NS = 20, DAYS = 2750, YEAR = 250, IS_A = 251, IS_B = 1500, OOS_A = 1501, OOS_B = 2750;
  Object.assign(D, { BASE, NS, DAYS, YEAR, IS_A, IS_B, OOS_A, OOS_B, COSTS: [0, 0.001] });

  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function normals(seed, n) {
    const r = mulberry32(seed), z = [];
    for (let i = 0; i < n; i++) { const u1 = 1 - r(), u2 = r(); z.push(Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)); }
    return z;
  }
  D.mulberry32 = mulberry32; D.normals = normals;

  /* 模拟股票（按需生成并缓存） */
  const MK = {};
  function market(j) {
    if (MK[j]) return MK[j];
    const z = normals(BASE + j, DAYS); const r = [0]; const P = [100];
    for (let t = 1; t <= DAYS; t++) { r.push(0.01 * z[t - 1]); P.push(P[t - 1] * (1 + r[t])); }
    return (MK[j] = { r, P, A: {} });
  }
  D.market = market;

  /* 64 条规则，顺序即「逐个尝试」的顺序 */
  const RULES = [];
  for (const n of [5, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200]) for (const d of [1, -1]) RULES.push({ k: 'ma', n, d });
  for (const s of [5, 10, 20]) for (const l of [50, 100, 200]) for (const d of [1, -1]) RULES.push({ k: 'mm', s, l, d });
  for (const x of [1, 2, 3, 5, 8, 10]) for (const d of [1, -1]) RULES.push({ k: 'flt', x, d });
  for (const n of [1, 2, 3, 4, 5]) for (const d of [1, -1]) RULES.push({ k: 'run', n, d });
  D.RULES = RULES;
  D.KINDS = [
    { k: 'ma', name: '均线', ps: [5, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200].map(n => ({ v: String(n), t: n + ' 天', m: { n } })) },
    { k: 'mm', name: '双均线', ps: [5, 10, 20].flatMap(s => [50, 100, 200].map(l => ({ v: s + '-' + l, t: s + ' / ' + l + ' 天', m: { s, l } }))) },
    { k: 'flt', name: '过滤', ps: [1, 2, 3, 5, 8, 10].map(x => ({ v: String(x), t: x + '%', m: { x } })) },
    { k: 'run', name: '连涨连跌', ps: [1, 2, 3, 4, 5].map(n => ({ v: String(n), t: n + ' 天', m: { n } })) }
  ];
  D.pkey = R => R.k === 'mm' ? R.s + '-' + R.l : String(R.k === 'flt' ? R.x : R.n);
  D.ruleIndex = (k, pv, d) => RULES.findIndex(R => R.k === k && D.pkey(R) === pv && R.d === d);
  D.ruleName = R => R.k === 'ma' ? '均线 ' + R.n + ' 天' : R.k === 'mm' ? '双均线 ' + R.s + ' / ' + R.l + ' 天' : R.k === 'flt' ? '过滤 ' + R.x + '%' : (R.d > 0 ? '连涨 ' : '连跌 ') + R.n + ' 天';
  D.dirName = R => R.d > 0 ? '顺着做' : '反着做';
  D.ruleFull = R => D.ruleName(R) + '，' + D.dirName(R);
  D.ruleSay = R => {
    if (R.k === 'ma') return R.d > 0 ? `收盘价在过去 ${R.n} 天平均价之上，就持有` : `收盘价不在过去 ${R.n} 天平均价之上，就持有`;
    if (R.k === 'mm') return R.d > 0 ? `${R.s} 天平均价高于 ${R.l} 天平均价，就持有` : `${R.s} 天平均价不高于 ${R.l} 天平均价，就持有`;
    if (R.k === 'flt') return R.d > 0 ? `从低点涨 ${R.x}% 买进，从高点跌 ${R.x}% 卖出` : `从高点跌 ${R.x}% 买进，从低点涨 ${R.x}% 卖出`;
    return R.d > 0 ? `连涨 ${R.n} 天后持有` : `连跌 ${R.n} 天后持有`;
  };

  /* 简单平均：与核验脚本同样的逐项相加次序，所以每个数逐位相同；每只股票每个 n 只算一次 */
  function avgs(m, n) {
    if (m.A[n]) return m.A[n];
    const P = m.P, a = new Float64Array(DAYS + 1);
    for (let u = n; u <= DAYS; u++) { let s = 0; for (let k = u - n + 1; k <= u; k++) s += P[k]; a[u] = s / n; }
    return (m.A[n] = a);
  }
  /* 第 u 天收盘的信号（「反着做」在下面按规则取反） */
  function signals(m, R) {
    const P = m.P, sig = new Uint8Array(DAYS + 1);
    if (R.k === 'flt') {
      let s = 0, h = P[0], l = P[0];
      for (let u = 0; u <= DAYS; u++) {
        if (s === 0) { l = Math.min(l, P[u]); if (P[u] >= l * (1 + R.x / 100)) { s = 1; h = P[u]; } }
        else { h = Math.max(h, P[u]); if (P[u] <= h * (1 - R.x / 100)) { s = 0; l = P[u]; } }
        sig[u] = s;
      }
    } else if (R.k === 'ma') {
      const a = avgs(m, R.n);
      for (let u = R.n; u <= DAYS; u++) sig[u] = P[u] > a[u] ? 1 : 0;
    } else if (R.k === 'mm') {
      const as = avgs(m, R.s), al = avgs(m, R.l);
      for (let u = R.l; u <= DAYS; u++) sig[u] = as[u] > al[u] ? 1 : 0;
    } else {
      for (let u = R.n; u <= DAYS; u++) {
        let up = true, dn = true;
        for (let k = u - R.n + 1; k <= u; k++) { if (!(P[k] > P[k - 1])) up = false; if (!(P[k] < P[k - 1])) dn = false; }
        sig[u] = R.d > 0 ? (up ? 1 : 0) : (dn ? 1 : 0);
      }
    }
    return sig;
  }
  function positions(m, R, lag) {
    const sig = signals(m, R), pos = new Uint8Array(DAYS + 1);
    for (let t = 1; t <= DAYS; t++) {
      const u = t - lag; let p = u >= 0 ? sig[u] : 0;
      if (R.k !== 'run' && R.d < 0) p = 1 - p;
      pos[t] = p;
    }
    return pos;
  }
  function stats(m, pos, a, b, c) {
    const xs = []; let tr = 0, eq = 1, pk = 1, dd = 0, inm = 0;
    for (let t = a; t <= b; t++) {
      const ch = Math.abs(pos[t] - pos[t - 1]); if (ch) tr++;
      const x = pos[t] * m.r[t] - c * ch; xs.push(x); eq *= 1 + x; pk = Math.max(pk, eq); dd = Math.max(dd, 1 - eq / pk); inm += pos[t];
    }
    const n = xs.length, mu = xs.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(xs.reduce((s, x) => s + (x - mu) ** 2, 0) / (n - 1));
    return { sh: sd > 0 ? mu / sd * Math.sqrt(YEAR) : 0, ann: Math.pow(eq, YEAR / n) - 1, mdd: dd, trades: tr, perYear: tr / (n / YEAR), inMkt: inm / n };
  }
  const ONES = new Uint8Array(DAYS + 1).fill(1);
  D.positions = (j, i, lag) => positions(market(j), RULES[i], lag);
  D.stats = stats;
  /* 一条规则在一只股票上的两段成绩 */
  D.combo = (j, i, lag, c) => { const m = market(j), pos = positions(m, RULES[i], lag); return { j, i, pos, IS: stats(m, pos, IS_A, IS_B, c), OOS: stats(m, pos, OOS_A, OOS_B, c) }; };
  /* 一直持有：不计成本 */
  const HOLD = {};
  D.hold = j => HOLD[j] || (HOLD[j] = { IS: stats(market(j), ONES, IS_A, IS_B, 0), OOS: stats(market(j), ONES, OOS_A, OOS_B, 0) });
  /* 一只股票上的 64 条 */
  const ONE = {};
  D.stock = (j, lag, c) => { const k = j + '|' + lag + '|' + c; if (ONE[k]) return ONE[k]; return (ONE[k] = RULES.map((R, i) => { const x = D.combo(j, i, lag, c); return { j, i, IS: x.IS, OOS: x.OOS }; })); };
  /* 20 只股票上的 1,280 个组合，按「股票 1→20、每只股票内按规则顺序」排列 */
  const UNI = {};
  D.universe = (lag, c) => { const k = lag + '|' + c; if (UNI[k]) return UNI[k]; let out = []; for (let j = 1; j <= NS; j++) out = out.concat(D.stock(j, lag, c)); return (UNI[k] = out); };
  D.byIS = U => [...U].sort((a, b) => b.IS.sh - a.IS.sh);
  D.summary = U => {
    const n = U.length, mI = U.reduce((s, x) => s + x.IS.sh, 0) / n, mO = U.reduce((s, x) => s + x.OOS.sh, 0) / n;
    let c = 0, va = 0, vb = 0; for (const x of U) { c += (x.IS.sh - mI) * (x.OOS.sh - mO); va += (x.IS.sh - mI) ** 2; vb += (x.OOS.sh - mO) ** 2; }
    const top = D.byIS(U).slice(0, 10);
    return { mI, mO, corr: c / Math.sqrt(va * vb), over1: U.filter(x => x.IS.sh > 1).length, top10oos: top.reduce((s, x) => s + x.OOS.sh, 0) / 10, rms: Math.sqrt(U.reduce((s, x) => s + x.IS.sh ** 2, 0) / n), best: top[0] };
  };
  /* 逐个尝试到第 N 次为止的最好成绩 */
  D.runBest = U => { let b = -Infinity; return U.map(x => (b = Math.max(b, x.IS.sh))); };

  /* 贝利等人：N 次独立、真实夏普为 0 的尝试，样本内最好夏普的期望近似（Acklam 正态分位数） */
  function invNorm(p) {
    const a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02, 1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    const b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02, 6.680131188771972e+01, -1.328068155288572e+01];
    const c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00, -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    const d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00, 3.754408661907416e+00];
    const pl = 0.02425;
    if (p < pl) { const q = Math.sqrt(-2 * Math.log(p)); return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    if (p > 1 - pl) { const q = Math.sqrt(-2 * Math.log(1 - p)); return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) / ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1); }
    const q = p - 0.5, r = q * q; return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q / (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  const GAMMA = 0.5772156649;
  D.emax = (N, y) => ((1 - GAMMA) * invNorm(1 - 1 / N) + GAMMA * invNorm(1 - 1 / (N * Math.E))) / Math.sqrt(y);
  D.F2_MARKS = [10, 64, 640, 1280];
  D.F2_ROWS = [1, 10, 64, 100, 640, 1280];

  /* 幸存者模拟：1,000 只基金 × 10 年，年超额 = 6 × z（个百分点），累计跌破 −10 即在该年末关闭 */
  D.FUND_YEARS = [1, 3, 5, 10];
  D.funds = () => {
    if (D._F) return D._F;
    const z = normals(1996, 10000), F = [];
    for (let i = 0; i < 1000; i++) {
      const e = z.slice(i * 10, i * 10 + 10).map(x => 6 * x); let c = 0, dead = 99;
      for (let y = 0; y < 10; y++) { c += e[y]; if (c < -10) { dead = y + 1; break; } }
      F.push({ e, dead });
    }
    const at = k => {
      const s = F.filter(f => f.dead > k);
      const survAvg = s.reduce((a, f) => a + f.e.slice(0, k).reduce((p, q) => p + q, 0) / k, 0) / s.length;
      let tot = 0, yrs = 0; for (const f of F) { const n = Math.min(k, f.dead); for (let y = 0; y < n; y++) { tot += f.e[y]; yrs++; } }
      return { k, alive: s.length, survAvg, allAvg: tot / yrs, closed: F.filter(f => f.dead <= k).length };
    };
    return (D._F = { F, at });
  };

  /* 格式：负号用 −；百分数一位小数，夏普比率两位 */
  const neg = s => s.replace('-', '−');
  D.pc = x => neg((x * 100).toFixed(1)) + '%';
  D.sh = x => neg(x.toFixed(2));
  D.sg = (x, k) => (x >= 0 ? '+' : '−') + Math.abs(x).toFixed(k === undefined ? 2 : k);
  D.num = n => n.toLocaleString('en-US');
  D.neg = neg;

  window.S1102Data = D;
})();
