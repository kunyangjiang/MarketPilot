// S11-02 数值核验：用与图 1–3 相同的算法重新生成全部模拟数据，重算课文与图方案里的每个数，并断言它们确实写在文件里。
// 运行：node "S11-02 数值核验.js"（任意目录均可）。不依赖网络。加参数 --vectors 只打印测试向量与汇总数字。
// 文献与监管规定里的单个数字（7,846、17.17%、0.27%、0.07%、1%、45、26% 等）只核对课文写了该数；出处见《来源登记与证据核验表》。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');

// ================= 模型（与《图与交互方案》第一节逐条对应） =================
// 1. 伪随机数：mulberry32，32 位整数种子
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
// 2. 标准正态：Box–Muller，每个正态数依次取两个均匀数 u1、u2，只用余弦一支；用 1 − u1 避免 ln 0
function normals(seed, n) {
  const r = mulberry32(seed), z = [];
  for (let i = 0; i < n; i++) { const u1 = 1 - r(), u2 = r(); z.push(Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)); }
  return z;
}
// 3. 模拟股票：j = 1..20，种子 20261129 + j；日回报 r_t = 1% × z_t，t = 1..2750；P_0 = 100，P_t = P_{t−1}(1 + r_t)
const BASE = 20261129, NS = 20, DAYS = 2750, YEAR = 250, IS_A = 251, IS_B = 1500, OOS_A = 1501, OOS_B = 2750;
function market(j) {
  const z = normals(BASE + j, DAYS); const r = [0]; const P = [100];
  for (let t = 1; t <= DAYS; t++) { r.push(0.01 * z[t - 1]); P.push(P[t - 1] * (1 + r[t])); }
  return { r, P };
}
// 4. 64 条规则（顺序即「逐个尝试」的顺序）
function rules() {
  const L = [];
  for (const n of [5, 10, 20, 30, 40, 50, 60, 80, 100, 120, 150, 200]) for (const d of [1, -1]) L.push({ k: 'ma', n, d });
  for (const s of [5, 10, 20]) for (const l of [50, 100, 200]) for (const d of [1, -1]) L.push({ k: 'mm', s, l, d });
  for (const x of [1, 2, 3, 5, 8, 10]) for (const d of [1, -1]) L.push({ k: 'flt', x, d });
  for (const n of [1, 2, 3, 4, 5]) for (const d of [1, -1]) L.push({ k: 'run', n, d });
  return L;
}
const avg = (P, u, n) => { let s = 0; for (let k = u - n + 1; k <= u; k++) s += P[k]; return s / n; };
// 5. 持仓：第 t 天的持仓（1 持有，0 现金）由第 u = t − lag 天收盘时的信息决定；lag = 1 正确，lag = 0 为前视
function positions(m, R, lag) {
  const P = m.P, pos = new Array(DAYS + 1).fill(0), sig = new Array(DAYS + 1).fill(0);
  if (R.k === 'flt') { // 过滤规则状态机：空仓时记最低价，收盘价 ≥ 最低价 ×(1 + x%) 转持有；持有时记最高价，收盘价 ≤ 最高价 ×(1 − x%) 转空仓
    let s = 0, h = P[0], l = P[0];
    for (let u = 0; u <= DAYS; u++) {
      if (s === 0) { l = Math.min(l, P[u]); if (P[u] >= l * (1 + R.x / 100)) { s = 1; h = P[u]; } }
      else { h = Math.max(h, P[u]); if (P[u] <= h * (1 - R.x / 100)) { s = 0; l = P[u]; } }
      sig[u] = s;
    }
  } else {
    for (let u = 0; u <= DAYS; u++) {
      let p = 0;
      if (R.k === 'ma' && u >= R.n) p = P[u] > avg(P, u, R.n) ? 1 : 0;
      if (R.k === 'mm' && u >= R.l) p = avg(P, u, R.s) > avg(P, u, R.l) ? 1 : 0;
      if (R.k === 'run' && u >= R.n) {
        let up = true, dn = true;
        for (let k = u - R.n + 1; k <= u; k++) { if (!(P[k] > P[k - 1])) up = false; if (!(P[k] < P[k - 1])) dn = false; }
        sig[u] = R.d > 0 ? (up ? 1 : 0) : (dn ? 1 : 0); continue; // 连涨连跌：顺着做 = 连涨 k 天后持有；反着做 = 连跌 k 天后持有
      }
      sig[u] = p;
    }
  }
  for (let t = 1; t <= DAYS; t++) {
    const u = t - lag; let p = u >= 0 ? sig[u] : 0;
    if (R.k !== 'run' && R.d < 0) p = 1 - p; // 均线、双均线、过滤规则的「反着做」= 持仓取反
    pos[t] = p;
  }
  return pos;
}
// 6. 区间成绩：x_t = pos_t × r_t − c × |pos_t − pos_{t−1}|；夏普 = 日均 ÷ 日标准差（n − 1）× √250；年化 = (Π(1 + x))^(250/天数) − 1；
//    最大回撤按日末净值，起点净值 1 计入最高点；换仓次数 = 持仓变动次数（含区间第一天相对前一天的变动）
function stats(m, pos, a, b, c) {
  const xs = []; let tr = 0, eq = 1, pk = 1, dd = 0, inm = 0;
  for (let t = a; t <= b; t++) {
    const ch = Math.abs(pos[t] - pos[t - 1]); if (ch) tr++;
    const x = pos[t] * m.r[t] - c * ch; xs.push(x); eq *= 1 + x; pk = Math.max(pk, eq); dd = Math.max(dd, 1 - eq / pk); inm += pos[t];
  }
  const n = xs.length, mu = xs.reduce((s, x) => s + x, 0) / n, sd = Math.sqrt(xs.reduce((s, x) => s + (x - mu) ** 2, 0) / (n - 1));
  return { sh: sd > 0 ? mu / sd * Math.sqrt(YEAR) : 0, ann: Math.pow(eq, YEAR / n) - 1, mdd: dd, trades: tr, perYear: tr / (n / YEAR), inMkt: inm / n };
}
const ONES = new Array(DAYS + 1).fill(1);
function universe(lag, c) {
  const out = []; const L = rules();
  for (let j = 1; j <= NS; j++) {
    const m = market(j);
    L.forEach((R, i) => { const pos = positions(m, R, lag); out.push({ j, i, R, IS: stats(m, pos, IS_A, IS_B, c), OOS: stats(m, pos, OOS_A, OOS_B, c) }); });
  }
  return out;
}
// 7. 贝利等人（2014）式 (2.4)/(3.1)：N 次独立尝试、真实夏普为 0 时样本内最好夏普的期望 ≈ [(1 − γ) Z⁻¹(1 − 1/N) + γ Z⁻¹(1 − 1/(N e))] ÷ √年数
function invNorm(p) { // Acklam 近似，相对误差约 1e−9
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
const emax = (N, y) => ((1 - GAMMA) * invNorm(1 - 1 / N) + GAMMA * invNorm(1 - 1 / (N * Math.E))) / Math.sqrt(y);
// 8. 幸存者模拟：1,000 只基金 × 10 年，种子 1996，按基金依次取 10 个标准正态数（基金 1 的第 1–10 年，基金 2 的……）；
//    年超额回报 = 6% × z；年末若累计超额（逐年相加）< −10%，该基金在那一年末关闭
function funds() {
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
    return { alive: s.length, survAvg, allAvg: tot / yrs };
  };
  return { F, at };
}
module.exports = { mulberry32, normals, market, rules, positions, stats, universe, emax, funds };

