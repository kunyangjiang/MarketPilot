/* N14 图解生成：美国黄金储备与外国官方机构持有的美元债权，1959–1971 年底。
 * 数据：U.S. Treasury, Treasury Bulletin, September 1973（FRASER），
 *   Table IFS-1「U.S. Reserve Assets」的 Gold stock Total 列（含外汇稳定基金，按每盎司 35 美元计）；
 *   Table IFS-2「Liabilities to Foreign Official Institutions」的 Official institutions Total 列
 *   （口径调整的年份有两行，取第二行，即与后续年份可比的一行）。单位：百万美元。
 * 用法：node "stories/N14/N14 图表生成.js"  → 写出 site/stories/camp-david-1971/fig-gold.svg 和 fig-gold-m.svg，
 * 并核对正文里用到的数字；不一致以 1 退出。 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const REPO = path.resolve(__dirname, '..', '..');
const OUT = path.join(REPO, 'site', 'stories', 'camp-david-1971');

const years = [1959, 1960, 1961, 1962, 1963, 1964, 1965, 1966, 1967, 1968, 1969, 1970, 1971];
const gold = [19507, 17804, 16947, 16057, 15596, 15471, 13806, 13235, 12065, 10892, 11859, 11072, 10206];
const claims = [10120, 11088, 11830, 12914, 14425, 15786, 15826, 14896, 18194, 17340, 15998, 23775, 50651];

/* ---------- 正文核对 ---------- */
const text = fs.readFileSync(path.join(REPO, 'stories', 'N14', 'N14 正文.md'), 'utf8');
const yi = v => Math.round(v / 100); // 百万美元 → 亿美元
const at = y => years.indexOf(y);
const checks = [
  ['1959 年黄金', '约值 ' + yi(gold[at(1959)]) + ' 亿美元'],
  ['1959 年外国官方美元债权', '约 ' + yi(claims[at(1959)]) + ' 亿'],
  ['1970 年黄金', '黄金只剩约 ' + yi(gold[at(1970)]) + ' 亿'],
  ['1970 年外国官方美元债权', '美元约 ' + yi(claims[at(1970)]) + ' 亿'],
  ['1971 年外国官方美元债权', '约为 ' + yi(claims[at(1971)]) + ' 亿美元'],
  ['1971 年黄金', '约值 ' + yi(gold[at(1971)]) + ' 亿'],
];
let bad = 0;
for (const [k, s] of checks) { const ok = text.includes(s); if (!ok) bad++; console.log((ok ? '一致  ' : '不一致') + ' ' + k + '：' + s); }
/* 第一次超过的年份 */
const cross = years.find((y, i) => claims[i] > gold[i]);
const okCross = cross === 1964 && text.includes('1964 年底，后者第一次超过前者');
if (!okCross) bad++;
console.log((okCross ? '一致  ' : '不一致') + ' 第一次超过：' + cross + ' 年底');

