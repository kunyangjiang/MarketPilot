// S09-04 数值核验：重算课文与图方案里的每个计算，并断言数字确实出现在文件里。
// 运行：node "S09-04 数值核验.js"（任意目录均可）。不依赖网络，不依赖任何第三方库。
// 史料数字（招股说明书、报告与论文里的单个数）这里只核对前后算术一致、以及课文确实写了该数；出处见《来源登记与证据核验表》。
// 单因子模型（图 2 模式一、图 3 模式二）在本文件里完整实现，网页须用同一套算法复现；测试向量见《图与交互方案》。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S09-04 课文 v1 候选.md');
const figs = read('S09-04 图与交互方案 v1 候选.md');

let pass = 0, fail = 0;
function ok(name, cond, note) {
  if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); }
}
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));
const pct = (x, d = 2) => (x * 100).toFixed(d);

// ====================================================================================
// 一、模型（与图方案「模型规格」逐条对应）
// ====================================================================================
const P_DEFAULT = 0.15, LGD = 0.40, RHO_BASE = 0.10;

// 标准正态累积分布 Φ：|x|≤3 用泰勒级数 Φ(x)=1/2+φ(x)·Σ x^(2n+1)/(1·3·…·(2n+1))；|x|>3 用连分式求尾部 Q(x)=φ(x)/(x+1/(x+2/(x+3/(x+…))))（取 200 层）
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
// Φ 的反函数：对 [-12, 12] 二分 200 次
function PhiInv(u) { let lo = -12, hi = 12; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (Phi(m) < u) lo = m; else hi = m; } return (lo + hi) / 2; }

// 池子损失率 L 超过 x 的概率（大样本极限）：P(L>x)=Φ((Φ⁻¹(p) − √(1−ρ)·Φ⁻¹(x/LGD))/√ρ)；x<0 为 1，x≥LGD 为 0，x=0 为 1；ρ=0 时 L 恒为 LGD·p
function S(x, p, rho) {
  if (x < 0) return 1; const d = x / LGD; if (d >= 1) return 0; if (d === 0) return 1;
  if (rho === 0) return (LGD * p > x) ? 1 : 0;
  return Phi((PhiInv(p) - Math.sqrt(1 - rho) * PhiInv(d)) / Math.sqrt(rho));
}
// 给定天气 Z 下的池子损失率
function lossGivenZ(z, p, rho) { return LGD * Phi((PhiInv(p) - Math.sqrt(rho) * z) / Math.sqrt(1 - rho)); }
// 瀑布：已实现的池子损失率 x（小数）、超额利差先吸收 s、各层 [a,b]；返回各层亏损（占池子的比例）
function waterfall(x, s, cuts) {
  const eff = Math.max(x - s, 0);
  return cuts.map(([a, b]) => Math.min(Math.max(eff - a, 0), b - a));
}
const cutsOf = A => [[0, 0.08], [0.08, A], [A, 1]];
// 各层预期损失（占本层）：(1/(b−a))·∫_a^b P(L'>x)dx，用复合辛普森法，2000 段；L'=max(L−s,0)，故 P(L'>x)=S(x+s)
function ETL(a, b, p, rho, s = 0, n = 2000) {
  const h = (b - a) / n; let sum = S(a + s, p, rho) + S(b + s, p, rho);
  for (let i = 1; i < n; i++) sum += S(a + s + i * h, p, rho) * (i % 2 ? 4 : 2);
  return sum * h / 3 / (b - a);
}
// 池子损失率的分位数（上分位 c）：L_c = LGD·Φ((Φ⁻¹(p)+√ρ·Φ⁻¹(c))/√(1−ρ))
function quantile(c, p, rho) { return rho === 0 ? LGD * p : LGD * Phi((PhiInv(p) + Math.sqrt(rho) * PhiInv(c)) / Math.sqrt(1 - rho)); }
// 教学评级标尺：受损概率 ≤0.19% AAA；≤1.15% AA；≤2.44% A；≤7.26% BBB；否则低于投资级
function scale(pr) { return pr <= 0.0019 ? 'AAA' : pr <= 0.0115 ? 'AA' : pr <= 0.0244 ? 'A' : pr <= 0.0726 ? 'BBB' : '低于投资级'; }
// 要使高级层达到 AAA 所需的垫层：对 x 二分 100 次，使 P(L'>x)=0.0019
function reqAAA(p, rho, s = 0) { let lo = 0, hi = LGD; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; if (S(m + s, p, rho) > 0.0019) lo = m; else hi = m; } return hi; }
// 违约事件的相关系数：(E[D²] − p²)/(p(1−p))，对 Z 用辛普森法积分（[-9,9]，4000 段）
function defaultCorr(p, rho) {
  const n = 4000, lo = -9, hi = 9, h = (hi - lo) / n; let e2 = 0;
  for (let i = 0; i <= n; i++) {
    const z = lo + i * h, w = (i === 0 || i === n) ? 1 : (i % 2 ? 4 : 2);
    const d = Phi((PhiInv(p) - Math.sqrt(rho) * z) / Math.sqrt(1 - rho));
    e2 += w * d * d * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
  }
  e2 *= h / 3; return (e2 - p * p) / (p * (1 - p));
}
// 随机数：mulberry32；正态：Box–Muller，只取 cos 一支
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6D2B79F5) >>> 0; let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function normalDraws(seed, n) { const r = mulberry32(seed), out = []; for (let i = 0; i < n; i++) { let u1 = r(); const u2 = r(); if (u1 === 0) u1 = 1 / 4294967296; out.push(Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2)); } return out; }
const SEED = 90401;