// ================= 测试向量模式 =================
const f2 = x => x.toFixed(2), f1 = x => x.toFixed(1), pc1 = x => (x * 100).toFixed(1), pc2 = x => (x * 100).toFixed(2);
if (process.argv.includes('--vectors')) {
  const r = mulberry32(BASE + 1); console.log('mulberry32(20261130) 前 4 个：', [r(), r(), r(), r()].map(x => x.toFixed(10)).join(', '));
  const z = normals(BASE + 1, 3); console.log('1 号股票 z1..z3：', z.map(x => x.toFixed(6)).join(', '));
  const m1 = market(1); console.log('1 号股票 P1..P3：', m1.P.slice(1, 4).map(x => x.toFixed(4)).join(', '), ' P2750 =', m1.P[DAYS].toFixed(4));
  const m7 = market(7); console.log('7 号股票 P1250、P1500、P2750：', [m7.P[1250], m7.P[1500], m7.P[2750]].map(x => x.toFixed(4)).join(', '));
  const zf = normals(1996, 2); console.log('基金种子 1996 z1、z2：', zf.map(x => x.toFixed(6)).join(', '));
  for (const N of [2, 10, 45, 64, 100, 640, 1280]) console.log('emax', N, emax(N, 5).toFixed(4), '一年', emax(N, 1).toFixed(4));
  for (let j = 1; j <= NS; j++) { const m = market(j), a = stats(m, ONES, IS_A, IS_B, 0), b = stats(m, ONES, OOS_A, OOS_B, 0); console.log('持有', j, f2(a.sh), pc1(a.ann), pc1(a.mdd), '|', f2(b.sh), pc1(b.ann)); }
  const U = universe(1, 0).sort((a, b) => b.IS.sh - a.IS.sh);
  U.slice(0, 20).forEach(x => console.log(x.j, JSON.stringify(x.R), x.IS.sh.toFixed(4), pc2(x.IS.ann), pc1(x.IS.mdd), x.IS.trades, '|', x.OOS.sh.toFixed(4), pc2(x.OOS.ann), pc1(x.OOS.mdd)));
  const fs_ = funds(); for (const k of [1, 3, 5, 10]) { const a = fs_.at(k); console.log('基金', k, a.alive, a.survAvg.toFixed(4), a.allAvg.toFixed(4)); }
  process.exit(0);
}