/* ---------- 画图 ---------- */
const INK = '#1D2230', ACC = '#B8661E', GRID = '#DDD8CD', MUTED = '#5B6170';
const FONT = 'Noto Sans SC, PingFang SC, Microsoft YaHei, sans-serif';
function chart(o) {
  const { W, H, L, R, T, B, fs1, fs2, ticks } = o;
  const x = i => L + (R - L) * i / (years.length - 1);
  const y = v => B - (B - T) * v / 55000;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">\n<g font-family="${FONT}">\n`;
  for (const v of [0, 10000, 20000, 30000, 40000, 50000]) {
    s += `<path d="M${L} ${y(v).toFixed(1)}H${R}" stroke="${v ? GRID : INK}" stroke-width="${v ? 1.2 : 1.4}"/>\n`;
    s += `<text x="${L - 12}" y="${(y(v) + fs2 * 0.38).toFixed(1)}" font-size="${fs2}" fill="${MUTED}" text-anchor="end">${v ? v / 100 + ' 亿' : '0'}</text>\n`;
  }
  years.forEach((yr, i) => {
    if (!ticks.includes(yr)) return;
    s += `<path d="M${x(i).toFixed(1)} ${B}v8" stroke="${INK}" stroke-width="1.2"/>\n`;
    s += `<text x="${x(i).toFixed(1)}" y="${B + 8 + fs2 * 1.2}" font-size="${fs2}" fill="${MUTED}" text-anchor="middle">${yr}</text>\n`;
  });
  /* 关窗：1971 年 8 月 15 日 */
  const xa = x(at(1970)) + (x(at(1971)) - x(at(1970))) * (7.5 / 12);
  s += `<path d="M${xa.toFixed(1)} ${T - 6}V${B}" stroke="${INK}" stroke-width="1.2" stroke-dasharray="5 6" opacity=".7"/>\n`;
  s += `<text x="${(xa - 10).toFixed(1)}" y="${y(o.closeY).toFixed(1)}" font-size="${fs2}" fill="${INK}" text-anchor="end">1971 年 8 月 15 日</text>\n`;
  s += `<text x="${(xa - 10).toFixed(1)}" y="${(y(o.closeY) + fs2 * 1.25).toFixed(1)}" font-size="${fs2}" fill="${INK}" text-anchor="end">停止兑换</text>\n`;
  const line = (arr, col, w) => {
    const solid = arr.slice(0, at(1970) + 1).map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
    let p = `<path d="${solid}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>\n`;
    p += `<path d="M${x(at(1970)).toFixed(1)} ${y(arr[at(1970)]).toFixed(1)}L${x(at(1971)).toFixed(1)} ${y(arr[at(1971)]).toFixed(1)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="7 6"/>\n`;
    arr.forEach((v, i) => { p += `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${w + 0.6}" fill="${col}"/>\n`; });
    return p;
  };
  s += line(gold, INK, 3);
  s += line(claims, ACC, 3);
  /* 标注 */
  const lab = (i, v, txt, col, anchor, dx, dy) => `<text x="${(x(i) + dx).toFixed(1)}" y="${(y(v) + dy).toFixed(1)}" font-size="${fs1}" font-weight="700" fill="${col}" text-anchor="${anchor}">${txt}</text>\n`;
  s += lab(0, gold[0], yi(gold[0]) + ' 亿', INK, 'start', 0, -14);
  s += lab(0, claims[0], yi(claims[0]) + ' 亿', ACC, 'start', 0, fs1 + 10);
  s += lab(at(1970), claims[at(1970)], yi(claims[at(1970)]) + ' 亿', ACC, 'end', -12, -10);
  s += lab(at(1970), gold[at(1970)], yi(gold[at(1970)]) + ' 亿', INK, 'end', -6, o.g70dy);
  s += `<text x="${(xa - 10).toFixed(1)}" y="${(y(claims[at(1971)]) + fs1 * 0.35).toFixed(1)}" font-size="${fs1}" font-weight="700" fill="${ACC}" text-anchor="end">${yi(claims[at(1971)])} 亿（1971 年底）</text>\n`;
  s += lab(at(1971), gold[at(1971)], yi(gold[at(1971)]) + ' 亿', INK, 'end', -6, fs1 + 12);
  /* 图例 */
  s += `<text x="${x(o.goldX).toFixed(1)}" y="${(y(o.legY1)).toFixed(1)}" font-size="${fs2}" fill="${INK}">${o.goldLabel}</text>\n`;
  s += `<text x="${x(o.accX).toFixed(1)}" y="${(y(o.legY2)).toFixed(1)}" font-size="${fs2}" fill="${ACC}">${o.accLabel}</text>\n`;
  /* 1964 年交叉 */
  const ic = at(1964);
  s += `<path d="M${x(ic).toFixed(1)} ${(y(claims[ic]) - 10).toFixed(1)}V${(y(o.crossY) + 8).toFixed(1)}" stroke="${MUTED}" stroke-width="1"/>\n`;
  o.crossText.forEach((t, k) => { s += `<text x="${x(ic).toFixed(1)}" y="${(y(o.crossY) - (o.crossText.length - 1 - k) * fs2 * 1.25).toFixed(1)}" font-size="${fs2}" fill="${MUTED}" text-anchor="middle">${t}</text>\n`; });
  s += '</g>\n</svg>\n';
  return s;
}
const desk = chart({ W: 1160, H: 600, L: 120, R: 1100, T: 40, B: 530, fs1: 22, fs2: 18, ticks: years,
  goldLabel: '美国的黄金（按每盎司 35 美元计）', accLabel: '外国官方机构持有的美元债权', goldX: 1, accX: 6.3, legY1: 21500, legY2: 24000, crossY: 28500, closeY: 44000, g70dy: 34,
  crossText: ['1964 年底', '欠条第一次多过金子'] });
const mob = chart({ W: 640, H: 820, L: 92, R: 600, T: 60, B: 720, fs1: 24, fs2: 21, ticks: [1959, 1962, 1965, 1968, 1971],
  goldLabel: '美国的黄金', accLabel: '外国官方的美元债权', goldX: 3, accX: 5.6, legY1: 8500, legY2: 26500, crossY: 34500, closeY: 45500, g70dy: -14,
  crossText: ['1964 年底', '欠条第一次', '多过金子'] });
fs.writeFileSync(path.join(OUT, 'fig-gold.svg'), desk);
fs.writeFileSync(path.join(OUT, 'fig-gold-m.svg'), mob);
console.log('写出 fig-gold.svg、fig-gold-m.svg');
process.exit(bad ? 1 : 0);
