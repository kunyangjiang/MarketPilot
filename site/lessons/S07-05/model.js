/* 弗兰克与韦斯特霍夫的交易者模型（DCA-HPM）
 * 依据：Reiner Franke 与 Frank Westerhoff，BERG Working Paper No. 78（2011），第 3.1 节式 (6)–(8)、3.2 节、3.3 节；参数取表 1 的 DCA-HPM 一行。
 * 本课（S07-05）与「泡沫实验室」共用这一个文件：方程、随机数和统计量的定义都不得改动，改了就与课文的数字对不上。
 *
 * 每天：抽两个标准正态随机数 → 基本面型订单 φ(p*−p)+σf·εf、趋势型订单 χ(p−p前一天)+σc·εc
 *       → 做市商 p新 = p + μ(nf·df + nc·dc)，回报 r = 100(p新−p)（%）
 *       → 吸引力 a = αo + αn(nf−nc) + αp(p−p*)²，第二天 nf = 1/(1+exp(−βa))。
 *       P.fixedNc 不为 null 时跳过换组，趋势型比例始终等于 fixedNc（「比例固定」）。
 * 随机数：mulberry32（种子为无符号 32 位整数），Box–Muller 每天用两个均匀数，cos 给基本面型、sin 给趋势型。
 * 一次运行：初值 p = p前一天 = 0、nf = 0.5，共 11,000 天，丢掉前 1,000 天，返回后 10,000 天的回报 r 与当天的趋势型比例 nc。
 * 统计量：总体矩，不做自由度修正。超额峰度 = m4/m2² − 3；自相关 = Σ(x_i−x̄)(x_{i−L}−x̄) / Σ(x_i−x̄)²；
 *       超出 k 个标准差 = |r−r̄| > k·sd 的天数。地图的一格 = 种子 1 到 5 的平均；分类是本课的教学约定（classify）。
 * 用法：浏览器里 <script src="model.js"> 后用 window.FWModel；Node 里 require('./model.js')。不依赖其他文件。 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.FWModel = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* 原文参数：μ 做市商调价系数、β 选择强度、φ χ 反应强度、αo 偏好、αn 从众、αp 偏离回归、σf σc 噪声、p* 基本价值（对数） */
  const BASE = Object.freeze({ mu: 0.01, beta: 1, phi: 0.12, chi: 1.50, ao: -0.327, an: 1.79, ap: 18.43, sf: 0.758, sc: 2.087, pstar: 0 });
  /* 泡沫实验室的可调范围（μ、β、σf 固定） */
  const RANGE = Object.freeze({ phi: [0, 0.5], chi: [0, 3], sc: [0.758, 3], ao: [-1, 1], an: [0, 3], ap: [0, 30], fixedNc: [0, 1], seed: [1, 100] });
  const LAGS = Object.freeze([1, 5, 10, 25, 50]);
  /* 本课参数地图：横轴从众 αn，纵轴趋势型噪声 σc；另有「比例固定」一行 */
  const MAP = Object.freeze({ AN: [0, 0.5, 1.0, 1.5, 1.79, 2.0, 2.5], SC: [0.758, 1.2, 1.6, 2.087, 2.6], FIXED: [0, 0.25, 0.5, 0.75, 1], SEEDS: [1, 2, 3, 4, 5] });

  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  /* 参数：在原文参数上改几项，例如 params({ an: 0, ap: 0 })、params({ fixedNc: 0.5 }) */
  const params = over => Object.assign({}, BASE, over || {});

  /* opt：T 保留的天数（默认 10,000）、burn 丢掉的天数（默认 1,000）、seed 随机种子（默认 1） */
  function simulate(P, opt = {}) {
    const T = opt.T || 10000, burn = opt.burn == null ? 1000 : opt.burn, seed = opt.seed == null ? 1 : opt.seed;
    const U = mulberry32(seed);
    let p = 0, pPrev = 0, nf = P.fixedNc == null ? 0.5 : 1 - P.fixedNc;
    const r = new Float64Array(T), nc = new Float64Array(T);
    for (let t = 0; t < burn + T; t++) {
      const u1 = 1 - U(), u2 = U(), R = Math.sqrt(-2 * Math.log(u1));
      const ef = R * Math.cos(2 * Math.PI * u2), ec = R * Math.sin(2 * Math.PI * u2);
      const df = P.phi * (P.pstar - p) + P.sf * ef;          // 基本面型的平均订单
      const dc = P.chi * (p - pPrev) + P.sc * ec;            // 趋势型的平均订单
      const pNew = p + P.mu * (nf * df + (1 - nf) * dc);     // 做市商定价
      if (t >= burn) { r[t - burn] = 100 * (pNew - p); nc[t - burn] = 1 - nf; }
      if (P.fixedNc == null) {                                // 收盘后按吸引力重新分组
        const a = P.ao + P.an * (2 * nf - 1) + P.ap * (p - P.pstar) ** 2;
        nf = 1 / (1 + Math.exp(-P.beta * a));
      }
      pPrev = p; p = pNew;
    }
    return { r, nc };
  }

  const mean = x => { let s = 0; for (const v of x) s += v; return s / x.length; };
  const sd = x => { const m = mean(x); let s = 0; for (const v of x) s += (v - m) ** 2; return Math.sqrt(s / x.length); };
  function exKurt(x) { const m = mean(x); let m2 = 0, m4 = 0; for (const v of x) { const d = (v - m) ** 2; m2 += d; m4 += d * d; } m2 /= x.length; m4 /= x.length; return m4 / (m2 * m2) - 3; }
  function acf(x, L) { const m = mean(x); let num = 0, den = 0; for (let i = 0; i < x.length; i++) { const d = x[i] - m; den += d * d; if (i >= L) num += d * (x[i - L] - m); } return num / den; }
  const absOf = x => Float64Array.from(x, Math.abs);
  function tail(x, k) { const m = mean(x), s = sd(x); let c = 0; for (const v of x) if (Math.abs(v - m) > k * s) c++; return c; }

  /* 一次运行的统计：k 超额峰度、r1 回报本身滞后 1 天的自相关、a[L] 绝对回报滞后 L 天的自相关、t3 / t4 超出 3 / 4 个标准差的天数 */
  function summary(r) {
    const v = absOf(r), a = {};
    for (const L of [1, 2, 5, 10, 25, 50, 99, 100, 101]) a[L] = acf(v, L);
    return { k: exKurt(r), r1: acf(r, 1), a, t3: tail(r, 3), t4: tail(r, 4) };
  }
  /* 地图的一格：几个种子各跑一次，超额峰度与各滞后的自相关分别求平均 */
  function cell(P, seeds = MAP.SEEDS) {
    let k = 0; const a = {};
    for (const L of LAGS) a[L] = 0;
    for (const s of seeds) { const o = simulate(P, { seed: s }); k += exKurt(o.r); const v = absOf(o.r); for (const L of LAGS) a[L] += acf(v, L); }
    for (const L of LAGS) a[L] /= seeds.length;
    return { k: k / seeds.length, a, a10: a[10], amin: Math.min(...LAGS.map(L => a[L])), amax: Math.max(...LAGS.map(L => Math.abs(a[L]))) };
  }
  /* 本课的分类（教学约定，不是论文标准）：有 = 超额峰度 ≥ 0.5 且五个滞后的自相关都 > 0.05；无 = |超额峰度| < 0.2 且五个自相关的绝对值都 < 0.03；其余为微弱。
     参数可以是 cell() 的结果，也可以是 summary() 的结果（一次运行） */
  function classify(c) {
    const vals = LAGS.map(L => c.a[L]);
    const amin = Math.min(...vals), amax = Math.max(...vals.map(Math.abs));
    return (c.k >= 0.5 && amin > 0.05) ? '有' : (Math.abs(c.k) < 0.2 && amax < 0.03) ? '无' : '微弱';
  }
  /* 整张地图：grid[行 = σc][列 = αn]，fixed[比例固定的五格] */
  function map() {
    return {
      grid: MAP.SC.map(sc => MAP.AN.map(an => cell(params({ an, sc })))),
      fixed: MAP.FIXED.map(x => cell(params({ fixedNc: x })))
    };
  }

  return { BASE, RANGE, LAGS, MAP, mulberry32, params, simulate, summary, cell, classify, map, stats: { mean, sd, exKurt, acf, absOf, tail } };
});