// ================= 断言 =================
const lesson = read('S11-02 课文 v1 候选.md');
const figs = read('S11-02 图与交互方案 v1 候选.md');
const body = lesson.slice(lesson.indexOf('\n---') + 4);
const main = body.split('### 参考来源')[0];
let pass = 0, fail = 0;
function ok(name, cond, note) { if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); } }
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));
const same = (R, Q) => JSON.stringify(R) === JSON.stringify(Q);

// ---------- 一、生成器与测试向量 ----------
{
  const r = mulberry32(BASE + 1); const v = [r(), r(), r(), r()].map(x => x.toFixed(10));
  inF('mulberry32(20261130) 前 4 个均匀数：' + v.join('、'));
  const z = normals(BASE + 1, 3).map(x => x.toFixed(6)); inF('1 号股票 z₁、z₂、z₃：' + z.join('、'));
  const m1 = market(1); inF('1 号股票 P₁、P₂、P₃：' + m1.P.slice(1, 4).map(x => x.toFixed(4)).join('、'));
  inF('P₂₇₅₀ = ' + m1.P[DAYS].toFixed(4));
  const zf = normals(1996, 2).map(x => x.toFixed(6)); inF('种子 1996 的 z₁、z₂：' + zf.join('、'));
  ok('规则 64 条，组合 1,280 个', rules().length === 64 && rules().length * NS === 1280);
  inL('每只股票共 64 条', '一共 1,280 个组合', '1,280 次尝试', '平均是 0，标准差是 1%');
  // 均匀数在 [0,1)；正态的样本均值与标准差合理（全部 20 × 2,750 个）
  let all = []; for (let j = 1; j <= NS; j++) all = all.concat(normals(BASE + j, DAYS));
  const mu = all.reduce((s, x) => s + x, 0) / all.length, sd = Math.sqrt(all.reduce((s, x) => s + (x - mu) ** 2, 0) / (all.length - 1));
  ok('55,000 个模拟正态数：均值接近 0、标准差接近 1', Math.abs(mu) < 0.02 && Math.abs(sd - 1) < 0.02, mu.toFixed(4) + ' ' + sd.toFixed(4));
  // 同一只股票两次生成完全相同（可复现）
  ok('同种子两次生成一致', market(7).P[DAYS] === market(7).P[DAYS]);
}

