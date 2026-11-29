/* S07-05 的画图小工具：把模型算出的一万天画成 SVG。课程页配置（生成页面时）和 lesson.js（读者点按钮时）用的是这同一份代码。
 * 一万天画不下一万根竖线：按屏幕上的一列合并若干天，每列画出这几天的最低到最高（柱线图的外轮廓），所以大的涨跌一天也不会漏掉 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.S0705Plot = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  /* 数字：保留 d 位，负号用 −，−0.00 写成 0.00 */
  function fmt(x, d = 2) { let s = x.toFixed(d); if (/^-0\.?0*$/.test(s)) s = s.slice(1); return s.replace('-', '−'); }
  const int = n => n.toLocaleString('en-US');
  const n1 = v => (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, '');

  /* 连续满足 test 的日子 → [起, 止)；间隔不到 gap 天的合并 */
  function runs(x, test, gap = 0) {
    const out = [];
    for (let i = 0; i < x.length; i++) {
      if (!test(x[i])) continue;
      let j = i; while (j < x.length && test(x[j])) j++;
      if (out.length && i - out[out.length - 1][1] <= gap) out[out.length - 1][1] = j; else out.push([i, j]);
      i = j - 1;
    }
    return out;
  }

  /* 一条图。c：W 宽、L R T B 绘图区边界、lo hi 纵轴范围、bins 列数、yt 纵轴刻度 [[值, 文字]]、xt 是否画横轴刻度、
     base 柱的基线（回报为 0；比例图不画基线时为 null）、cls 外轮廓的样式名、shade 斜纹区间 [[起, 止)] */
  function chart(x, c) {
    const n = x.length, bins = c.bins, w = (c.R - c.L) / bins;
    const y = v => c.B - (v - c.lo) / (c.hi - c.lo) * (c.B - c.T);
    const X = d => c.L + d / n * (c.R - c.L);
    const g = [];
    for (const [v, t] of c.yt || []) g.push(`<line class="gl" x1="${c.L}" x2="${c.R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="ty" x="${c.L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${t}</text>`);
    if (c.xt) for (const d of [0, 2500, 5000, 7500, 10000]) {
      if (c.narrow && (d === 2500 || d === 7500)) continue;
      const a = d === 0 ? 'start' : d === n ? 'end' : 'middle';
      g.push(`<text class="tx" x="${X(d).toFixed(1)}" y="${c.B + 16}" text-anchor="${a}">${d === 0 ? '第 1 天' : int(d)}</text>`);
    }
    let p = '';
    for (let b = 0; b < bins; b++) {
      const s = Math.floor(b * n / bins), e = Math.floor((b + 1) * n / bins);
      let lo = Infinity, hi = -Infinity;
      for (let i = s; i < e; i++) { if (x[i] < lo) lo = x[i]; if (x[i] > hi) hi = x[i]; }
      if (c.base != null) { lo = Math.min(lo, c.base); hi = Math.max(hi, c.base); }
      let y0 = y(Math.max(c.lo, lo)), y1 = y(Math.min(c.hi, hi));
      if (y0 - y1 < 0.8) { const m = (y0 + y1) / 2; y0 = m + 0.4; y1 = m - 0.4; }
      p += `M${(c.L + (b + 0.5) * w).toFixed(1)} ${y0.toFixed(1)}V${y1.toFixed(1)}`;
    }
    g.push(`<path class="${c.cls}" d="${p}" stroke-width="${Math.max(1, w * 0.9).toFixed(2)}"/>`);
    if (c.base != null) g.push(`<line class="zl" x1="${c.L}" x2="${c.R}" y1="${y(c.base).toFixed(1)}" y2="${y(c.base).toFixed(1)}"/>`);
    return g.join('');
  }
  /* 斜纹竖条：c 同上，另有 top、bot（竖条的上下端） */
  function shade(spans, n, c, cls) {
    const X = d => c.L + d / n * (c.R - c.L);
    return spans.map(([s, e]) => `<rect class="${cls}" x="${X(s).toFixed(1)}" y="${c.top}" width="${Math.max(0.8, X(e) - X(s)).toFixed(1)}" height="${c.bot - c.top}"/>`).join('');
  }
  /* 回报图的纵轴：对称，取 ±m 的整数 */
  const yTicksR = m => { const s = m >= 8 ? 4 : m >= 4 ? 2 : 1, t = []; for (let v = -Math.floor(m / s) * s; v <= m + 1e-9; v += s) t.push([v, (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%']); return t; };
  /* 一段回报的柱线图：宽版 640 × H、窄版 340 × H */
  function returns(r, m, narrow, H) {
    const W = narrow ? 340 : 640;
    const c = { W, L: narrow ? 34 : 44, R: W - 6, T: 8, B: H - 22, lo: -m, hi: m, bins: narrow ? 300 : 590, yt: yTicksR(m), xt: true, narrow, base: 0, cls: 'bar' };
    return `<svg class="${narrow ? 'nw' : 'wd'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${chart(r, c)}</svg>`;
  }
  /* 纵轴的上限：比最大的 |回报| 大的最小整数，至少 m0 */
  const scaleFor = (r, m0 = 0) => { let a = 0; for (const v of r) a = Math.max(a, Math.abs(v)); return Math.max(m0, Math.ceil(a)); };

  /* 地图的颜色：t 在 0 到 1 之间，浅紫到深紫 */
  function heat(t) {
    t = Math.max(0, Math.min(1, t));
    const A = [246, 244, 255], M = [156, 136, 255], Z = [52, 33, 150];
    const mix = (p, q, u) => p.map((v, i) => Math.round(v + (q[i] - v) * u));
    const rgb = t < 0.5 ? mix(A, M, t / 0.5) : mix(M, Z, (t - 0.5) / 0.5);
    return { bg: 'rgb(' + rgb.join(',') + ')', dark: t > 0.52 };
  }

  return { fmt, int, n1, runs, chart, shade, yTicksR, returns, scaleFor, heat };
});