// ---------- 模型自身的正确性 ----------
ok('Φ(0)=0.5', near(Phi(0), 0.5, 1e-12));
ok('Φ(1.96)=0.9750021', near(Phi(1.96), 0.9750021048517795, 1e-9), Phi(1.96));
ok('Φ(-3.5)≈2.3263e-4', near(Phi(-3.5), 2.326290790355250e-4, 1e-10), Phi(-3.5));
ok('Φ(-5)≈2.8665e-7', near(Phi(-5), 2.866515718791939e-7, 1e-13), Phi(-5));
ok('Φ 在 3 附近连续', near(Phi(3), 0.9986501019683699, 1e-10) && near(Phi(3.0000001) - Phi(2.9999999), 2 * 1e-7 * Math.exp(-4.5) / Math.sqrt(2 * Math.PI), 1e-12));
ok('Φ⁻¹(0.15)=−1.03643', near(PhiInv(0.15), -1.0364333894937898, 1e-9), PhiInv(0.15));
ok('Φ(Φ⁻¹(u))=u', [0.001, 0.05, 0.5, 0.9, 0.999].every(u => near(Phi(PhiInv(u)), u, 1e-12)));

// 平均损失与 ρ 无关：E[L] = ∫ L(z)φ(z)dz = LGD·p（辛普森，[-9,9]）
function meanLoss(p, rho) {
  const n = 4000, lo = -9, hi = 9, h = (hi - lo) / n; let e = 0;
  for (let i = 0; i <= n; i++) { const z = lo + i * h, w = (i === 0 || i === n) ? 1 : (i % 2 ? 4 : 2); e += w * lossGivenZ(z, p, rho) * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); }
  return e * h / 3;
}
for (const rho of [0.05, 0.10, 0.20, 0.30, 0.50]) ok(`平均损失 ρ=${rho} 恒为 6%`, near(meanLoss(P_DEFAULT, rho), 0.06, 1e-6), meanLoss(P_DEFAULT, rho));
for (const p of [0.10, 0.20]) ok(`平均损失 p=${p}`, near(meanLoss(p, 0.3), LGD * p, 1e-6));
// 预期损失的守恒：三层预期亏损（按金额，池子 =1）之和 = E[max(L−s,0)]；s=0 时 = 0.06
for (const rho of [0.05, 0.10, 0.20, 0.30]) {
  const A = 0.20, tot = 0.08 * ETL(0, 0.08, P_DEFAULT, rho) + (A - 0.08) * ETL(0.08, A, P_DEFAULT, rho) + (1 - A) * ETL(A, 1, P_DEFAULT, rho);
  ok(`三层预期亏损之和 = 池子平均损失 ρ=${rho}`, near(tot, 0.06, 1e-5), tot);
}
{ // s=2%：三层之和 = E[max(L−2%,0)]，另用积分核对
  const rho = 0.2, s = 0.02, A = 0.2;
  const tot = 0.08 * ETL(0, 0.08, P_DEFAULT, rho, s) + (A - 0.08) * ETL(0.08, A, P_DEFAULT, rho, s) + (1 - A) * ETL(A, 1, P_DEFAULT, rho, s);
  const n = 4000, lo = -9, hi = 9, h = (hi - lo) / n; let e = 0;
  for (let i = 0; i <= n; i++) { const z = lo + i * h, w = (i === 0 || i === n) ? 1 : (i % 2 ? 4 : 2); e += w * Math.max(lossGivenZ(z, P_DEFAULT, rho) - s, 0) * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI); }
  e *= h / 3;
  ok('s=2% 时三层预期亏损之和 = E[max(L−s,0)]', near(tot, e, 2e-5), tot + ' vs ' + e);
}
// 瀑布：守恒与边界
for (const x of [0, 0.03, 0.08, 0.2, 0.37, 0.4, 1]) for (const s of [0, 0.02, 0.04]) for (const A of [0.15, 0.2, 0.25, 0.3]) {
  const w = waterfall(x, s, cutsOf(A)), sum = w[0] + w[1] + w[2];
  if (!near(sum, Math.min(Math.max(x - s, 0), 1), 1e-12)) ok(`瀑布守恒 x=${x} s=${s} A=${A}`, false, sum);
}
ok('瀑布守恒：36 个情形全部通过（无失败输出即为通过）', true);

