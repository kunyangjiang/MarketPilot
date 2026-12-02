/* N11 图解生成：1933 年公众手持现金（周数据）。
 * 数据：Board of Governors of the Federal Reserve System, Banking and Monetary Statistics (1943), p. 387,
 *       「Currency in circulation」周三数，单位十亿美元；经 Silber (2009) Table 1 转录。
 * 用法：node "stories/N11/N11 图表生成.js"  → 写出 site/stories/bank-holiday-1933/fig-cash.svg 与 fig-cash-m.svg */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const OUT = path.resolve(__dirname, '..', '..', 'site', 'stories', 'bank-holiday-1933');

const DATA = [
  ['1-4', 5.38], ['1-11', 5.30], ['1-18', 5.32], ['1-25', 5.32],
  ['2-1', 5.37], ['2-8', 5.47], ['2-15', 5.56], ['2-22', 5.70],
  ['3-1', 6.43], ['3-8', 7.25], ['3-15', 6.98], ['3-22', 6.32], ['3-29', 6.07],
  ['4-5', 5.97], ['4-12', 5.86], ['4-19', 5.78], ['4-26', 5.71],
  ['5-3', 5.67], ['5-10', 5.67], ['5-17', 5.57], ['5-24', 5.51], ['5-31', 5.53],
  ['6-7', 5.48], ['6-14', 5.44], ['6-21', 5.41], ['6-28', 5.39]
];
/* 自检：与正文和 Silber 正文的数一致 */
const v = k => DATA.find(d => d[0] === k)[1];
const chk = (c, m) => { if (!c) { console.error('数据自检失败：' + m); process.exit(1); } };
chk(Math.abs(v('3-8') - v('2-8') - 1.78) < 1e-9, '2/8→3/8 增加 17.8 亿');
chk(Math.abs(v('3-8') - v('3-29') - 1.18) < 1e-9, '3 月底回流 11.8 亿');
chk(Math.abs(DATA.slice(0, 6).reduce((a, d) => a + d[1], 0) / 6 - 5.36) < 0.005, '1/4–2/8 六周平均 53.6 亿');

const day = k => { const [m, d] = k.split('-').map(Number); return (Date.UTC(1933, m - 1, d) - Date.UTC(1933, 0, 1)) / 864e5; };
const D0 = day('1-1'), D1 = day('6-30');
const INK = '#1D2230', MUTED = '#5B6170', GRID = '#DDD8CD', ACC = '#B5462F';
const F = 'Noto Sans SC, PingFang SC, Microsoft YaHei, sans-serif';
const yi = b => (b * 10).toFixed(1).replace(/\.0$/, '') ; // 十亿 → 亿