// ---------- 二、开场与实验室（不计成本、次日生效） ----------
const U = universe(1, 0);
const byIS = [...U].sort((a, b) => b.IS.sh - a.IS.sh);
const best = byIS[0];
{
  ok('最好的组合是 7 号股票、10% 过滤规则、顺着做', best.j === 7 && same(best.R, { k: 'flt', x: 10, d: 1 }), best.j + JSON.stringify(best.R));
  ok('开场：年化 15.6%、夏普 1.21、最大回撤 15.7%', pc1(best.IS.ann) === '15.6' && f2(best.IS.sh) === '1.21' && pc1(best.IS.mdd) === '15.7');
  const m7 = market(7), h7 = stats(m7, ONES, IS_A, IS_B, 0);
  ok('7 号一直持有：11.8%、回撤 38.0%', pc1(h7.ann) === '11.8' && pc1(h7.mdd) === '38.0');
  ok('超额回报约 3.8 个百分点（15.6 − 11.8，按未取整值）', (best.IS.ann - h7.ann) * 100 > 3.75 && (best.IS.ann - h7.ann) * 100 < 3.85, ((best.IS.ann - h7.ann) * 100).toFixed(3));
  ok('回撤不到一半深', best.IS.mdd / h7.mdd < 0.5);
  ok('五年换仓 5 次', best.IS.trades === 5);
  inF('15.57% / 1.2105 / 15.7% / 5 次（持有天数约 65.5%）', '−4.16% / −0.3224 / 30.0%');
  ok('图方案的 4 位数与计算一致', best.IS.sh.toFixed(4) === '1.2105' && pc2(best.IS.ann) === '15.57' && best.OOS.sh.toFixed(4) === '-0.3224' && pc2(best.OOS.ann) === '-4.16' && pc1(best.IS.inMkt) === '65.5');
  ok('约三分之二的日子持有', best.IS.inMkt > 0.6 && best.IS.inMkt < 0.7, best.IS.inMkt.toFixed(3));
  inL('平均每年赚 15.6%，夏普比率 1.21，最大回撤 15.7%', '每年赚 11.8%，最大回撤却有 38.0%', '超额回报约 3.8 个百分点', '只换了 5 次仓', '约三分之二的日子持有');
  // 后五年
  ok('后五年：每年 −4.2%、夏普 −0.32、回撤 30.0%', pc1(best.OOS.ann) === '-4.2' && f2(best.OOS.sh) === '-0.32' && pc1(best.OOS.mdd) === '30.0');
  inL('平均每年亏 4.2%，夏普比率 −0.32，最大回撤 30.0%');
  // 1 号股票 50 天均线
  const a = U.find(x => x.j === 1 && same(x.R, { k: 'ma', n: 50, d: 1 }));
  ok('1 号 50 天均线：−0.18；后五年约 0.21', f2(a.IS.sh) === '-0.18' && f2(a.OOS.sh) === '0.21');
  inF('夏普约 0.21'); inL('前五年的夏普比率是 −0.18');
  const b1 = U.filter(x => x.j === 1).sort((p, q) => q.IS.sh - p.IS.sh)[0];
  ok('1 号试遍 64 条最好 0.69', f2(b1.IS.sh) === '0.69'); inL('最好的那条夏普比率 0.69');
  const n1 = U.filter(x => x.IS.sh > 1).length; ok('夏普超过 1 的 17 个', n1 === 17, n1); inL('有 17 个的五年夏普比率超过 1');
  // 20 只股票一直持有的范围，7 号最高
  const H = []; for (let j = 1; j <= NS; j++) H.push(stats(market(j), ONES, IS_A, IS_B, 0).ann);
  ok('一直持有：−14.8% 到 +11.8%，7 号最高', pc1(Math.min(...H)) === '-14.8' && pc1(Math.max(...H)) === '11.8' && H.indexOf(Math.max(...H)) === 6);
  inL('从每年 −14.8% 到 +11.8% 都有', '7 号股票恰好是这五年里涨得最多的一只');
  // 全体平均与相关
  const mI = U.reduce((s, x) => s + x.IS.sh, 0) / U.length, mO = U.reduce((s, x) => s + x.OOS.sh, 0) / U.length;
  let c = 0, va = 0, vb = 0; for (const x of U) { c += (x.IS.sh - mI) * (x.OOS.sh - mO); va += (x.IS.sh - mI) ** 2; vb += (x.OOS.sh - mO) ** 2; }
  const corr = c / Math.sqrt(va * vb);
  ok('平均：前五年约 −0.02、后五年约 0.09；相关 −0.08', f2(mI) === '-0.02' && f2(mO) === '0.09' && f2(corr) === '-0.08', [mI, mO, corr].map(x => x.toFixed(4)).join(' '));
  inL('前五年的夏普比率平均约 −0.02，后五年约 0.09', '相关系数只有 −0.08');
  // 小题 1：前 10 个的后五年平均
  const name = R => R.k === 'ma' ? '均线 ' + R.n : R.k === 'mm' ? '双均线 ' + R.s + ' / ' + R.l : R.k === 'flt' ? '过滤 ' + R.x + '%' : '连' + R.n;
  byIS.slice(0, 10).forEach((x, k) => inF('| ' + (k + 1) + ' | ' + x.j + ' | ' + name(x.R) + '，' + (x.R.d > 0 ? '顺着做' : '反着做') + ' | ' + x.IS.sh.toFixed(4) + ' | ' + x.OOS.sh.toFixed(4).replace('-', '−') + ' |'));
  const t10 = byIS.slice(0, 10).reduce((s, x) => s + x.OOS.sh, 0) / 10;
  ok('小题 1：最好 10 个后五年平均约 −0.29', f2(t10) === '-0.29', t10.toFixed(4)); inL('最好的 10 个后五年平均约 −0.29');
}