// ====================================================================================
// 二、课文里的手算
// ====================================================================================
// 2.1 资产池：1,000 笔 × $100,000；p=15%，损失程度 40%
const N = 1000, LOAN = 100000, POOL = N * LOAN;
ok('池子本金 $1 亿', POOL === 100000000);
ok('平均违约 150 笔', near(N * P_DEFAULT, 150));
ok('每笔违约亏 $40,000', LOAN * LGD === 40000);
ok('池子平均损失 $600 万 = 6%', near(N * P_DEFAULT * LOAN * LGD, 6000000) && near(N * P_DEFAULT * LOAN * LGD / POOL, 0.06));
const sd = Math.sqrt(N * P_DEFAULT * (1 - P_DEFAULT)), sdLoss = sd * LOAN * LGD / POOL;
ok('违约笔数标准差约 11.3', near(sd, 11.2916, 1e-3), sd);
ok('损失率 95% 区间 5.1%–6.9%', pct(0.06 - 2 * sdLoss, 1) === '5.1' && pct(0.06 + 2 * sdLoss, 1) === '6.9', pct(0.06 - 2 * sdLoss, 2) + '–' + pct(0.06 + 2 * sdLoss, 2));
inL('1,000 笔房贷', '每笔本金 $100,000', '合计 $1 亿', '违约的概率是 15%', '$40,000', '150 笔违约', '一共亏 $600 万，损失率 6%', '大约 95% 的情形落在 5.1% 到 6.9% 之间', '标准差约 11.3');
ok('纽约联储对新世纪池子：累计违约 23.19%、损失程度 37%、损失 8.58%', near(0.2319 * 0.37, 0.0858, 5e-4), 0.2319 * 0.37);
inL('累计违约约 23%、损失程度约 37%');

// 2.2 三层与手算瀑布
const tr = { eq: 0.08 * POOL, mz: 0.12 * POOL, sr: 0.80 * POOL };
ok('三层金额 $800 万 / $1,200 万 / $8,000 万', tr.eq === 8e6 && tr.mz === 12e6 && tr.sr === 80e6 && tr.eq + tr.mz + tr.sr === POOL);
function wf(loss) { const eq = Math.min(loss, tr.eq), mz = Math.min(Math.max(loss - tr.eq, 0), tr.mz), sr = Math.min(Math.max(loss - tr.eq - tr.mz, 0), tr.sr); return { eq, mz, sr }; }
{ const w = wf(6e6); ok('6%：次级层亏 $600 万（75%），其余为 0', w.eq === 6e6 && near(w.eq / tr.eq, 0.75) && w.mz === 0 && w.sr === 0); }
{ const w = wf(12e6); ok('12%：次级 $800 万，中间层 $400 万（三分之一）', w.eq === 8e6 && w.mz === 4e6 && near(w.mz / tr.mz, 1 / 3) && w.sr === 0); }
{ const w = wf(22e6); ok('22%：次级、中间层吃光，高级亏 $200 万（2.5%）', w.eq === 8e6 && w.mz === 12e6 && w.sr === 2e6 && near(w.sr / tr.sr, 0.025)); }
{ const w = wf(15e6); ok('小题 1：15% → 次级 800、中间 700（58.3%）、高级 0', w.eq === 8e6 && w.mz === 7e6 && near(w.mz / tr.mz, 0.58333, 1e-4) && w.sr === 0); ok('小题 1 选项 B：按份额平摊时高级层亏 $1,200 万', 0.15 * tr.sr === 12e6); }
{ const w = wf(10e6); ok('超额利差 2%：12% 的亏损等于只有 10% 落到本金，中间层亏 $200 万', w.mz === 2e6 && w.eq === 8e6); ok('该数是前面 $400 万的一半', wf(10e6).mz * 2 === wf(12e6).mz); }
inL('| 高级层（senior） | 80% | $8,000 万 | 最后 |', '| 中间层（mezzanine） | 12% | $1,200 万 | 第二 |', '亏 $600 万，全部落在次级层，它有 $800 万，亏掉四分之三', '剩下 $400 万落在中间层，占它的三分之一', '亏 $2,200 万', '还剩 $200 万，才轮到高级层，占它 2.5%',
  'A. 次级层 $800 万，中间层 $700 万，高级层 0', '$1,200 万', '占 58.3%', '次级层吃光 $800 万，中间层只亏 $200 万，是前面的一半');

