/* S11-03 的数字：只有这一份。浏览器里由 lesson.js 使用，组装时 lessons/S11-03/页面配置/config.js 用 vm 读同一个文件，生成开场、各图与表格视图
 * 全部是本课的教学假设或模拟：基金甲、大盘与小盘成长股指数五年的回报，无风险利率 4%；跟踪误差 6%；随机数与课文、数值核验脚本用同一段代码
 * 显著性水平都按双侧：10% → 1.645，5% → 1.96，1% → 2.576；想有八成把握过线时再加 0.8416 */
(function (root) {
  'use strict';
  const MINUS = '−';
  const minus = s => String(s).replace(/^-/, MINUS);
  const comma = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const r1 = x => Math.round(x * 10) / 10;
  /* 一位小数，负号用 −；sign 为真时正数带 + */
  const p1 = (x, sign) => { const v = r1(x), s = Math.abs(v).toFixed(1); return (v < 0 ? MINUS : sign && v > 0 ? '+' : '') + s; };
  // 标准正态分布函数（Abramowitz–Stegun 7.1.26）与密度
  const erf = x => { const s = Math.sign(x); x = Math.abs(x); const t = 1 / (1 + 0.3275911 * x);
    return s * (1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x)); };
  const Phi = x => 0.5 * (1 + erf(x / Math.SQRT2));
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  // 随机数：mulberry32 + Box–Muller（每对只取 cos 分支）
  function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function normals(seed, n) { const r = mulberry32(seed), out = []; while (out.length < n) { const u = r(), v = r(); out.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)); } return out; }

  const RF = 4, TE = 6, YEARS = 10, SE = TE / Math.sqrt(YEARS);

  /* ---------- 开场：十年平均会落在哪里 ---------- */
  const HERO = { skill: 2, se: SE, rev: Phi(-2 / (TE * Math.sqrt(2 / YEARS))) };   // rev ≈ 0.228：没本事的那位十年平均反而更高

  /* ---------- 图 1：把基金甲的 14% 拆开 ---------- */
  const J = [30, -32, 40, 12, 20], MKT = [18, -14, 24, 10, 12], SG = [28, -30, 42, 14, 26];
  function reg(y, x) {
    const ye = y.map(v => v - RF), xe = x.map(v => v - RF), my = mean(ye), mx = mean(xe);
    let c = 0, v = 0; for (let i = 0; i < y.length; i++) { c += (ye[i] - my) * (xe[i] - mx); v += (xe[i] - mx) ** 2; }
    const b = c / v; return { b, a: my - b * mx, prem: mx, contrib: b * mx, shadow: RF + b * mx };
  }
  const BARS = [
    Object.assign({ k: 'm', name: '用大盘配影子', short: ['用大盘', '配影子'], exp: '市场暴露的贡献' }, reg(J, MKT)),
    Object.assign({ k: 's', name: '用小盘成长股指数配影子', short: ['用小盘成长股', '指数配影子'], exp: '小盘成长股暴露的贡献' }, reg(J, SG))
  ];
  const FUND = mean(J);   // 14

  /* ---------- 图 2：要多少年 ---------- */
  const LINES = [{ v: '0.10', lab: '10%', z: 1.645 }, { v: '0.05', lab: '5%', z: 1.96 }, { v: '0.01', lab: '1%', z: 2.576 }];
  const POWERS = [{ v: 'half', lab: '一半', add: 0 }, { v: 'eight', lab: '八成', add: 0.8416 }];
  const A = { min: 0.5, max: 5, step: 0.5, d: 2 }, T = { min: 2, max: 12, step: 1, d: 6 };
  const LINE0 = '0.05', POW0 = 'half';
  const zOf = v => LINES.find(l => l.v === v).z, addOf = v => POWERS.find(p => p.v === v).add;
  const years = (a, te, z, add) => ((z + (add || 0)) * te / a) ** 2;
  const yTxt = y => y > 100 ? '100 年以上（约 ' + comma(Math.round(y)) + ' 年）' : Math.round(y) < 1 ? '不到 1 年' : '约 ' + Math.round(y) + ' 年';
  const ALPHAS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5];

  /* 曲线：在当前跟踪误差、线、把握下，年数随假设的 alpha 变化；纵轴到 100 年为止 */
  function svg2(a, te, lineV, powV, narrow) {
    const z = zOf(lineV), add = addOf(powV);
    const W = narrow ? 340 : 640, H = narrow ? 262 : 282, L = narrow ? 40 : 52, R = narrow ? 14 : 24, TP = 30, B = H - 48;
    const x = v => L + (v - 0.5) / 4.5 * (W - L - R), y = v => B - Math.min(v, 100) / 100 * (B - TP);
    const g = [];
    for (let v = 0; v <= 100; v += 20) {
      g.push(`<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/>`);
      g.push(`<text class="tk" x="${L - 7}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`);
    }
    (narrow ? [1, 2, 3, 4, 5] : ALPHAS).forEach(v => g.push(`<text class="tk" x="${x(v).toFixed(1)}" y="${B + 18}" text-anchor="middle">${v}%</text>`));
    g.push(`<text class="ax" x="${L - 7}" y="${TP - 14}" text-anchor="end">年数</text>`);
    g.push(`<text class="ax" x="${W - R}" y="${H - 6}" text-anchor="end">假设的真实 alpha（每年）</text>`);
    // 超过 100 年的部分
    const aCut = (z + add) * te / 10;          // 年数正好是 100 时的 alpha
    if (aCut > 0.5) {
      const xe = x(Math.min(aCut, 5));
      g.push(`<rect class="over" x="${L}" y="${TP - 8}" width="${(xe - L).toFixed(1)}" height="8"/>`);
      g.push(`<text class="ovl" x="${(L + 6).toFixed(1)}" y="${TP - 13}">100 年以上</text>`);
    }
    // 曲线
    const pts = [];
    for (let k = 0; k <= 450; k++) { const v = 0.5 + k / 100; if (v < aCut) continue; pts.push(x(v).toFixed(1) + ',' + y(years(v, te, z, add)).toFixed(1)); }
    if (aCut > 0.5 && aCut <= 5) pts.unshift(x(aCut).toFixed(1) + ',' + y(100).toFixed(1));
    if (pts.length > 1) g.push(`<polyline class="cv" points="${pts.join(' ')}"/>`);
    // 当前选择
    const T0 = years(a, te, z, add), cx = x(a), cy = y(T0), over = T0 > 100;
    g.push(`<line class="drop" x1="${cx.toFixed(1)}" x2="${cx.toFixed(1)}" y1="${cy.toFixed(1)}" y2="${B}"/>`);
    g.push(`<circle class="dot${over ? ' o' : ''}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6.5"/>`);
    const lab = over ? '100 年以上' : yTxt(T0), right = cx < W - (narrow ? 110 : 140);
    const ly = over ? cy + 22 : Math.max(TP + 4, cy - 12);
    g.push(`<text class="dl" x="${(cx + (right ? 11 : -11)).toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${right ? 'start' : 'end'}">${lab}</text>`);
    g.push(`<line class="base" x1="${L}" x2="${W - R}" y1="${B}" y2="${B}"/>`);
    return `<svg class="${narrow ? 'f2n' : 'f2w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
  }
  function read2(a, te, lineV, powV) {
    const z = zOf(lineV), add = addOf(powV), y = years(a, te, z, add);
    const L = LINES.find(l => l.v === lineV), P = POWERS.find(p => p.v === powV);
    return {
      y: yTxt(y),
      ir: (a / te).toFixed(2),
      line: add ? z + ' + 0.84 = ' + (z + 0.84).toFixed(2) : String(z),
      say: 'alpha ' + a + '%，跟踪误差 ' + te + '%，显著性 ' + L.lab + '，' + P.lab + '把握：' + yTxt(y)
    };
  }

  /* ---------- 图 3：一千只没有本事的基金 ---------- */
  let sim = null;
  function sim3() {
    if (sim) return sim;
    const z = normals(2026, 10000), t = [], mu = [];
    let eight = 0;
    for (let i = 0; i < 1000; i++) {
      let s = 0, c = 0;
      for (let k = 0; k < YEARS; k++) { const x = TE * z[i * YEARS + k]; s += x; if (x > 0) c++; }
      mu.push(s / YEARS); t.push(s / YEARS / SE); if (c >= 8) eight++;
    }
    const bins = [];
    for (let b = -3.5; b <= 2.5; b += 0.5) bins.push({ lo: b, n: t.filter(x => Math.floor(x / 0.5) * 0.5 === b).length });
    const cnt = f => t.filter(f).length;
    const best = mu.indexOf(Math.max(...mu));
    sim = { t, mu, bins, eight, up: cnt(x => x > 1.96), dn: cnt(x => x < -1.96), up3: cnt(x => x > 3), up1645: cnt(x => x > 1.645), up2576: cnt(x => x > 2.576),
      bestMu: mu[best], bestT: t[best], minT: Math.min(...t), expUp: 1000 * (1 - Phi(1.96)) };
    return sim;
  }

  root.S1103Data = { MINUS, minus, comma, p1, r1, mean, Phi, phi, normals, RF, TE, YEARS, SE, HERO, J, MKT, SG, BARS, FUND,
    LINES, POWERS, A, T, LINE0, POW0, zOf, addOf, years, yTxt, ALPHAS, svg2, read2, sim3 };
})(typeof window !== 'undefined' ? window : globalThis);