function chart(o) {
  const { W, H, L, R, T, B, fs: f } = o;
  const X = d => L + (d - D0) / (D1 - D0) * (W - L - R);
  const Y = b => T + (7.5 - b) / (7.5 - 5.0) * (H - T - B);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">\n<g font-family="${F}">\n`;
  for (const b of [5.0, 5.5, 6.0, 6.5, 7.0, 7.5]) {
    s += `<path d="M${L} ${Y(b).toFixed(1)}H${W - R}" stroke="${GRID}" stroke-width="1.2"/>\n`;
    s += `<text x="${L - 12}" y="${(Y(b) + f.s * 0.36).toFixed(1)}" font-size="${f.s}" fill="${MUTED}" text-anchor="end">${yi(b)}</text>\n`;
  }
  s += `<text x="${L - 12}" y="${T - 22}" font-size="${f.s}" fill="${MUTED}" text-anchor="end">亿美元</text>\n`;
  s += `<path d="M${L} ${Y(5.0).toFixed(1)}H${W - R}" stroke="${INK}" stroke-width="1.4"/>\n`;
  for (const [m, lab] of [[1, '1 月'], [2, '2 月'], [3, '3 月'], [4, '4 月'], [5, '5 月'], [6, '6 月']]) {
    const x = X(day(m + '-1'));
    s += `<path d="M${x.toFixed(1)} ${Y(5.0).toFixed(1)}v8" stroke="${INK}" stroke-width="1.2"/>\n`;
    s += `<text x="${(x + 6).toFixed(1)}" y="${(Y(5.0) + f.s + 12).toFixed(1)}" font-size="${f.s}" fill="${MUTED}">${lab}</text>\n`;
  }
  /* 事件竖线 */
  const ev = o.events;
  for (const e of ev) {
    const x = X(day(e.d));
    s += `<path d="M${x.toFixed(1)} ${(e.top).toFixed(1)}V${Y(5.0).toFixed(1)}" stroke="${INK}" stroke-width="1" stroke-dasharray="4 5" opacity=".55"/>\n`;
    e.lines.forEach((t, i) => { s += `<text x="${(x + (e.anchor === 'end' ? -8 : 8)).toFixed(1)}" y="${(e.top + 4 + f.s + i * (f.s + 6)).toFixed(1)}" font-size="${f.s}" fill="${INK}"${e.anchor === 'end' ? ' text-anchor="end"' : ''}>${t}</text>\n`; });
  }
  /* 线 */
  const pts = DATA.map(([k, b]) => `${X(day(k)).toFixed(1)} ${Y(b).toFixed(1)}`);
  s += `<path d="M${pts.join('L')}" fill="none" stroke="${ACC}" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"/>\n`;
  for (const k of ['2-8', '3-8', '3-29']) s += `<circle cx="${X(day(k)).toFixed(1)}" cy="${Y(v(k)).toFixed(1)}" r="5.5" fill="${ACC}"/>\n`;
  /* 数值标注 */
  for (const a of o.notes) {
    const x = X(day(a.d)) + a.dx, y = Y(v(a.d)) + a.dy;
    a.lines.forEach((t, i) => { s += `<text x="${x.toFixed(1)}" y="${(y + i * (f.s + 6)).toFixed(1)}" font-size="${i ? f.s : f.b}" font-weight="${i ? 400 : 700}" fill="${i ? MUTED : ACC}"${a.anchor ? ` text-anchor="${a.anchor}"` : ''}>${t}</text>\n`; });
  }
  s += '</g>\n</svg>\n';
  return s;
}

const desk = chart({
  W: 1160, H: 560, L: 92, R: 30, T: 64, B: 60, fs: { s: 18, b: 22 },
  events: [
    { d: '2-14', top: 210, lines: ['2 月 14 日', '密歇根全州停业'], anchor: 'end' },
    { d: '3-6', top: 26, lines: ['3 月 6 日', '全国银行假日'], anchor: 'end' },
    { d: '3-13', top: 26, lines: ['3 月 13 日起', '银行分批重开'] }
  ],
  notes: [
    { d: '2-8', dx: -14, dy: -48, lines: ['54.7 亿', '2 月 8 日那一周'], anchor: 'end' },
    { d: '3-8', dx: 14, dy: -8, lines: ['72.5 亿'] },
    { d: '3-29', dx: 14, dy: -30, lines: ['60.7 亿', '月底前存回 11.8 亿'] }
  ]
});
const mob = chart({
  W: 640, H: 820, L: 70, R: 20, T: 170, B: 60, fs: { s: 20, b: 24 },
  events: [
    { d: '2-14', top: 450, lines: ['2/14', '密歇根', '停业'], anchor: 'end' },
    { d: '3-6', top: 20, lines: ['3/6 全国', '银行假日'], anchor: 'end' },
    { d: '3-13', top: 82, lines: ['3/13 起', '分批重开'] }
  ],
  notes: [
    { d: '2-8', dx: -10, dy: -22, lines: ['54.7 亿'], anchor: 'end' },
    { d: '3-8', dx: 12, dy: -12, lines: ['72.5 亿'] },
    { d: '3-29', dx: 16, dy: -44, lines: ['60.7 亿', '月底前存回 11.8 亿'] }
  ]
});
fs.writeFileSync(path.join(OUT, 'fig-cash.svg'), desk);
fs.writeFileSync(path.join(OUT, 'fig-cash-m.svg'), mob);
console.log('已写出 fig-cash.svg、fig-cash-m.svg；数据自检通过');