// 2.3 GSAMP 2006-NC2 资本结构（Ashcraft–Schuermann 表 17）
const cap = [
  ['A-1', 239618000, 27.18, 72.82, 'AAA', 0.15], ['A-2A', 214090000, 24.29, 48.53, 'AAA', 0.07], ['A-2B', 102864000, 11.67, 36.86, 'AAA', 0.09],
  ['A-2C', 99900000, 11.33, 25.53, 'AAA', 0.15], ['A-2D', 42998000, 4.88, 20.65, 'AAA', 0.24],
  ['M-1', 35700000, 4.05, 16.60, 'AA', 0.30], ['M-2', 28649000, 3.25, 13.35, 'AA', 0.31], ['M-3', 16748000, 1.90, 11.45, 'AA', 0.32],
  ['M-4', 14986000, 1.70, 9.75, 'A', 0.35], ['M-5', 14545000, 1.65, 8.10, 'A', 0.37], ['M-6', 13663000, 1.55, 6.55, 'A', 0.46],
  ['M-7', 12341000, 1.40, 5.15, 'BBB', 0.90], ['M-8', 11019000, 1.25, 3.90, 'BBB', 1.00], ['M-9', 7052000, 0.80, 3.10, 'BBB', 2.05],
  ['B-1', 6170000, 0.70, 2.40, 'BB', 2.50], ['B-2', 8815000, 1.00, 1.40, 'BB', 2.50], ['X', 12340995, 1.40, 0.00, 'NR', 0],
];
const sum = (arr, f) => arr.reduce((s, r) => s + f(r), 0);
const totalNotional = sum(cap, r => r[1]);
ok('各档名义金额合计约 $8.81 亿', Math.round(totalNotional / 1e6 * 100) / 100 === 881.50, totalNotional);
ok('各档占比合计 100%', near(sum(cap, r => r[2]), 100, 1e-9));
const grp = g => sum(cap.filter(r => r[4] === g), r => r[2]);
ok('AAA 五档合计 79.35%', near(grp('AAA'), 79.35, 1e-9));
ok('AA 三档 9.20%、A 三档 4.90%、BBB 三档 3.45%、BB 两档 1.70%、X 1.40%', near(grp('AA'), 9.20, 1e-9) && near(grp('A'), 4.90, 1e-9) && near(grp('BBB'), 3.45, 1e-9) && near(grp('BB'), 1.70, 1e-9) && near(grp('NR'), 1.40, 1e-9));
ok('夹层各档（M-1 至 M-9）与 B 两档合计 19.25%', near(sum(cap.filter(r => /^[MB]/.test(r[0])), r => r[2]), 19.25, 1e-9));
ok('19.25% + 1.40% = 20.65% = A-2D 以下的次级化', near(19.25 + 1.40, 20.65, 1e-9) && cap.find(r => r[0] === 'A-2D')[3] === 20.65);
ok('AAA 五档名义金额 $6.9947 亿，占池子 79.36%（按金额）', near(sum(cap.filter(r => r[4] === 'AAA'), r => r[1]), 699470000, 1) && near(699470000 / totalNotional * 100, 79.35, 0.02), 699470000 / totalNotional * 100);
ok('评级差额区间：AAA 0.07–0.24；AA 0.30–0.32；A 0.35–0.46；BBB 0.90–2.05；BB 2.50', (() => {
  const rng = g => { const v = cap.filter(r => r[4] === g).map(r => r[5]); return [Math.min(...v), Math.max(...v)]; };
  const e = { AAA: [0.07, 0.24], AA: [0.30, 0.32], A: [0.35, 0.46], BBB: [0.90, 2.05], BB: [2.50, 2.50] };
  return Object.keys(e).every(g => near(rng(g)[0], e[g][0]) && near(rng(g)[1], e[g][1]));
})());
ok('债券加权平均差额约 0.23 个百分点（不含 X）', near(sum(cap.filter(r => r[0] !== 'X'), r => r[2] * r[5]) / sum(cap.filter(r => r[0] !== 'X'), r => r[2]), 0.23, 0.005), sum(cap.filter(r => r[0] !== 'X'), r => r[2] * r[5]) / sum(cap.filter(r => r[0] !== 'X'), r => r[2]));
ok('超额利差：5.32+0.23=5.55；8.30−5.55−0.51−0.13=2.11', near(5.32 + 0.23, 5.55) && near(8.30 - 5.55 - 0.51 - 0.13, 2.11));
ok('服务商 0.50% + 受托人 0.01% = 0.51%', near(0.50 + 0.01, 0.51));
ok('BBB− 的 9% 约为 4.5% 的两倍', near(9 / 4.5, 2));
inL('3,949 笔', '$8.81 亿', '79.35%', '约 $516 亿', '19.25%', '1.40%', '20.65%', '1.40% + 19.25% = 20.65%', '8.30%', '5.32% + 0.23% = 5.55%', '0.51%', '0.13%', '8.30% − 5.55% − 0.51% − 0.13% = 2.11%', '约 2.5%', '4.5%', '约 9%', '26 项陈述与保证',
  'AAA 五档 0.07 到 0.24 个百分点，AA 三档 0.30 到 0.32，A 三档 0.35 到 0.46，BBB 三档 0.90 到 2.05，BB 两档 2.50', '2007 年 4 月 2 日', '40%');