// ---------- 三、最好的一个为什么好看（图 2） ----------
{
  const rms = Math.sqrt(U.reduce((s, x) => s + x.IS.sh ** 2, 0) / U.length);
  ok('五年夏普的均方根约 0.45，理论 1/√5 = 0.447', f2(rms) === '0.45' && Math.abs(rms - 1 / Math.sqrt(5)) < 0.01, rms.toFixed(4));
  inL('散开的幅度（均方根）约为 0.45', '1 ÷ √5', '约 0.45 的误差', '上下晃约 0.45');
  // 逐个尝试的最好成绩（按股票顺序，每只股票内按规则表顺序）
  const ordered = [...U].sort((a, b) => a.j - b.j || a.i - b.i); let bst = -Infinity; const run = {};
  ordered.forEach((x, k) => { bst = Math.max(bst, x.IS.sh); if ([1, 10, 64, 100, 640, 1280].includes(k + 1)) run[k + 1] = bst; });
  ok('逐个尝试：1 次 −0.07、10 次 0.30、64 次 0.69、100 次 0.94、640 与 1,280 次 1.21',
    f2(run[1]) === '-0.07' && f2(run[10]) === '0.30' && f2(run[64]) === '0.69' && f2(run[100]) === '0.94' && f2(run[640]) === '1.21' && f2(run[1280]) === '1.21',
    Object.entries(run).map(([k, v]) => k + ':' + v.toFixed(3)).join(' '));
  inL('试 1 次 −0.07，10 次 0.30，64 次 0.69，100 次 0.94，640 次以后 1.21');
  // 贝利等人公式
  ok('贝利公式：一年数据 10 次约 1.57（论文例子）', f2(emax(10, 1)) === '1.57', emax(10, 1).toFixed(4));
  ok('五年：10 次约 0.70、45 次约 1.00、1,280 次约 1.49', f2(emax(10, 5)) === '0.70' && f2(emax(45, 5)) === '1.00' && f2(emax(1280, 5)) === '1.49',
    [10, 45, 1280].map(N => emax(N, 5).toFixed(4)).join(' '));
  inL('10 次约 0.70，45 次约 1.00，1,280 次约 1.49', '最多只能试大约 45 种彼此独立的设计');
  ok('实线低于虚线（尝试不独立）', run[1280] < emax(1280, 5) && run[64] < emax(64, 5));
  ok('最好成绩随 √(2 ln N) 的上界增长：1,280 次的期望低于上界 √(2 ln 1280)/√5', emax(1280, 5) < Math.sqrt(2 * Math.log(1280)) / Math.sqrt(5));
  ok('10→100 的增量大于 1,000→10,000 的增量', emax(100, 5) - emax(10, 5) > emax(10000, 5) - emax(1000, 5));
  // 双均线 18 次
  ok('双均线 3 × 3 × 2 = 18', rules().filter(R => R.k === 'mm').length === 18); inL('一条「规则」其实是 18 次尝试', '另外 17 个的成绩');
  ok('一次尝试晃到 1.2 的概率很小（< 1%），约 2.7 个标准差、约 0.4%', 1 - Phi(1.2 * Math.sqrt(5)) < 0.01 && (1.2 * Math.sqrt(5)).toFixed(1) === '2.7' && ((1 - Phi(1.2 * Math.sqrt(5))) * 100).toFixed(1) === '0.4', (1 - Phi(1.2 * Math.sqrt(5))).toFixed(5));
  ok('增量：10→100 约 0.43，1,000→10,000 约 0.27', f2(emax(100, 5) - emax(10, 5)) === '0.43' && f2(emax(10000, 5) - emax(1000, 5)) === '0.27', (emax(100, 5) - emax(10, 5)).toFixed(4) + ' ' + (emax(10000, 5) - emax(1000, 5)).toFixed(4));
  inF('10→100 的增量（0.43）大于 1,000→10,000 的增量（约 0.27）', '0.7042', '0.9998', '1.0596', '1.1317', '1.3980', '1.4868', '1.5746');
}
function Phi(x) { // 标准正态分布函数（Abramowitz–Stegun 7.1.26 erf 近似）
  const t = 1 / (1 + 0.3275911 * Math.abs(x) / Math.SQRT2), y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x / 2);
  return x >= 0 ? (1 + y) / 2 : (1 - y) / 2;
}

