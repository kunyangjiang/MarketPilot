// N15 图表生成：读同目录的「N15 汇率数据（BIS）.csv」，写出
//   site/stories/asia-1997/fig-rates.svg、fig-rates-m.svg（三种货币的半年）
//   site/stories/asia-1997/fig-reserves.svg、fig-reserves-m.svg（韩国 12 月初的储备账，示意）
// 用法：node "N15 图表生成.js"   （无依赖）
'use strict';
const fs = require('fs');
const path = require('path');

const OUT = path.resolve(__dirname, '../../site/stories/asia-1997');
fs.mkdirSync(OUT, { recursive: true });

const C = {
  ink: '#111827', sub: '#5F6878', rule: '#D9D6CE',
  violet: '#4B33C9', orange: '#B4532A', teal: '#2F7D6D', lime: '#D4FF3A',
};

// ---------- 数据 ----------
const csv = fs.readFileSync(path.join(__dirname, 'N15 汇率数据（BIS）.csv'), 'utf8');
const rows = csv.split(/\r?\n/).filter(l => l && !l.startsWith('#'));
const head = rows.shift().split(',');
const num = s => { if (s === undefined || s.trim() === '' || s.trim() === 'NaN') return null; const v = Number(s); return Number.isFinite(v) ? v : null; };
const data = rows.map(l => { const f = l.split(','); const o = { date: f[0] }; head.slice(1).forEach((k, i) => o[k] = num(f[i + 1])); return o; });

const START = '1997-07-01', END = '1998-01-31';
const BASE = data.find(d => d.date === START);
const dayMs = 86400000;
const t = s => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
const T0 = t(START), T1 = t(END);
const SERIES = [
  { key: 'IDR', name: '印尼盾', color: C.teal },
  { key: 'THB', name: '泰铢', color: C.orange },
  { key: 'KRW', name: '韩元', color: C.violet },
];
// 只取有观测的日子；缺数据的日子不插补，折线直接连到下一个有观测的日子
for (const s of SERIES) {
  s.pts = data.filter(d => d.date >= START && d.date <= END && d[s.key] !== null)
    .map(d => ({ t: t(d.date), v: d[s.key] / BASE[s.key] * 100, date: d.date }));
}

const EVENTS = [
  { d: '1997-07-02', n: 1, label: '7月2日', what: '泰铢放开' },
  { d: '1997-08-14', n: 2, label: '8月14日', what: '印尼盾放开' },
  { d: '1997-11-01', n: 3, label: '11月1日', what: '印尼关闭16家银行' },
  { d: '1997-11-21', n: 4, label: '11月21日', what: '韩国正式求援' },
  { d: '1997-12-03', n: 5, label: '12月3日', what: '韩国签署意向书' },
  { d: '1997-12-24', n: 6, label: '12月24日', what: '宣布外国银行协调续借' },
];
const MONTHS = ['1997-07-01', '1997-08-01', '1997-09-01', '1997-10-01', '1997-11-01', '1997-12-01', '1998-01-01'];
const YT = [
  { v: 100 }, { v: 150 }, { v: 200, note: '只值原来的一半' }, { v: 300, note: '剩三分之一' },
  { v: 400, note: '剩四分之一' }, { v: 500, note: '剩五分之一' }, { v: 600 },
];