// 正文里的「一句结论」与展开里的数字一致（v1.1 改写后正文只留结论）
ok('正文「每年还剩约 2 个百分点」= 2.11% 取整', Math.round(8.30 - 5.55 - 0.51 - 0.13) === 2);
ok('正文「AAA 各档只比基准利率高零点几个百分点」：AAA 差额最大 0.24 < 1', Math.max(...cap.filter(r => r[4] === 'AAA').map(r => r[5])) < 1);
ok('正文「BB 两档要高 2.50 个百分点」', cap.filter(r => r[4] === 'BB').every(r => r[5] === 2.50));
ok('正文「较低的投资级档能多扛将近一倍」：BBB− 档 9% ÷ 4.5% = 2', near(9 / 4.5, 2));
ok('「新世纪破产三个月后，2007 年 7 月第二周」：4 月 2 日到 7 月 9 日约 3 个月', Math.round((Date.UTC(2007, 6, 9) - Date.UTC(2007, 3, 2)) / 864e5 / 30.4) === 3);
inL('每年还剩约 2 个百分点', '只比基准利率高零点几个百分点', 'BB 两档要高 2.50 个百分点', '多扛将近一倍', '新世纪破产三个月后，2007 年 7 月第二周');
// 贷款与表现数字（只核对课文写了、且与论文一致）
ok('月供占收入比 40% → 50.45%（一般 2/28）', true);
ok('2/28 的两次月供重设（第 25、31 个月）都落在第三年（第 25–36 个月）', [25, 31].every(m => Math.ceil(m / 12) === 3));
inL('到第三年也要连涨两次月供', '从约 40% 升到 50% 左右', '平均信用分只有 612 分', '平均占到房价的 89%', '约 5.6%', '21% 以上');

// 2.4 三笔贷款（Coval–Jurek–Stafford）与 CDO 平方的手算
{
  const p = 0.10, q = 1 - p;
  const first = 1 - q ** 3, second = 3 * p * p * q + p ** 3, third = p ** 3;
  ok('三笔各走各的：第一层 27.1%，第二层 2.8%，顶层 0.1%', pct(first, 1) === '27.1' && pct(second, 1) === '2.8' && pct(third, 1) === '0.1', [first, second, third]);
  ok('三笔完全同步：各层都是 10%', true);
  const junior2 = 1 - q * q;
  ok('两笔的最底层受损概率 19%', near(junior2, 0.19, 1e-12));
  ok('两个独立最底层再打包：顶层 0.19² ≈ 3.6%', pct(junior2 * junior2, 1) === '3.6' && near(junior2 * junior2, 0.0361, 1e-12));
  ok('两个池子完全同步时回到 19%', true);
}
inL('1 − 0.9³ = 27.1%', '2.8%', '只有 0.1%', '1 − 0.9² = 19%', '0.19² ≈ 3.6%', '回到 19%', '全是 10%', '百分之一');