// ---------- 四、数据窥探的文献数字（只核对课文写了） ----------
inL('7,846 条', '26 条技术交易规则', '1897 到 1986 年', '1987 到 1996 年', '约 26%', '2016 年', '1970 年', '1999 年', '2014 年', '好几百个');

// ---------- 五、幸存者模拟（图 3） ----------
{
  const S = funds(); const k1 = S.at(1), k3 = S.at(3), k5 = S.at(5), k10 = S.at(10);
  ok('存活：946 / 805 / 684 / 538', k1.alive === 946 && k3.alive === 805 && k5.alive === 684 && k10.alive === 538);
  ok('幸存者平均：+0.72 / +1.24 / +1.35 / +1.28', f2(k1.survAvg) === '0.72' && f2(k3.survAvg) === '1.24' && f2(k5.survAvg) === '1.35' && f2(k10.survAvg) === '1.28',
    [k1, k3, k5, k10].map(a => a.survAvg.toFixed(4)).join(' '));
  ok('全部基金平均始终在 0 附近（|x| < 0.2），第 10 年 +0.08', [k1, k3, k5, k10].every(a => Math.abs(a.allAvg) < 0.2) && f2(k10.allAvg) === '0.08');
  ok('偏差在头几年随年数上升', k1.survAvg < k3.survAvg && k3.survAvg < k5.survAvg);
  [[1, k1], [3, k3], [5, k5], [10, k10]].forEach(([k, a]) => inF('| ' + k + ' | ' + a.alive + ' | +' + f2(a.survAvg) + '（' + a.survAvg.toFixed(4) + '） | +' + f2(a.allAvg) + '（' + a.allAvg.toFixed(4) + '） |'));
  ok('课文「约 1.3 个百分点」= 1.28 取一位', f1(k10.survAvg) === '1.3');
  inL('第 1 年末 946 只、+0.72 个百分点；第 3 年末 805 只、+1.24；第 5 年末 684 只、+1.35；第 10 年末 538 只、+1.28', '第 10 年末为 +0.08',
    '只剩 538 只', '平均每年跑赢基准约 1.3 个百分点', '平均只有 +0.08', '标准差为 6%', '跌破 −10%', '1,000 只基金');
  inL('1 年的样本约 0.07%，超过 15 年的样本约 1%');
}

// ---------- 六、前视偏差 ----------
{
  const m7 = market(7), R = { k: 'ma', n: 5, d: 1 };
  const a = stats(m7, positions(m7, R, 1), IS_A, IS_B, 0), b = stats(m7, positions(m7, R, 0), IS_A, IS_B, 0), c = stats(m7, positions(m7, R, 0), OOS_A, OOS_B, 0);
  ok('7 号 5 天均线：正确 3.5% / 0.36；当天 111.5% / 7.20；当天后五年 7.01',
    pc1(a.ann) === '3.5' && f2(a.sh) === '0.36' && pc1(b.ann) === '111.5' && f2(b.sh) === '7.20' && f2(c.sh) === '7.01');
  ok('「翻几十倍」：111.5 ÷ 3.5 在 10 到 100 之间', b.ann / a.ann > 10 && b.ann / a.ann < 100);
  inL('正确回测是平均每年 3.5%，夏普比率 0.36', '每年 111.5%，夏普比率 7.20', '夏普比率仍有 7.01');
}