const f1 = v => (Math.round(v * 10) / 10).toString();
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function rates(m) {
  // m: 是否为窄屏版
  const W = m ? 640 : 1160;
  const L = m ? 78 : 84, R = m ? 548 : 1030;
  const top = m ? 236 : 214, bot = m ? 760 : 576;
  const ymin = 92, ymax = 620;
  const X = tt => L + (tt - T0) / (T1 - T0) * (R - L);
  const Y = v => bot - (Math.log(v) - Math.log(ymin)) / (Math.log(ymax) - Math.log(ymin)) * (bot - top);
  const fz = m ? 22 : 18, fsS = m ? 22 : 18, fsN = m ? 22 : 16;
  const H = m ? 1210 : 640;
  const o = [];
  o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${m ? 'frm' : 'fr'}-t">`);
  o.push(`<title id="${m ? 'frm' : 'fr'}-t">三种货币的半年：1 美元能换的泰铢、印尼盾、韩元，1997 年 7 月 1 日 = 100</title>`);
  // 标题说明
  if (m) {
    o.push(`<text x="24" y="40" font-size="24" font-weight="700" fill="${C.ink}">1 美元能换多少本币</text>`);
    o.push(`<text x="24" y="74" font-size="${fsS}" fill="${C.sub}">1997 年 7 月 1 日 = 100，对数刻度</text>`);
    o.push(`<text x="24" y="104" font-size="${fsS}" fill="${C.sub}">线越高，本币越不值钱</text>`);
  } else {
    o.push(`<text x="${L - 60}" y="34" font-size="20" font-weight="700" fill="${C.ink}">1 美元能换多少本币</text>`);
    o.push(`<text x="${L - 60}" y="62" font-size="${fsN}" fill="${C.sub}">1997 年 7 月 1 日 = 100；纵轴为对数刻度，同样的高度代表同样的倍数；线越高，本币越不值钱</text>`);
  }
  // 网格与纵轴
  for (const tk of YT) {
    const y = Y(tk.v);
    const strong = tk.v === 100;
    o.push(`<line x1="${L}" y1="${f1(y)}" x2="${R}" y2="${f1(y)}" stroke="${strong ? C.sub : C.rule}" stroke-width="${strong ? 1.2 : 1}"/>`);
    o.push(`<text x="${L - 10}" y="${f1(y + fsS * 0.35)}" font-size="${fsS}" fill="${C.sub}" text-anchor="end">${tk.v}</text>`);
    if (tk.note && !m) o.push(`<text x="${L + 12}" y="${f1(y - 6)}" font-size="16" fill="${C.sub}" opacity="0.85">${tk.note}</text>`);
  }
  if (m) {
    // 窄屏只保留两条最要紧的说明
    o.push(`<text x="${L + 8}" y="${f1(Y(200) - 8)}" font-size="22" fill="${C.sub}">200：只值原来的一半</text>`);
    o.push(`<text x="${L + 8}" y="${f1(Y(500) - 8)}" font-size="22" fill="${C.sub}">500：剩五分之一</text>`);
  }
  // 月份
  MONTHS.forEach((ms, i) => {
    const x = X(t(ms));
    o.push(`<line x1="${f1(x)}" y1="${bot}" x2="${f1(x)}" y2="${bot + 7}" stroke="${C.sub}" stroke-width="1"/>`);
    const lab = i === 6 ? (m ? '1月' : '1998年1月') : (i === 0 && !m ? '1997年7月' : `${7 + i}月`);
    o.push(`<text x="${f1(x + 4)}" y="${bot + (m ? 34 : 30)}" font-size="${fsS}" fill="${C.sub}">${lab}</text>`);
    if (m && i === 0) o.push(`<text x="${f1(x + 4)}" y="${bot + 62}" font-size="${fsS}" fill="${C.sub}">1997</text>`);
    if (m && i === 6) o.push(`<text x="${f1(x + 4)}" y="${bot + 62}" font-size="${fsS}" fill="${C.sub}">1998</text>`);
  });
  o.push(`<line x1="${L}" y1="${bot}" x2="${R}" y2="${bot}" stroke="${C.sub}" stroke-width="1"/>`);
  // 事件
  EVENTS.forEach((e, i) => {
    const x = f1(X(t(e.d)));
    if (m) {
      const cy = top - (e.n % 2 ? 68 : 28);
      o.push(`<line x1="${x}" y1="${cy + 15}" x2="${x}" y2="${bot}" stroke="${C.sub}" stroke-width="1" stroke-dasharray="3 4" opacity="0.7"/>`);
      o.push(`<circle cx="${x}" cy="${cy}" r="17" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/>`);
      o.push(`<text x="${x}" y="${cy + 7.5}" font-size="22" font-weight="700" fill="${C.ink}" text-anchor="middle">${e.n}</text>`);
    } else {
      const rowY = 104 + [0, 0, 0, 1, 2, 3][i] * 28;
      o.push(`<line x1="${x}" y1="${rowY - 14}" x2="${x}" y2="${bot}" stroke="${C.sub}" stroke-width="1" stroke-dasharray="3 4" opacity="0.7"/>`);
      o.push(`<text x="${f1(+x + 6)}" y="${rowY}" font-size="${fsS}" fill="${C.ink}"><tspan font-weight="700">${e.label}</tspan> ${e.what}</text>`);
    }
  });
  // 折线
  for (const s of SERIES) {
    const d = s.pts.map((p, i) => `${i ? 'L' : 'M'}${f1(X(p.t))} ${f1(Y(p.v))}`).join('');
    o.push(`<path d="${d}" fill="none" stroke="${s.color}" stroke-width="${m ? 3 : 2.4}" stroke-linejoin="round" stroke-linecap="round"/>`);
    const last = s.pts[s.pts.length - 1];
    o.push(`<text x="${f1(X(last.t) + 10)}" y="${f1(Y(last.v) + fz * 0.35)}" font-size="${fz}" font-weight="700" fill="${s.color}">${s.name}</text>`);
  }
  // 窄屏：事件列表
  if (m) {
    let y = bot + 120;
    for (const e of EVENTS) {
      o.push(`<circle cx="40" cy="${y - 8}" r="17" fill="#fff" stroke="${C.ink}" stroke-width="1.5"/>`);
      o.push(`<text x="40" y="${y}" font-size="22" font-weight="700" fill="${C.ink}" text-anchor="middle">${e.n}</text>`);
      o.push(`<text x="70" y="${y}" font-size="${fz}" fill="${C.ink}"><tspan font-weight="700">${e.label}</tspan>  ${e.what}</text>`);
      y += 58;
    }
  }
  o.push('</svg>');
  return o.join('\n') + '\n';
}