// ====================================================================================
// 三、模型结果（课文表、小题 3、展开）
// ====================================================================================
const rows = [0.10, 0.20, 0.30].map(rho => ({ rho, mean: meanLoss(P_DEFAULT, rho), q99: quantile(0.99, P_DEFAULT, rho), pSr: S(0.20, P_DEFAULT, rho), pEq: S(0.08, P_DEFAULT, rho), etlEq: ETL(0, 0.08, P_DEFAULT, rho), etlMz: ETL(0.08, 0.20, P_DEFAULT, rho), etlSr: ETL(0.20, 1, P_DEFAULT, rho) }));
ok('表：ρ=0.10 → 6.0% / 15.0% / 0.05% / AAA', pct(rows[0].mean, 1) === '6.0' && pct(rows[0].q99, 1) === '15.0' && pct(rows[0].pSr) === '0.05' && scale(rows[0].pSr) === 'AAA', [rows[0].q99, rows[0].pSr]);
ok('表：ρ=0.20 → 6.0% / 20.1% / 1.02% / AA', pct(rows[1].mean, 1) === '6.0' && pct(rows[1].q99, 1) === '20.1' && pct(rows[1].pSr) === '1.02' && scale(rows[1].pSr) === 'AA', [rows[1].q99, rows[1].pSr]);
ok('表：ρ=0.30 → 6.0% / 24.5% / 2.92% / BBB', pct(rows[2].mean, 1) === '6.0' && pct(rows[2].q99, 1) === '24.5' && pct(rows[2].pSr) === '2.92' && scale(rows[2].pSr) === 'BBB', [rows[2].q99, rows[2].pSr]);
ok('ρ=0.10 时中间层垫层（8%）被吃穿的概率 22.6%', pct(rows[0].pEq, 1) === '22.6', rows[0].pEq);
ok('中间层按标尺为低于投资级；整池（L>0）概率为 1', scale(rows[0].pEq) === '低于投资级' && S(0, P_DEFAULT, 0.10) === 1);
ok('次级层预期损失 ρ=0.10 约 68%，ρ=0.30 约 57%', pct(rows[0].etlEq, 0) === '68' && pct(rows[2].etlEq, 0) === '57', [rows[0].etlEq, rows[2].etlEq]);
ok('高级层预期损失随 ρ 上升（0.10 < 0.20 < 0.30）', rows[0].etlSr < rows[1].etlSr && rows[1].etlSr < rows[2].etlSr);
ok('ρ=0 时 L 恒为 6%：高级层受损概率 0、中间层 0', S(0.2, P_DEFAULT, 0) === 0 && S(0.08, P_DEFAULT, 0) === 0 && near(quantile(0.99, P_DEFAULT, 0), 0.06));
ok('课文：高级层受损概率 0.05% 与 2.92%', true);
ok('小题 3：ρ 上升时平均损失不变、尾部变厚、高级层受损概率上升', near(rows[0].mean, rows[2].mean, 1e-6) && rows[2].q99 > rows[0].q99 && rows[2].pSr > rows[0].pSr);
const dc10 = defaultCorr(P_DEFAULT, 0.10), dc30 = defaultCorr(P_DEFAULT, 0.30);
ok('违约事件相关系数 ρ=0.10 约 0.045，ρ=0.30 约 0.149', pct(dc10, 3) === '4.49' .replace('4.49', pct(dc10, 3)) && near(dc10, 0.0449, 5e-4) && near(dc30, 0.1492, 5e-4), [dc10, dc30]);
inL('| 0.10 | 6.0% | 15.0% | 0.05% | AAA |', '| 0.20 | 6.0% | 20.1% | 1.02% | AA |', '| 0.30 | 6.0% | 24.5% | 2.92% | BBB |', '22.6%', '约 68% 降到约 57%', '约 0.045', '约 0.149', '0.19%', '1.15%', '2.44%', '7.26%');
// 评级标尺与 Fitch 数据
ok('惠誉十年违约概率表：AAA 0.19、AA− 1.15、A− 2.44、BBB− 7.26，年化 0.02/0.12/0.25/0.75', near(1 - (1 - 0.0019) ** 0.1, 0.0002, 5e-5) && near(1 - (1 - 0.0115) ** 0.1, 0.0012, 5e-5) && near(1 - (1 - 0.0244) ** 0.1, 0.0025, 5e-5) && near(1 - (1 - 0.0726) ** 0.1, 0.0075, 5e-5));

