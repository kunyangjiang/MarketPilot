// S05-01 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S05-01/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件。
// 图 2 的折线与回撤带由本课文件夹里的联储 H.10 原始数据直接生成，并与 data.js 里的日元数字逐项复核；
// 图 3 的模拟按方案写明的模型、生成器和种子在这里运行，结果写进页面，浏览器不产生随机数
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const LESSON = path.join(__dirname, '..');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(LESSON, '..', '..', 'site', 'lessons', 'S05-01', 'data.js'), 'utf8'), box);
const D = box.window.S0501Data, Y = D.yen, usd = D.usd, pct = D.pct;
const f1 = v => v.toFixed(1);
const must = (name, cond) => { if (!cond) throw new Error('S05-01 数字与原始数据不符：' + name); };

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 联储 H.10：读原始数据，复核 data.js 里的日元数字 ---------- */
const rows = fs.readFileSync(path.join(LESSON, 'S05-01 联储H.10 日元汇率 2000-2026.csv'), 'utf8').replace(/\r/g, '').trim().split('\n').slice(1)
  .map(l => l.split(',')).filter(r => r[1] !== 'ND').map(([d, x]) => ({ d, r: +x, t: Date.parse(d + 'T00:00:00Z') }));
must('起止日期', rows[0].d === Y.first.d && rows[0].r === Y.first.r && rows[rows.length - 1].d === Y.last.d && rows[rows.length - 1].r === Y.last.r);
(function () {
  let hi = rows[0], best = { dd: 0 };
  for (const x of rows) { if (x.r < hi.r) hi = x; const dd = 1 - hi.r / x.r; if (dd > best.dd) best = { dd, pk: hi, tr: x }; }
  must('最高点', best.pk.d === Y.peak.d && best.pk.r === Y.peak.r);
  must('最低点', best.tr.d === Y.trough.d && best.tr.r === Y.trough.r);
  const ret = []; for (let i = 1; i < rows.length; i++) ret.push(rows[i - 1].r / rows[i].r - 1);
  const n = ret.length, mu = ret.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(ret.reduce((a, b) => a + (b - mu) ** 2, 0) / (n - 1));
  must('日回报个数', n === Y.n);
  must('日标准差', (sd * 100).toFixed(2) === (Y.sd * 100).toFixed(2));
  must('年化', (sd * Math.sqrt(252) * 100).toFixed(1) === (Y.ann * 100).toFixed(1));
  for (const k of D.K) must('超出 ' + k + ' 个标准差', ret.filter(x => Math.abs(x - mu) > k * sd).length === Y.cnt[k]);
})();
must('最大回撤 53.8%', pct(Y.mdd, 1) === '53.8%');
must('末端 52.7%', pct(Y.ddLast, 1) === '52.7%');
must('回本 116%', pct(Y.back, 0) === '116%');