// ---------- 七、成本 ----------
{
  const m6 = market(6), R = { k: 'flt', x: 1, d: -1 }, pos = positions(m6, R, 1);
  const c0 = stats(m6, pos, IS_A, IS_B, 0), c1 = stats(m6, pos, IS_A, IS_B, 0.001), c2 = stats(m6, pos, IS_A, IS_B, 0.002);
  ok('6 号反着做 1% 过滤：每年约 59 次，12.0% / 1.07', Math.round(c0.perYear) === 59 && pc1(c0.ann) === '12.0' && f2(c0.sh) === '1.07');
  ok('计 0.1%：5.5% / 0.54；0.2%：−0.5%', pc1(c1.ann) === '5.5' && f2(c1.sh) === '0.54' && pc1(c2.ann) === '-0.5');
  ok('它在 17 个超过 1 的组合里', U.some(x => x.j === 6 && same(x.R, R) && x.IS.sh > 1));
  inL('每年换仓约 59 次', '平均每年赚 12.0%，夏普比率 1.07', '每年只剩 5.5%，夏普比率降到 0.54', '每年亏 0.5%');
  const U1 = universe(1, 0.001); const n1 = U1.filter(x => x.IS.sh > 1).length;
  const b1 = U1.find(x => x.j === 7 && same(x.R, { k: 'flt', x: 10, d: 1 }));
  ok('计 0.1%：超过 1 的从 17 减到 12；开场规则 1.21 → 1.20', n1 === 12 && f2(b1.IS.sh) === '1.20');
  ok('6 号规则五年换仓 296 次、11.97%', c0.trades === 296 && pc2(c0.ann) === '11.97'); inF('换仓 296 次 / 五年', '12.0%（11.97%）/ 1.07');
  inL('从 17 个减到 12 个', '夏普比率从 1.21 变成 1.20');
  // 文献
  ok('17.17 ÷ 63.1 ≈ 0.27；6,310 ÷ 100 = 63.1', (17.17 / 63.1).toFixed(2) === '0.27' && 6310 / 100 === 63.1);
  inL('17.17%', '6,310 次', '63.1 次', '0.27%');
  // 小题 3
  ok('小题 3：10 ÷ 50 = 0.2；C 使一年成本 100', 10 / 50 === 0.2 && 50 * 2 === 100);
  inL('10 ÷ 50 = 0.2%', 'B. 0.2%', '一年的成本变成 100 个百分点');
  // 规定日期
  inL('2020 年发布、当年 10 月 1 日起施行', '截至 2026 年 11 月', '按 2026 年 11 月查到的现行条文');
}

// ---------- 八、图方案与课文一致 ----------
inF('15.6%', '1.21', '−0.32', '946', '805', '684', '538', '+0.08', '111.5%', '7.20', '7.01', '1.49', '0.70', '1.00');

// ---------- 九、结构 ----------
ok('小题 3 道', (body.match(/【小题 \d】/g) || []).length === 3);
ok('图 3 张', new Set(body.match(/【图 \d】/g) || []).size === 3);
ok('正文 ## 节 8 个', (body.match(/^## /gm) || []).length === 8);
ok('展开 1 处、中国对照 1 处', (body.match(/【展开】/g) || []).length === 1 && (body.match(/【中国对照】/g) || []).length === 1);
ok('正文无行话与弃用词', !/轧空|北岭银行|盘口|扫货|吃单/.test(body));
ok('正文无课号式回指', !/第 ?\d+ ?阶段第|本阶段第|S\d\d-\d\d/.test(main));
ok('正文不出现真实行情数据名', !/S&P|标普|MSCI|CRSP|Bloomberg|彭博|晨星|Morningstar|Shiller|French 数据/i.test(main));
ok('正文不讲 alpha、回归分解、t 统计量门槛', !/alpha|阿尔法|回归分解|t 统计|t 值|3\.0/.test(main));
ok('正文人名不带英文', !/（[A-Z][a-z]+(?: [A-Z][A-Za-z.]*)+）/.test(main));
// v1.1 改写（2026-12-01）
ok('标题用「」，不用直引号', /^# .*「投资天才」/.test(lesson) && !/^# .*"/m.test(lesson));
{
  const pts = (body.split('### 本课要点')[1] || '').split('### 参考来源')[0].split('\n').filter(l => /^- /.test(l));
  ok('要点 3–5 条', pts.length >= 3 && pts.length <= 5, pts.length);
  ok('要点不抄数字', pts.every(l => !/\d/.test(l)));
}
ok('结尾不是「先问……」式清单', !/先问试了多少次|按顺序问/.test(main));
ok('SEC 段与中国对照同在最后一节', (() => { const s = main.split(/^## /m); const last = s[s.length - 1]; return last.includes('SEC 对投资顾问广告的规则') && last.includes('【中国对照】'); })());

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