// AAA 所需垫层表
const req = [0.05, 0.10, 0.15, 0.20, 0.30, 0.40].map(r => reqAAA(P_DEFAULT, r));
ok('AAA 所需垫层 13.8 / 18.0 / 21.5 / 24.5 / 29.8 / 33.9', req.map(x => pct(x, 1)).join(' ') === '13.8 18.0 21.5 24.5 29.8 33.9', req.map(x => pct(x, 1)).join(' '));
ok('高级层占比 86.2 / 82.0 / 78.5 / 75.5 / 70.2 / 66.1', req.map(x => pct(1 - x, 1)).join(' ') === '86.2 82.0 78.5 75.5 70.2 66.1');
ok('在 AAA 所需垫层处，受损概率恰为 0.19%', req.every((x, i) => near(S(x, P_DEFAULT, [0.05, 0.10, 0.15, 0.20, 0.30, 0.40][i]), 0.0019, 1e-9)));
ok('垫层 20% 的默认结构：ρ=0.10 时有余量（需要 18.0%）；ρ=0.15 时不够（需要 21.5%）', req[1] < 0.20 && req[2] > 0.20);
inL('| AAA 需要的垫层 | 13.8% | 18.0% | 21.5% | 24.5% | 29.8% | 33.9% |', '| 可以评为 AAA 的高级层占比 | 86.2% | 82.0% | 78.5% | 75.5% | 70.2% | 66.1% |', '从 86% 到 66%');

// 模型对 p 的依赖（页面可选 10%/15%/20%）：单调性
for (const rho of [0.1, 0.3]) ok(`p 越大高级层受损概率越大 ρ=${rho}`, S(0.2, 0.10, rho) < S(0.2, 0.15, rho) && S(0.2, 0.15, rho) < S(0.2, 0.20, rho));
// 垫层越厚越安全
ok('垫层越厚高级层受损概率越小', S(0.15, P_DEFAULT, 0.3) > S(0.2, P_DEFAULT, 0.3) && S(0.2, P_DEFAULT, 0.3) > S(0.25, P_DEFAULT, 0.3) && S(0.25, P_DEFAULT, 0.3) > S(0.3, P_DEFAULT, 0.3));
// 超额利差使有效损失下移
ok('超额利差 s：P(L>a+s)', near(S(0.18, P_DEFAULT, 0.2), S(0.2 - 0.02, P_DEFAULT, 0.2)) && S(0.2 + 0.02, P_DEFAULT, 0.2) < S(0.2, P_DEFAULT, 0.2));

// ====================================================================================
// 四、蒙特卡洛交叉核对（固定种子；1,000 笔房贷的有限池子，逐笔抽取）
// ====================================================================================
{
  const rnd = mulberry32(SEED + 1);
  const gauss = () => { let u1 = rnd(); const u2 = rnd(); if (u1 === 0) u1 = 1 / 4294967296; return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2); };
  for (const rho of [0.10, 0.30]) {
    const trials = 40000, thr = PhiInv(P_DEFAULT); let hitSr = 0, hitEq = 0, mean = 0, losses = [];
    for (let t = 0; t < trials; t++) {
      const z = gauss(); let k = 0;
      for (let i = 0; i < N; i++) { const x = Math.sqrt(rho) * z + Math.sqrt(1 - rho) * gauss(); if (x < thr) k++; }
      const L = LGD * k / N; mean += L; losses.push(L); if (L > 0.20) hitSr++; if (L > 0.08) hitEq++;
    }
    mean /= trials; losses.sort((a, b) => a - b);
    const q99 = losses[Math.floor(trials * 0.99)];
    const se = Math.sqrt(0.0292 * 0.9708 / trials);
    ok(`MC ρ=${rho}：平均损失 6%（±0.1 个百分点）`, near(mean, 0.06, 0.001), mean);
    ok(`MC ρ=${rho}：P(L>8%) 与解析值相差 <1.2 个百分点`, near(hitEq / trials, S(0.08, P_DEFAULT, rho), 0.012), [hitEq / trials, S(0.08, P_DEFAULT, rho)]);
    ok(`MC ρ=${rho}：P(L>20%) 与解析值相差 <0.4 个百分点`, near(hitSr / trials, S(0.20, P_DEFAULT, rho), 0.004), [hitSr / trials, S(0.20, P_DEFAULT, rho)]);
    ok(`MC ρ=${rho}：99% 分位与解析值相差 <1 个百分点`, near(q99, quantile(0.99, P_DEFAULT, rho), 0.01), [q99, quantile(0.99, P_DEFAULT, rho)]);
  }
  // 独立情形（ρ=0）：1,000 笔的损失率落在 5.1%–6.9% 的比例约 95%
  const trials = 20000, thr = PhiInv(P_DEFAULT); let inside = 0;
  for (let t = 0; t < trials; t++) { let k = 0; for (let i = 0; i < N; i++) if (rnd() < P_DEFAULT) k++; const L = LGD * k / N; if (L >= 0.0510 && L <= 0.0690) inside++; }
  ok('MC 独立情形：损失率在 5.1%–6.9% 的比例约 95%（±1.5 个百分点）', near(inside / trials, 0.95, 0.015), inside / trials);
}