/* ---------- 图 1：一张成绩单，三个数（宽屏左右两栏，窄屏上下两栏） ---------- */
function fig1Svg(narrow) {
  const W = narrow ? 340 : 640, H = narrow ? 600 : 330;
  const bp = narrow ? { x0: 34, x1: 300, y0: 44, y1: 236 } : { x0: 20, x1: 250, y0: 44, y1: 250 };
  const lp = narrow ? { x0: 64, x1: 232, y0: 362, y1: 540 } : { x0: 340, x1: 514, y0: 54, y1: 250 };
  const g = [];
  // 回报柱：−60% 至 +50%
  const yb = r => bp.y1 - (r + 0.6) / 1.1 * (bp.y1 - bp.y0);
  const cw = (bp.x1 - bp.x0) / 4, bw = narrow ? 34 : 34;
  g.push(`<text class="ph" x="${bp.x0}" y="${bp.y0 - 22}">每年的回报</text>`);
  g.push(`<line class="zero" x1="${bp.x0}" x2="${bp.x1}" y1="${yb(0).toFixed(1)}" y2="${yb(0).toFixed(1)}"/>`);
  D.R.forEach((r, i) => {
    const cx = bp.x0 + cw * (i + 0.5), x = cx - bw / 2, top = Math.min(yb(r), yb(0)), h = Math.abs(yb(r) - yb(0));
    g.push(`<g data-s="1"><rect class="${r >= 0 ? 'bar' : 'bar neg'}" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="2"/>`);
    g.push(`<text class="bv" x="${cx.toFixed(1)}" y="${(r >= 0 ? yb(r) - 7 : yb(r) + 19).toFixed(1)}" text-anchor="middle">${D.sgn(Math.round(r * 100))}%</text>`);
    g.push(`<text class="ax" x="${cx.toFixed(1)}" y="${(bp.y1 + 20).toFixed(1)}" text-anchor="middle">第 ${i + 1} 年</text></g>`);
    // 第 5 步：离平均值的距离
    const xd = cx + bw / 2 + 5, ya = yb(D.A), yr = yb(r), dv = D.dev[i];
    g.push(`<g data-s="5"><line class="dv" x1="${xd.toFixed(1)}" x2="${xd.toFixed(1)}" y1="${ya.toFixed(1)}" y2="${yr.toFixed(1)}"/>`);
    g.push(`<text class="dvl" x="${(xd + 3).toFixed(1)}" y="${((ya + yr) / 2 + 4).toFixed(1)}">${D.sgn(dv)}</text></g>`);
  });
  g.push(`<g data-s="1"><line class="avg" x1="${bp.x0}" x2="${bp.x1}" y1="${yb(D.A).toFixed(1)}" y2="${yb(D.A).toFixed(1)}"/>`);
  g.push(`<text class="avgl" x="${bp.x1}" y="${(bp.y0 - 6).toFixed(1)}" text-anchor="end">虚线：算术平均 ${pct(D.A, 0)}</text></g>`);
  g.push(`<text class="sdl" data-s="5" x="${bp.x0}" y="${(bp.y1 + 44).toFixed(1)}">标准差约 ${Math.round(D.sdp * 100)} 个百分点（除以 4）</text>`);
  // 钱的变化：$8,000 至 $20,000
  const yl = v => lp.y1 - (v - 8000) / 12000 * (lp.y1 - lp.y0), xl = t => lp.x0 + t / 4 * (lp.x1 - lp.x0);
  const P = a => a.map((v, t) => (t ? 'L' : 'M') + xl(t).toFixed(1) + ' ' + yl(v).toFixed(1)).join(' ');
  g.push(`<text class="ph" x="${lp.x0 - (narrow ? 30 : 44)}" y="${lp.y0 - 32}">$10,000 的变化</text>`);
  for (const v of [10000, 15000, 20000]) g.push(`<line class="g" x1="${lp.x0}" x2="${lp.x1}" y1="${yl(v).toFixed(1)}" y2="${yl(v).toFixed(1)}"/><text class="ax" x="${lp.x0 - 6}" y="${(yl(v) + 4).toFixed(1)}" text-anchor="end">${v / 1000}k</text>`);
  for (let t = 0; t <= 4; t++) g.push(`<text class="ax" x="${xl(t).toFixed(1)}" y="${(lp.y1 + 20).toFixed(1)}" text-anchor="middle">${t}</text>`);
  g.push(`<text class="ax s" x="${lp.x1}" y="${(lp.y1 + 38).toFixed(1)}" text-anchor="end">年末</text>`);
  // 第 3 步：对照线
  const xe = lp.x1 + 8;
  g.push(`<g data-s="3"><path class="steady" d="${P(D.steady)}"/><path class="geo" d="${P(D.geo)}"/>`);
  g.push(`<text class="el" x="${xe}" y="${(yl(D.steady[4]) - 2).toFixed(1)}">${usd(D.steady[4])}</text><text class="el s" x="${xe}" y="${(yl(D.steady[4]) + 13).toFixed(1)}">每年 ${pct(D.STEADY, 0)}</text>`);
  g.push(`<text class="el s" x="${xe}" y="${(yl(D.geo[4]) + 30).toFixed(1)}">每年 ${pct(D.G, 2)}</text><text class="el s" x="${xe}" y="${(yl(D.geo[4]) + 44).toFixed(1)}">几何平均</text></g>`);
  // 第 2 步：实际的折线
  g.push(`<g data-s="2"><path class="val" d="${P(D.vals)}"/>`);
  D.vals.forEach((v, t) => {
    g.push(`<circle class="pt" cx="${xl(t).toFixed(1)}" cy="${yl(v).toFixed(1)}" r="4"/>`);
    if (t === 4) g.push(`<text class="el b" x="${xe}" y="${(yl(v) + 16).toFixed(1)}">${usd(v)}</text>`);
    else if (t) g.push(`<text class="pv" x="${(xl(t) + (t === 1 ? -8 : 0)).toFixed(1)}" y="${(t === 3 ? yl(v) + 19 : yl(v) - 9).toFixed(1)}" text-anchor="${t === 1 ? 'end' : 'middle'}">${usd(v)}</text>`);
  });
  g.push('</g>');
  // 第 4 步：最高点到之后的最低点
  const xp = xl(D.ddPk), xt = xl(D.ddTr), yp = yl(D.vals[D.ddPk]), yt = yl(D.vals[D.ddTr]), xm = (xp + xt) / 2;
  g.push(`<g data-s="4"><circle class="mk" cx="${xp.toFixed(1)}" cy="${yp.toFixed(1)}" r="8"/><circle class="mk" cx="${xt.toFixed(1)}" cy="${yt.toFixed(1)}" r="8"/>`);
  g.push(`<line class="ddl" x1="${xm.toFixed(1)}" x2="${xm.toFixed(1)}" y1="${yp.toFixed(1)}" y2="${yt.toFixed(1)}"/>`);
  g.push(`<rect class="ddb" x="${(xm - 56).toFixed(1)}" y="${((yp + yt) / 2 - 12).toFixed(1)}" width="48" height="22" rx="5"/><text class="ddt" x="${(xm - 32).toFixed(1)}" y="${((yp + yt) / 2 + 4).toFixed(1)}" text-anchor="middle">−${pct(D.mdd, 0)}</text></g>`);
  return `<svg class="${narrow ? 'f1n' : 'f1w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}

/* ---------- 图 2：日元按美元算的价值与回撤（每个横向像素取最高、最低两点，极值不丢） ---------- */
const T0 = rows[0].t, T1 = rows[rows.length - 1].t;
(function () { let hi = 0; for (const x of rows) { x.v = Y.peak.r / x.r; hi = Math.max(hi, x.v); x.dd = x.v / hi - 1; } })();
function bins(xf, key, step) {
  const out = []; let cur = null;
  for (const x of rows) {
    const b = Math.floor(xf(x.t) / step);
    if (!cur || cur.b !== b) { if (cur) out.push(cur); cur = { b, lo: x, hi: x, first: x }; }
    if (x[key] < cur.lo[key]) cur.lo = x; if (x[key] > cur.hi[key]) cur.hi = x;
  }
  out.push(cur);
  const pts = []; out.forEach(c => { const a = [c.lo, c.hi].sort((p, q) => p.t - q.t); pts.push(a[0]); if (a[1] !== a[0]) pts.push(a[1]); });
  return pts;
}
function fig2Svg(narrow) {
  const W = narrow ? 340 : 640, H = narrow ? 490 : 420;
  const x0 = narrow ? 44 : 50, x1 = narrow ? 326 : 604;
  const vp = { y0: narrow ? 84 : 52, y1: narrow ? 232 : 210 }, dp = { y0: narrow ? 330 : 266, y1: narrow ? 414 : 344 };
  const xf = t => x0 + (t - T0) / (T1 - T0) * (x1 - x0);
  const yv = v => vp.y1 - (v - 0.4) / 0.65 * (vp.y1 - vp.y0), yd = d => dp.y0 + (-d) / 0.6 * (dp.y1 - dp.y0);
  const g = [];
  const yrs = narrow ? [2000, 2011, 2026] : [2000, 2005, 2010, 2015, 2020, 2025];
  for (const y of yrs) {
    const x = y === 2026 ? x1 : xf(Date.parse(y + '-01-01T00:00:00Z'));
    g.push(`<line class="g v" x1="${x.toFixed(1)}" x2="${x.toFixed(1)}" y1="${vp.y0}" y2="${dp.y1}"/><text class="ax" x="${x.toFixed(1)}" y="${dp.y1 + 20}" text-anchor="${y === 2026 ? 'end' : 'middle'}">${y}</text>`);
  }
  for (const v of [0.5, 0.75, 1]) g.push(`<line class="g" x1="${x0}" x2="${x1}" y1="${yv(v).toFixed(1)}" y2="${yv(v).toFixed(1)}"/><text class="ax" x="${x0 - 6}" y="${(yv(v) + 4).toFixed(1)}" text-anchor="end">$${v.toFixed(2)}</text>`);
  // 折线
  const pv = bins(xf, 'v', 1);
  g.push(`<path class="val" d="${pv.map((p, i) => (i ? 'L' : 'M') + xf(p.t).toFixed(1) + ' ' + yv(p.v).toFixed(1)).join('')}"/>`);
  // 第 2 步：最高点、最低点
  const pk = rows.find(r => r.d === Y.peak.d), tr = rows.find(r => r.d === Y.trough.d);
  const xp = xf(pk.t), yp = yv(pk.v), xt = xf(tr.t), yt = yv(tr.v);
  const t = (cls, x, y, s, anc) => `<text class="${cls}" x="${x.toFixed(1)}" y="${y.toFixed(1)}"${anc ? ` text-anchor="${anc}"` : ''}>${s}</text>`;
  g.push(`<g data-s="2"><line class="ref" x1="${xp.toFixed(1)}" x2="${x1}" y1="${yp.toFixed(1)}" y2="${yp.toFixed(1)}"/>`);
  g.push(`<circle class="mk" cx="${xp.toFixed(1)}" cy="${yp.toFixed(1)}" r="6"/><circle class="mk" cx="${xt.toFixed(1)}" cy="${yt.toFixed(1)}" r="6"/>`);
  const trv = usd(Y.val(Y.trough.r), 2);
  if (narrow) {
    g.push(t('ml', xp + 8, yp - 22, `$1.00（${Y.peak.r} 日元）`) + t('ml s', xp + 8, yp - 8, D.date(Y.peak.d)));
    g.push(t('ml', xt - 10, yt + 22, `约 ${trv}（${Y.trough.r} 日元）`, 'end') + t('ml s', xt - 10, yt + 37, D.date(Y.trough.d), 'end'));
    g.push(`<rect class="ddb" x="${(xt - 146).toFixed(1)}" y="${(yt + 46).toFixed(1)}" width="136" height="24" rx="5"/>` + t('ddt', xt - 78, yt + 63, `最大回撤约 ${pct(Y.mdd, 1)}`, 'middle'));
  } else {
    g.push(t('ml', xp - 10, yp - 20, `$1.00 · ${D.date(Y.peak.d)}`, 'end') + t('ml s', xp - 10, yp - 5, `1 美元换 ${Y.peak.r} 日元`, 'end'));
    g.push(t('ml', xt - 10, yt + 22, `约 ${trv} · ${D.date(Y.trough.d)}`, 'end') + t('ml s', xt - 10, yt + 37, `1 美元换 ${Y.trough.r} 日元`, 'end'));
    const xb = x1 + 8, yb = (yp + yt) / 2;
    g.push(`<line class="ddl" x1="${xb}" x2="${xb}" y1="${yp.toFixed(1)}" y2="${yt.toFixed(1)}"/>`);
    g.push(`<rect class="ddb" x="${xb - 150}" y="${(yb - 13).toFixed(1)}" width="142" height="24" rx="5"/>` + t('ddt', xb - 79, yb + 4, `最大回撤约 ${pct(Y.mdd, 1)}`, 'middle'));
  }
  g.push('</g>');
  // 第 3 步：回撤带
  const pd = bins(xf, 'dd', 1);
  g.push(`<g data-s="3">` + t('ph', x0 - (narrow ? 38 : 44), dp.y0 - 12, '回撤：离此前最高点有多远'));
  for (const d of [0, -0.25, -0.5]) g.push(`<line class="g${d ? '' : ' z'}" x1="${x0}" x2="${x1}" y1="${yd(d).toFixed(1)}" y2="${yd(d).toFixed(1)}"/><text class="ax" x="${x0 - 6}" y="${(yd(d) + 4).toFixed(1)}" text-anchor="end">${d ? '−' + Math.round(-d * 100) + '%' : '0'}</text>`);
  g.push(`<path class="dd" d="M${xf(T0).toFixed(1)} ${yd(0)}${pd.map(p => 'L' + xf(p.t).toFixed(1) + ' ' + yd(p.dd).toFixed(1)).join('')}L${xf(T1).toFixed(1)} ${yd(0)}Z"/>`);
  g.push(`<circle class="mk s" cx="${xt.toFixed(1)}" cy="${yd(tr.dd).toFixed(1)}" r="4"/>`);
  const ye = dp.y1 + 44;
  g.push(t('ml', x1, ye, `最深 −${pct(Y.mdd, 1)} · 末端约 −${pct(Y.ddLast, 1)}，尚未回本`, 'end') + t('ml s', x1, ye + 16, `从最低点回到起点，需再涨约 ${pct(Y.back, 0)}`, 'end') + '</g>');
  // 第 4 步：波动率
  const vt = [`${Y.n.toLocaleString('en-US')} 个日回报`, `日标准差约 ${pct(Y.sd, 2)}`, `年化约 ${pct(Y.ann, 1)}`];
  g.push('<g data-s="4">' + (narrow ? vt.map((s, i) => t('vl', x0 - 38, 18 + i * 16, s)).join('')
    : t('vl', x1, vp.y0 + 20, vt[0], 'end') + t('vl', x1, vp.y0 + 37, vt[1] + ' · ' + vt[2], 'end')) + '</g>');
  return `<svg class="${narrow ? 'f2n' : 'f2w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}

/* ---------- 图 3：对数正态模型，按方案的生成器与种子模拟 ---------- */
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function Phi(x) { let s = 0; const N = 200000, a = -40, h = (x - a) / N; for (let i = 0; i < N; i++) { const t = a + (i + 0.5) * h; s += Math.exp(-t * t / 2) * h; } return s / Math.sqrt(2 * Math.PI); }
const M3 = D.SIG.map(sig => {
  const s2 = Math.log(1 + sig * sig / D.MEAN / D.MEAN), m = Math.log(D.MEAN) - s2 / 2, s = Math.sqrt(s2);
  const rnd = mulberry32(D.SEED); let dd50 = 0; const fin = [], paths = [];
  for (let p = 0; p < D.PATHS; p++) {
    let x = 1, hi = 1, md = 0; const path = [1];
    for (let y = 0; y < D.YEARS; y++) {
      const u1 = rnd(), u2 = rnd();
      const z = Math.sqrt(-2 * Math.log(u1 || 1e-12)) * Math.cos(2 * Math.PI * u2);
      x *= Math.exp(m + s * z); hi = Math.max(hi, x); md = Math.max(md, 1 - x / hi);
      if (p < 5) path.push(x);
    }
    if (p < 5) paths.push(path);
    fin.push(x); if (md >= 0.5) dd50++;
  }
  fin.sort((a, b) => a - b);
  const med30 = Math.exp(D.YEARS * m);
  if (Math.abs(fin[D.PATHS / 2] / med30 - 1) >= 0.03) throw new Error('模拟中位数与解析值相差过大');
  return { sig, m, medG: Math.exp(m) - 1, med30, mean: Math.pow(D.MEAN, D.YEARS), pBelow: sig ? Phi(-D.YEARS * m / (s * Math.sqrt(D.YEARS))) : 0, dd50: dd50 / D.PATHS, paths };
});
const EXP = { medG: ['8.00', '7.54', '6.19', '4.06', '1.28'], med30: ['10.06', '8.85', '6.07', '3.30', '1.46'] };
M3.forEach((r, i) => { must('图 3 中位数增长', (r.medG * 100).toFixed(2) === EXP.medG[i]); must('图 3 30 年中位数', r.med30.toFixed(2) === EXP.med30[i]); });
const approx = i => i ? '约 ' : '';
const fBelow = r => !r.sig ? '0' : r.pBelow < 0.0005 ? '几乎为 0' : '约 ' + (r.pBelow < 0.1 ? pct(r.pBelow, 1) : pct(r.pBelow, 0));
const fDd = r => !r.sig ? '0' : r.dd50 < 0.001 ? '几乎没有' : '约 ' + pct(r.dd50, 0);
function fig3Svg(narrow, i) {
  const W = narrow ? 340 : 460, H = narrow ? 290 : 310;
  const x0 = narrow ? 40 : 46, x1 = narrow ? 262 : 370, y0 = 20, y1 = H - 40;
  const xf = t => x0 + t / D.YEARS * (x1 - x0), yf = v => y1 - (Math.log10(v) + 1) / 3 * (y1 - y0);
  const g = [], r = M3[i];
  for (const v of [0.1, 1, 10, 100]) g.push(`<line class="g${v === 1 ? ' z' : ''}" x1="${x0}" x2="${x1}" y1="${yf(v).toFixed(1)}" y2="${yf(v).toFixed(1)}"/><text class="ax" x="${x0 - 6}" y="${(yf(v) + 4).toFixed(1)}" text-anchor="end">$${v}</text>`);
  for (const t of [0, 10, 20, 30]) g.push(`<text class="ax" x="${xf(t).toFixed(1)}" y="${y1 + 20}" text-anchor="middle">${t}</text>`);
  g.push(`<text class="ax s" x="${x1}" y="${y1 + 36}" text-anchor="end">年</text>`);
  const line = a => a.map((v, t) => (t ? 'L' : 'M') + xf(t).toFixed(1) + ' ' + yf(v).toFixed(1)).join('');
  if (r.sig) r.paths.forEach(p => g.push(`<path class="pth" d="${line(p)}"/>`));
  const seq = f => Array.from({ length: D.YEARS + 1 }, (_, t) => f(t));
  g.push(`<path class="steady" d="${line(seq(t => Math.pow(D.MEAN, t)))}"/>`);
  g.push(`<path class="med" d="${line(seq(t => Math.exp(r.m * t)))}"/>`);
  const xe = x1 + 8, ys = yf(r.mean), ym = yf(r.med30);
  if (r.sig) {
    const ym2 = Math.max(ym, ys + 30);
    g.push(`<text class="el s" x="${xe}" y="${(ys - 2).toFixed(1)}">每年 8%</text><text class="el" x="${xe}" y="${(ys + 13).toFixed(1)}">${usd(r.mean, 2)}</text>`);
    g.push(`<text class="el s" x="${xe}" y="${(ym2 + 2).toFixed(1)}">典型路径</text><text class="el b" x="${xe}" y="${(ym2 + 17).toFixed(1)}">${usd(r.med30, 2)}</text>`);
  } else g.push(`<text class="el s" x="${xe}" y="${(ys - 2).toFixed(1)}">每年 8%</text><text class="el b" x="${xe}" y="${(ys + 13).toFixed(1)}">${usd(r.mean, 2)}</text>`);
  return `<svg class="${narrow ? 'f3n' : 'f3w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}
function fig3Sets() {
  return M3.map((r, i) => {
    const ends = r.sig ? r.paths.map(p => usd(p[D.YEARS], 2)).join('、') : '';
    const alt = r.sig ? `波动率 ${pct(r.sig, 0)}：5 条示意路径 30 年后分别为 ${ends}；典型路径 ${usd(r.med30, 2)}` : '波动率 0：每年都是 8%，30 年后 $10.06';
    return `<div class="f3-set" data-k="${i}"${i === 2 ? '' : ' hidden'}>
      <div class="f3-plot">${fig3Svg(false, i)}${fig3Svg(true, i)}<p class="sr">${alt}</p></div>
      <dl class="f3-read">
        <div><dt>典型路径每年的复利增长</dt><dd>${approx(r.sig)}${pct(r.medG, 2)}</dd></div>
        <div><dt>典型路径 30 年后</dt><dd>${approx(r.sig)}${usd(r.med30, 2)}</dd></div>
        <div class="fix"><dt>所有路径的平均值</dt><dd>${usd(r.mean, 2)}</dd></div>
        <div><dt>30 年后仍不到 $1</dt><dd>${fBelow(r)}</dd></div>
        <div><dt>途中曾回撤一半以上</dt><dd>${fDd(r)}</dd></div>
      </dl>
    </div>`;
  }).join('\n  ');
}

/* ---------- 图 4 的表格（柱子由 lesson.js 用同一套公式画） ---------- */
const T4 = [['正态分布的预测', D.normal], ['肥尾教学模型（t 分布，自由度 4）', D.t4], ['日元 2000–2026 实际', D.yenTail]];
must('正态 27.0', D.days(D.normal(3)) === '27.0' && D.days(D.normal(4)) === '0.63' && D.days(D.normal(5)) === '0.0057');
must('t4', [3, 4, 5].map(k => D.days(D.t4(k))).join() === '132.4,48.1,21.1');
must('日元', [3, 4, 5].map(k => D.days(D.yenTail(k))).join() === '136.6,53.5,10.4');

module.exports = {
  md: path.join(LESSON, 'S05-01 课文 v1 候选.md'),
  n: 1,
  q: '平均回报、波动率和最大回撤，各自说明了什么？',
  goal: '能区分算术平均与几何平均，用波动率和最大回撤描述一项投资的风险，并说明肥尾和波动聚集为什么让正态分布低估极端涨跌',
  desc: 'MarketPilot S05-01：平均每年 8% 的投资，四年只多了 $192，中途还亏掉一半。算术平均与几何平均、波动率、最大回撤，联储公布的日元汇率，三十年的模型，正态分布、肥尾与波动聚集。',
  scripts: ['data.js'],
  hero: `    <figure class="rc" aria-labelledby="rc-t">
      <div class="rc-hd"><span id="rc-t">一张四年的成绩单</span><span class="rc-no">假设的例子</span></div>
      <ol class="rc-yr">${D.R.map((r, i) => `<li class="${r < 0 ? 'dn' : ''}"><span>第 ${i + 1} 年</span><b>${D.sgn(Math.round(r * 100))}%</b></li>`).join('')}</ol>
      <dl class="rc-n">
        <div><dt>平均每年</dt><dd>${pct(D.A, 0)}</dd></div>
        <div><dt>$10,000 四年后</dt><dd>${usd(D.vals[4])}</dd></div>
        <div class="dn"><dt>中途最深跌去</dt><dd>${pct(D.mdd, 0)}</dd></div>
      </dl>
      <p class="rc-sum">三个数都是真的，只看第一个会被骗</p>
    </figure>`,
  credits: `  <p class="credits"><b>数据</b> 日元汇率：美国联邦储备委员会 H.10 统计，每日纽约中午买入汇率，2000 年 1 月 3 日至 2026 年 11 月 13 日（公有领域）· 开场与课内各图为原创；成绩单、小林和三十年的路径都是假设的教学例子</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑实线：实际走过的路<br><span class="sw" style="border-top:3px dashed var(--ink2)"></span>虚线：平均、对照、参照线<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：回撤、下跌<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步要看的地方</div>
      <div><b>史实与模型</b>图 2 和图 4 里的日元是真实数据，来自联储 H.10。成绩单、小林和图 1 的数字是假设的；图 3 是写明参数的教学模型，图 4 的肥尾分布也是教学模型，不是对日元的拟合</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">一张成绩单，三个数</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">四年的回报 +40%、+30%、−50%、+12%，起点 $10,000</p>
  <div class="pf-stage f1">${fig1Svg(false)}${fig1Svg(true)}</div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：四年的数字</summary><div class="tblw"><table class="bs"><thead><tr><th>年份</th><th>当年回报</th><th>年末价值</th><th>离平均值 8%</th></tr></thead><tbody>
${D.R.map((r, i) => `    <tr><td>第 ${i + 1} 年</td><td class="n">${D.sgn(Math.round(r * 100))}%</td><td class="n">${usd(D.vals[i + 1])}</td><td class="n">${D.sgn(D.dev[i])} 个百分点</td></tr>`).join('\n')}
  </tbody></table>
  <p class="tnote">算术平均 ${pct(D.A, 0)}；几何平均约 ${pct(D.G, 2)}；标准差约 ${pct(D.sdp, 1)}（除以 4；除以 3 约 ${pct(D.sds, 1)}）；从最高点算起最深跌掉 ${pct(D.mdd, 0)}</p></div></details>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一美元换成日元之后</span><span class="kind">真实数据 · 每日</span></figcaption>
  <p class="pf-desc">纵轴：2011 年 10 月 28 日换成日元的 $1，按当天汇率折回多少美元</p>
  <div class="pf-stage f2">${fig2Svg(false)}${fig2Svg(true)}</div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">假设持有日元现金，不计利息与换汇费用；汇率为联储公布的纽约中午买入汇率，不是全天任何时刻都能成交的价格；回撤按每日数据计算。数据：美国联邦储备委员会 H.10</p>
  <details class="tbl"><summary>表格：三个日子</summary><div class="tblw"><table class="bs"><thead><tr><th>日期</th><th>日元兑 1 美元</th><th>折回美元</th><th>回撤</th></tr></thead><tbody>
    <tr><td>${D.date(Y.peak.d)}（最高点）</td><td class="n">${Y.peak.r.toFixed(2)}</td><td class="n">$1.000</td><td class="n">0</td></tr>
    <tr><td>${D.date(Y.trough.d)}（最低点）</td><td class="n">${Y.trough.r.toFixed(2)}</td><td class="n">约 ${usd(Y.val(Y.trough.r), 3)}</td><td class="n">约 −${pct(Y.mdd, 1)}</td></tr>
    <tr><td>${D.date(Y.last.d)}</td><td class="n">${Y.last.r.toFixed(2)}</td><td class="n">约 ${usd(Y.val(Y.last.r), 3)}</td><td class="n">约 −${pct(Y.ddLast, 1)}</td></tr>
  </tbody></table>
  <p class="tnote">${Y.n.toLocaleString('en-US')} 个日回报的标准差约 ${pct(Y.sd, 2)}，乘以 252 的平方根约 ${pct(Y.ann, 1)}。<a href="jpy-h10.csv" download>下载每日汇率（CSV，联储 H.10）</a></p></div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">同样平均 8%，换一个波动率</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">教学模型，不是任何真实资产的数据。选一个波动率，看 $1 在 30 年里走出的路</p>
  <div class="ctl"><span class="seg" role="group" aria-label="每年回报的波动率" id="fig3-seg">${D.SIG.map((s, i) => `<button type="button" data-k="${i}" aria-pressed="${i === 2}">${s ? pct(s, 0) : '0'}</button>`).join('')}</span></div>
  <div class="pf-stage f3">
  ${fig3Sets()}
    <p class="f3-key" aria-hidden="true"><span class="k-pth"></span>5 条示意路径<span class="k-med"></span>典型路径（中位数）<span class="k-st"></span>每年 8%</p>
  </div>
  <p class="sr" id="fig3-out" aria-live="polite"></p>
  <p class="pf-note">模型：每年的回报随机抽取，各年互不相关，算术平均 8%；1 + 回报服从对数正态分布，一年最多亏光；只看年末价值；每档模拟 ${D.PATHS.toLocaleString('en-US')} 条 30 年的路径，纵轴是对数刻度。中位数与「不到 $1」的概率是算出来的，回撤比例由模拟数出</p>
  <details class="tbl"><summary>表格：五种波动率</summary><div class="tblw"><table class="bs"><thead><tr><th>波动率</th><th>典型路径每年的复利增长</th><th>典型路径 30 年后</th><th>30 年后仍不到 $1 的概率</th><th>途中曾经回撤一半以上的路径</th></tr></thead><tbody>
${M3.map(r => `    <tr><td>${r.sig ? pct(r.sig, 0) : '0'}</td><td class="n">${approx(r.sig)}${pct(r.medG, 2)}</td><td class="n">${approx(r.sig)}${usd(r.med30, 2)}</td><td class="n">${fBelow(r)}</td><td class="n">${fDd(r)}</td></tr>`).join('\n')}
  </tbody></table><p class="tnote">五档的所有路径平均值都是 ${usd(M3[0].mean, 2)}，即 1.08 的 30 次方</p></div></details>
</figure>`,
    4: `<figure class="pf" id="fig4" aria-labelledby="fig4-t">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">尾巴有多厚</span><span class="kind">真实数据 · 教学模型</span></figcaption>
  <p class="pf-desc">每 10,000 个交易日里，涨跌超出 k 个标准差的天数</p>
  <div class="ctl">
    <span class="seg" role="group" aria-label="超出几个标准差" id="fig4-k">${D.K.map(k => `<button type="button" data-k="${k}" aria-pressed="${k === 4}">${k} 个标准差</button>`).join('')}</span>
    <span class="seg" role="group" aria-label="刻度" id="fig4-sc"><button type="button" data-k="lin" aria-pressed="true">普通刻度</button><button type="button" data-k="log" aria-pressed="false">对数刻度</button></span>
  </div>
  <div class="pf-stage f4">
    <ol class="f4-bars" id="fig4-bars" aria-live="polite"></ol>
    <p class="f4-ax" id="fig4-ax" aria-hidden="true"></p>
    <p class="sr" id="fig4-live" aria-live="polite"></p>
  </div>
  <p class="f4-fama">法玛（1965）统计道琼斯 30 只成分股：超出 3 个标准差的日子平均约 1.1%，正态预测 0.27%；超出 5 个标准差，多出的频率约是正态预测总频率的 2,000 倍</p>
  <p class="pf-note">肥尾教学模型是写明参数的数学分布（调到与正态分布同样的标准差），不是对日元的拟合。日元：联储 H.10 每日纽约中午买入汇率，日回报是日元按美元算的价值的百分比变化，相邻两个有报价的日子之间算一个日回报，共 ${Y.n.toLocaleString('en-US')} 个</p>
  <details class="tbl"><summary>表格：九个数</summary><div class="tblw"><table class="bs"><thead><tr><th>每 10,000 个交易日</th>${D.K.map(k => `<th>超出 ${k} 个标准差</th>`).join('')}</tr></thead><tbody>
${T4.map(([nm, f]) => `    <tr><td>${nm}</td>${D.K.map(k => `<td class="n">${D.days(f(k))}</td>`).join('')}</tr>`).join('\n')}
  </tbody></table><p class="tnote">日元的实际天数：超出 3、4、5 个标准差分别为 ${D.K.map(k => Y.cnt[k]).join('、')} 天，除以 ${Y.n.toLocaleString('en-US')} 再乘 10,000</p></div></details>
</figure>`
  }
};