function reserves(m) {
  const o = [];
  const id = m ? 'rsm' : 'rs';
  const hatch = `<defs><pattern id="${id}-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#ECE8F7"/><line x1="0" y1="0" x2="0" y2="12" stroke="${C.violet}" stroke-width="2.2" opacity="0.28"/></pattern></defs>`;
  if (!m) {
    const W = 1160, H = 440, L = 70, R = 1090, y0 = 160, y1 = 280, split = 790;
    o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}-t">`);
    o.push(`<title id="${id}-t">韩国 1997 年 12 月初的外汇储备：公布的数字和能动用的部分（示意，不按比例）</title>`);
    o.push(hatch);
    o.push(`<text x="${L}" y="34" font-size="20" font-weight="700" fill="${C.ink}">韩国，1997 年 12 月初</text>`);
    o.push(`<text x="${L}" y="62" font-size="16" fill="${C.sub}">示意图，方块大小不按比例</text>`);
    // 上方括号：公布的储备
    o.push(`<path d="M${L} 140 V128 H${R} V140" fill="none" stroke="${C.ink}" stroke-width="1.5"/>`);
    o.push(`<line x1="${(L + R) / 2}" y1="128" x2="${(L + R) / 2}" y2="118" stroke="${C.ink}" stroke-width="1.5"/>`);
    o.push(`<text x="${(L + R) / 2}" y="106" font-size="18" fill="${C.ink}" text-anchor="middle">公布的官方外汇储备　<tspan font-weight="700">约 240 亿美元</tspan></text>`);
    // 两块
    o.push(`<rect x="${L}" y="${y0}" width="${split - L}" height="${y1 - y0}" fill="url(#${id}-hatch)"/>`);
    o.push(`<rect x="${split}" y="${y0}" width="${R - split}" height="${y1 - y0}" fill="${C.lime}"/>`);
    // 虚线边界（盖住实线）
    o.push(`<rect x="${L}" y="${y0}" width="${R - L}" height="${y1 - y0}" fill="none" stroke="${C.ink}" stroke-width="1.5"/>`);
    o.push(`<line x1="${split}" y1="${y0 - 14}" x2="${split}" y2="${y1 + 14}" stroke="${C.ink}" stroke-width="1.8" stroke-dasharray="6 5"/>`);
    const cx1 = (L + split) / 2, cx2 = (split + R) / 2;
    o.push(`<text x="${cx1}" y="${y0 + 52}" font-size="18" font-weight="700" fill="${C.ink}" text-anchor="middle">存在本国银行海外分行、取不回来的部分</text>`);
    o.push(`<text x="${cx1}" y="${y0 + 82}" font-size="18" fill="${C.ink}" text-anchor="middle">（及其他难以动用的资产）</text>`);
    o.push(`<text x="${cx2}" y="${y0 + 52}" font-size="18" font-weight="700" fill="${C.ink}" text-anchor="middle">可动用储备</text>`);
    o.push(`<text x="${cx2}" y="${y0 + 82}" font-size="18" fill="${C.ink}" text-anchor="middle">约 60 亿美元</text>`);
    // 下方说明
    o.push(`<text x="${cx1}" y="${y1 + 40}" font-size="18" fill="${C.sub}" text-anchor="middle">这些分行自己正被债主追着还钱，</text>`);
    o.push(`<text x="${cx1}" y="${y1 + 66}" font-size="18" fill="${C.sub}" text-anchor="middle">储备存进去，就取不出来了</text>`);
    o.push(`<text x="${split + 12}" y="${y1 + 40}" font-size="18" fill="${C.sub}">虚线：边界只是约数</text>`);
    o.push(`<text x="${split + 12}" y="${y1 + 66}" font-size="16" fill="${C.sub}">基金组织不同文件的估计</text>`);
    o.push(`<text x="${split + 12}" y="${y1 + 90}" font-size="16" fill="${C.sub}">约 60 亿到 110 亿美元，</text>`);
    o.push(`<text x="${split + 12}" y="${y1 + 114}" font-size="16" fill="${C.sub}">因时点和口径而异</text>`);
    o.push('</svg>');
  } else {
    const W = 640, H = 790, L = 24, R = 616, y0 = 170, ys = 470, y1 = 600;
    o.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="${id}-t">`);
    o.push(`<title id="${id}-t">韩国 1997 年 12 月初的外汇储备：公布的数字和能动用的部分（示意，不按比例）</title>`);
    o.push(hatch);
    o.push(`<text x="${L}" y="40" font-size="24" font-weight="700" fill="${C.ink}">韩国，1997 年 12 月初</text>`);
    o.push(`<text x="${L}" y="74" font-size="22" fill="${C.sub}">示意图，方块大小不按比例</text>`);
    o.push(`<text x="${L}" y="128" font-size="22" fill="${C.ink}">公布的官方外汇储备</text>`);
    o.push(`<text x="${L}" y="156" font-size="24" font-weight="700" fill="${C.ink}">约 240 亿美元</text>`);
    o.push(`<rect x="${L}" y="${y0}" width="${R - L}" height="${ys - y0}" fill="url(#${id}-hatch)"/>`);
    o.push(`<rect x="${L}" y="${ys}" width="${R - L}" height="${y1 - ys}" fill="${C.lime}"/>`);
    o.push(`<rect x="${L}" y="${y0}" width="${R - L}" height="${y1 - y0}" fill="none" stroke="${C.ink}" stroke-width="1.5"/>`);
    o.push(`<line x1="${L - 10}" y1="${ys}" x2="${R + 10}" y2="${ys}" stroke="${C.ink}" stroke-width="2" stroke-dasharray="7 6"/>`);
    const cx = (L + R) / 2;
    o.push(`<text x="${cx}" y="${y0 + 90}" font-size="24" font-weight="700" fill="${C.ink}" text-anchor="middle">存在本国银行海外分行、</text>`);
    o.push(`<text x="${cx}" y="${y0 + 124}" font-size="24" font-weight="700" fill="${C.ink}" text-anchor="middle">取不回来的部分</text>`);
    o.push(`<text x="${cx}" y="${y0 + 158}" font-size="22" fill="${C.ink}" text-anchor="middle">（及其他难以动用的资产）</text>`);
    o.push(`<text x="${cx}" y="${y0 + 214}" font-size="22" fill="${C.sub}" text-anchor="middle">分行自己正被债主追着还钱，</text>`);
    o.push(`<text x="${cx}" y="${y0 + 244}" font-size="22" fill="${C.sub}" text-anchor="middle">储备存进去，就取不出来了</text>`);
    o.push(`<text x="${cx}" y="${ys + 54}" font-size="24" font-weight="700" fill="${C.ink}" text-anchor="middle">可动用储备</text>`);
    o.push(`<text x="${cx}" y="${ys + 94}" font-size="24" fill="${C.ink}" text-anchor="middle">约 60 亿美元</text>`);
    o.push(`<text x="${L}" y="${y1 + 50}" font-size="22" fill="${C.sub}">虚线：边界只是约数</text>`);
    o.push(`<text x="${L}" y="${y1 + 84}" font-size="22" fill="${C.sub}">基金组织不同文件的估计，</text>`);
    o.push(`<text x="${L}" y="${y1 + 118}" font-size="22" fill="${C.sub}">约 60 亿到 110 亿美元，</text>`);
    o.push(`<text x="${L}" y="${y1 + 152}" font-size="22" fill="${C.sub}">因时点和口径而异</text>`);
    o.push('</svg>');
  }
  return o.join('\n') + '\n';
}

const out = {
  'fig-rates.svg': rates(false), 'fig-rates-m.svg': rates(true),
  'fig-reserves.svg': reserves(false), 'fig-reserves-m.svg': reserves(true),
};
for (const [f, s] of Object.entries(out)) fs.writeFileSync(path.join(OUT, f), s, 'utf8');

// 便于核对的摘要
for (const s of SERIES) {
  const mx = s.pts.reduce((a, b) => (b.v > a.v ? b : a));
  const last = s.pts[s.pts.length - 1];
  console.log(`${s.name}: ${s.pts.length} 个观测；最高 ${mx.v.toFixed(1)}（${mx.date}）；末值 ${last.v.toFixed(1)}（${last.date}）`);
}
console.log('写出：', Object.keys(out).join(', '));