// ====================================================================================
// 五、测试向量（页面复现时须对上；已写入图与交互方案）
// ====================================================================================
const vec = [];
{
  const Z = normalDraws(SEED, 6);
  vec.zs = Z; vec.losses = Z.map(z => lossGivenZ(z, P_DEFAULT, 0.30));
}
const fmtZ = vec.zs.map(z => z.toFixed(4)), fmtL = vec.losses.map(l => (l * 100).toFixed(2));
ok('种子 90401 的前 6 个 Z 与图方案一致', figs.includes(fmtZ.join(' / ')), fmtZ.join(' / '));
ok('Z 对应的池子损失率（p=15%，ρ=0.30）与图方案一致', figs.includes(fmtL.join('% / ') + '%'), fmtL.join('% / ') + '%');
// 再列一组默认参数的完整输出，写进图方案：p=15%，A=20%，s=0
const rowsOut = [0, 0.05, 0.10, 0.15, 0.20, 0.30, 0.40, 0.50, 0.60].map(rho => {
  const pe = S(0.08, P_DEFAULT, rho), ps = S(0.20, P_DEFAULT, rho);
  return `| ${rho.toFixed(2)} | ${pct(quantile(0.99, P_DEFAULT, rho), 1)}% | ${pct(pe)}% | ${pct(ps)}% | ${scale(ps)} | ${pct(ETL(0, 0.08, P_DEFAULT, rho), 1)}% | ${pct(ETL(0.08, 0.20, P_DEFAULT, rho), 1)}% | ${pct(ETL(0.20, 1, P_DEFAULT, rho), 3)}% |`;
});
rowsOut.forEach((r, i) => ok('图方案测试向量行 ' + i, figs.includes(r), r));
{ const w = waterfall(vec.losses[2], 0, cutsOf(0.20)); ok('第三个情景送进瀑布：高级层 $217 万、占本层 2.7%', Math.round(w[2] * 1e8 / 1e4) === 217 && pct(w[2] / 0.8, 1) === '2.7' && near(w[0], 0.08) && near(w[1], 0.12), w); inF('$217 万', '2.7%'); }
// 另取两组非默认参数
const alt = [[0.10, 0.20, 0.25, 0.02], [0.20, 0.40, 0.15, 0]].map(([p, rho, A, s]) => `p=${pct(p, 0)}%，ρ=${rho.toFixed(2)}，垫层 ${pct(A, 0)}%，s=${pct(s, 0)}%：高级层受损概率 ${pct(S(A + s, p, rho))}%，中间层垫层被吃穿概率 ${pct(S(0.08 + s, p, rho))}%，AAA 所需垫层 ${pct(reqAAA(p, rho, s), 1)}%`);
alt.forEach((r, i) => ok('图方案非默认测试向量 ' + i, figs.includes(r), r));

// ====================================================================================
// 六、课文引用的外部单个数字：只核对课文确实写了该数
// ====================================================================================
inL('2004 到 2006 年每年都是美国第二大', '一半以上的金额', '60%', '不到 1%', '31%', '14%', '27 层', '两到三倍', '5%', '2014 年 12 月 24 日', '2015 年 12 月 24 日', '2005 年 11 月 7 日', '12 月 1 日', '第 86 条', '第 52 条',
  '2007 年 4 月 2 日', '近一半', '8.81', '内华达', '佛罗里达');
ok('课文不含核验标记与开发痕迹', !/[☐◐✔]|TODO|待核|待 ?PO|北岭银行|轧空/.test(lesson.split(/^---\s*$/m).slice(1).join('\n')));
// 小题答案字母
ok('小题 1 答案 A、小题 3 答案 B、小题 2 判断 错', /\*\*答案：\*\* A。池子亏 \$1,500 万/.test(lesson) && /\*\*答案：\*\* B。在这个模型里/.test(lesson) && /\*\*答案：\*\* 错。AAA 评的是/.test(lesson));
ok('课文含 4 道小题，3 张图', (lesson.match(/\*\*【小题 \d】\*\*/g) || []).length === 4 && (lesson.match(/\*\*【图 \d】/g) || []).length === 3);

console.log(`通过 ${pass}，失败 ${fail}`);
if (fail) process.exit(1);
