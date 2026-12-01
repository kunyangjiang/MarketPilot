/* S10-03 的数字：全部是教学假设或模型结果，与课文和本课的数值核验脚本用同样的公式。图上的数字都由这里算出
 * 记号：净 gamma Γ（股每美元，买入为正）；价格冲击 λ = 每 1,000 股 $0.10；循环增益 g = −λΓ；外来买卖 Q 单独造成的变动 s = λQ
 * 最终变动 x = s ÷ (1 − g)（g < 1）；做市商合计交易 −Γx 股（正为买入）
 * 图 2：期权定价常用模型，行权价 $50，波动率 40%，利率 0，无股息；每张合约 100 股
 * 这个文件也由 lessons/S10-03/页面配置/config.js 在 Node 里用 vm 读取，生成默认画面与表格 */
(function () {
  'use strict';
  const D = {
    LAM: 0.0001, GPER: 4, K: 50, SIG: 0.4, DAYS: [90, 30, 5], N: 1250,
    G_MIN: -10000, G_MAX: 8000, G_STEP: 1000, G0: 5000,
    Q_MIN: -20000, Q_MAX: 20000, Q_STEP: 5000, Q0: 10000,
    // 开场：同一家做市商两周的账（张数，买入为正）
    BOOK: [
      { wk: '第一周', who: '来卖备兑看涨的人多', call: 2000, put: -750 },
      { wk: '第二周', who: '来买保险的人多', call: 750, put: -2000 }
    ]
  };
  const MINUS = '−';
  /* 整数股数，千分位，负号用 − */
  const num = n => { const v = Math.round(Math.abs(n)); return (n < 0 && v ? MINUS : '') + String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  const snum = n => (Math.round(n) > 0 ? '+' : '') + num(n);
  const exact2 = x => Math.abs(x * 100 - Math.round(x * 100)) < 1e-9;
  /* 金额：dp 位小数；sign 为真时正数带 + */
  const usd = (x, dp, sign) => { dp = dp == null ? 2 : dp; const r = Math.abs(x).toFixed(dp); const z = +r === 0; return (x < 0 && !z ? MINUS : sign && x > 0 && !z ? '+' : '') + '$' + r; };
  /* 增益：带符号；不给 dp 时最多两位小数、去掉末尾的 0 */
  const gtxt = (g, dp) => { const r = dp == null ? String(+Math.abs(g).toFixed(2)) : Math.abs(g).toFixed(dp); return +r === 0 ? '0' : (g < 0 ? MINUS : '+') + r; };
  Object.assign(D, { MINUS, num, snum, usd, gtxt, exact2 });

  /* ---------- 图 1：对冲循环 ---------- */
  D.loop = function (G, Q) {
    const s = D.LAM * Q, g = -D.LAM * G;
    const stops = g >= 1 - 1e-12;
    const rounds = stops ? 4 : 8;   // 增益为 1 时画前 5 轮（第 0 到第 4 轮）
    const path = [s], trades = [];
    let inc = s, cum = s;
    for (let k = 1; k <= rounds; k++) { trades.push(-G * inc); inc = g * inc; cum += inc; path.push(cum); }
    const x = stops ? NaN : s / (1 - g);
    return { G, Q, s, g, stops, path, trades, x, mult: stops ? NaN : 1 / (1 - g), total: stops ? NaN : -G * x };
  };
  D.fb = r => r.G === 0 ? '没有对冲交易' : r.g < 0 ? '负反馈' : '正反馈';
  D.trade = (n, verb) => { const v = Math.round(Math.abs(n)); if (!v) return '不交易'; return (n > 0 ? (verb ? '买入 ' : '买 ') : (verb ? '卖出 ' : '卖 ')) + num(v) + (verb ? ' 股' : ''); };
  /* 读数文字 */
  D.out1 = function (r) {
    const o = { s: usd(r.s, 2, true), g: gtxt(r.g) + ' · ' + D.fb(r) };
    if (r.Q === 0) { o.x = '$0.00'; o.m = r.stops ? '—' : (exact2(r.mult) ? r.mult.toFixed(2).replace(/\.?0+$/, '') : '约 ' + r.mult.toFixed(2)); o.t = '不交易'; o.say = '没有外来买卖：价格不动，做市商也不用交易'; return o; }
    if (r.stops) {
      o.x = '不会自己停下'; o.m = '—'; o.t = '每轮' + D.trade(r.trades[0], true);
      o.say = '增益等于 1：做市商每一轮' + (r.Q > 0 ? '买' : '卖') + '的，正好又把价格' + (r.Q > 0 ? '推高 ' : '压低 ') + usd(Math.abs(r.s)) + '。按这条规则不会自己停下，要靠中断条件';
      return o;
    }
    o.x = (exact2(r.x) ? '' : '约 ') + usd(r.x, 2, true);
    o.m = exact2(r.mult) ? r.mult.toFixed(2).replace(/\.?0+$/, '') : '约 ' + r.mult.toFixed(2);
    o.t = r.G === 0 ? '不交易' : D.trade(r.total, true).replace(/^(买入|卖出) /, (m, v) => v + (Math.abs(r.total - Math.round(r.total)) < 1e-6 ? ' ' : '约 '));
    if (r.G === 0) o.say = '没有对冲交易：最终变动就是外来买卖单独造成的 ' + usd(r.s, 2, true);
    else if (r.g < 0) o.say = '负反馈：做市商逆着价格交易，最终变动只有单独变动的' + (o.m[0] === '约' ? '' : ' ') + o.m + ' 倍';
    else o.say = '正反馈：做市商顺着价格交易，最终变动是单独变动的' + (o.m[0] === '约' ? '' : ' ') + o.m + ' 倍';
    return o;
  };

  /* 图 1 的轨迹（SVG 字符串）。narrow：手机版，不在图里标每轮的股数 */
  D.svg1 = function (r, narrow) {
    const f = n => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '');
    const W = narrow ? 340 : 640, L = narrow ? 50 : 64, R = W - (narrow ? 8 : 12), T = 32;
    const B = narrow ? 226 : 230, H = narrow ? 256 : 300, gut = narrow ? 64 : 104, Bp = B - 16;
    const x = k => L + 16 + k / 8 * (R - gut - L - 16);
    const vals = r.path.concat(r.stops || r.Q === 0 ? [] : [r.x], r.stops ? [r.path[r.path.length - 1] + r.s * 1.2] : [], [0]);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi - lo < 1e-9) { lo = -1; hi = 1; }
    const steps = [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10];
    const st = steps.find(s => (Math.ceil(hi / s - 1e-9) - Math.floor(lo / s + 1e-9)) <= 5) || 10;
    lo = Math.floor(lo / st + 1e-9) * st; hi = Math.ceil(hi / st - 1e-9) * st;
    if (hi === lo) hi = lo + st;
    const y = v => Bp - (v - lo) / (hi - lo) * (Bp - T);
    const g = [];
    for (let v = lo; v <= hi + 1e-9; v += st) {
      const vv = Math.round(v * 1000) / 1000;
      g.push(`<line class="${vv === 0 ? 'zero' : 'grid'}" x1="${L}" x2="${R}" y1="${f(y(vv))}" y2="${f(y(vv))}"/>`);
      g.push(`<text class="tk" x="${L - 7}" y="${f(y(vv) + 4)}" text-anchor="end">${vv === 0 ? '$0' : usd(vv, st < 1 ? 2 : 0, true)}</text>`);
    }
    if (!narrow) g.push(`<text class="ax" x="${L - 7}" y="14" text-anchor="end">累计变动</text>`);
    // 横轴：第 0 轮是外来买卖
    for (let k = 0; k <= 8; k++) g.push(`<text class="tk" x="${f(x(k))}" y="${B + 17}" text-anchor="middle">${k === 0 ? (r.Q < 0 ? '卖单' : '买单') : k}</text>`);
    g.push(`<text class="ax" x="${R}" y="${B + 17}" text-anchor="end">${narrow ? '轮' : '对冲第几轮'}</text>`);
    // 最终变动
    const n = r.path.length;
    if (!r.stops && r.Q !== 0) {
      const yx = y(r.x);
      g.push(`<line class="fin" x1="${L}" x2="${R}" y1="${f(yx)}" y2="${f(yx)}"/>`);
      const ly = yx + (r.x >= 0 ? -7 : 15);
      g.push(`<text class="fl" x="${R}" y="${f(ly)}" text-anchor="end">${narrow ? '' : '最终 '}${(exact2(r.x) ? '' : '约 ') + usd(r.x, 2, true)}</text>`);
    }
    // 轨迹
    g.push(`<polyline class="pl" points="${r.path.map((v, k) => f(x(k)) + ',' + f(y(v))).join(' ')}"/>`);
    if (r.stops && r.Q !== 0) {
      const xa = x(n - 1), ya = y(r.path[n - 1]), d = r.Q > 0 ? -1 : 1;
      g.push(`<path class="go" d="M${f(xa + 6)} ${f(ya + d * 6)}L${f(xa + 40)} ${f(ya + d * 30)}"/>`);
      g.push(`<text class="fl" x="${f(Math.min(R, xa + 44))}" y="${f(ya + d * 34 + (d > 0 ? 12 : 0))}" text-anchor="${narrow ? 'end' : 'start'}">${narrow ? '不会自己停' : '不会自己停下'}</text>`);
    }
    r.path.forEach((v, k) => g.push(`<circle class="pt${k === 0 ? ' p0' : ''}" cx="${f(x(k))}" cy="${f(y(v))}" r="${k === 0 ? 6 : 4.5}"/>`));
    // 第 0 轮的读数
    // 标在下一个点所在方向的另一侧，免得压在折线上
    if (r.Q !== 0) { const up = r.path[1] > r.path[0] + 1e-12 ? false : r.path[1] < r.path[0] - 1e-12 ? true : r.s > 0;
      g.push(`<text class="pv" x="${f(x(0) + 10)}" y="${f(y(r.s) + (up ? -9 : 18))}">${usd(r.s, 2, true)}</text>`); }
    // 每轮做市商的买卖（宽版）
    if (!narrow && r.Q !== 0 && r.G !== 0) {
      r.trades.forEach((t, i) => {
        const k = i + 1, v = Math.round(Math.abs(t));
        g.push(`<text class="tv ${t > 0 ? 'b' : 's'}" x="${f(x(k))}" y="${B + 42}" text-anchor="middle">${t > 0 ? '买' : '卖'}</text>`);
        g.push(`<text class="tn" x="${f(x(k))}" y="${B + 58}" text-anchor="middle">${num(v)}</text>`);
      });
      g.push(`<text class="ax" x="${L - 7}" y="${B + 50}" text-anchor="end">做市商</text>`);
    }
    return `<svg class="${narrow ? 'f1n' : 'f1w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
  };
  /* 手机版每轮买卖的列表 */
  D.rounds1 = r => (r.Q === 0 || r.G === 0) ? '' : r.trades.map((t, i) => `<li><b>${i + 1}</b>${D.trade(t, true)}<span>${usd(r.path[i + 1], 2, true)}</span></li>`).join('');
  D.sr1 = r => {
    const o = D.out1(r);
    return `做市商的净 gamma ${snum(r.G)} 股每美元，外来${r.Q < 0 ? '卖出' : '买入'} ${num(Math.abs(r.Q))} 股。单独造成的变动 ${o.s}，循环增益 ${o.g}，最终变动 ${o.x}，做市商合计 ${o.t}`;
  };

  /* ---------- 图 2：期权定价常用模型 ---------- */
  const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
  const Ncdf = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)); const y = 1 - phi(x) * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x >= 0 ? y : 1 - y; };
  D.gam = (S, days) => { const T = days / 365, v = D.SIG * Math.sqrt(T); const d1 = (Math.log(S / D.K) + D.SIG * D.SIG * T / 2) / v; return 100 * phi(d1) / (S * v); };
  D.call = (S, days) => { const T = days / 365, v = D.SIG * Math.sqrt(T); const d1 = (Math.log(S / D.K) + D.SIG * D.SIG * T / 2) / v; return S * Ncdf(d1) - D.K * Ncdf(d1 - v); };
  D.gain = (S, days, side) => -D.LAM * side * D.N * D.gam(S, days);   // side：+1 净多，−1 净空
  /* 净空时增益超过 1 的区间（没有则为 null） */
  D.zone = function (days) {
    const fz = S => D.LAM * D.N * D.gam(S, days) - 1;
    let pk = 40, best = -1;
    for (let S = 40; S <= 60; S += 0.05) { const v = fz(S); if (v > best) { best = v; pk = S; } }
    if (best <= 0) return null;
    const bis = (a, b) => { for (let i = 0; i < 100; i++) { const m = (a + b) / 2; (fz(a) * fz(m) <= 0) ? b = m : a = m; } return (a + b) / 2; };
    return [bis(40, pk), bis(pk, 60)];
  };
  D.MODES = [{ k: 'g', lab: '每张合约的 gamma' }, { k: 'L', lab: '增益：净多 1,250 张' }, { k: 'S', lab: '增益：净空 1,250 张' }];
  /* 读数：$45、$50、$55 三处 */
  D.read2 = function (days, mode) {
    return [45, 50, 55].map(S => {
      const gm = D.gam(S, days);
      if (mode === 'g') return { S, v: gm.toFixed(1) + ' 股', sub: '每张合约' };
      const side = mode === 'L' ? 1 : -1, g = D.gain(S, days, side), G = side * D.N * gm;
      const sub = '净 gamma ' + snum(Math.round(G));
      if (g >= 1) return { S, v: gtxt(g, 2), sub, note: '推得更远' };
      return { S, v: gtxt(g, 2), sub, note: '乘数 ' + (1 / (1 - g)).toFixed(2) };
    });
  };
  D.svg2 = function (days, mode, narrow) {
    const f = n => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '');
    const W = narrow ? 340 : 640, L = narrow ? 40 : 58, R = W - (narrow ? 10 : 18);
    const T1 = 26, B1 = narrow ? 170 : 190, T2 = B1 + 58, B2 = T2 + (narrow ? 160 : 180), H = B2 + 30;
    const x = S => L + (S - 40) / 20 * (R - L);
    const g = [];
    const curve = (fn, a, b) => { const p = []; for (let S = a; S <= b + 1e-9; S += 0.25) p.push(f(x(S)) + ',' + f(fn(S))); return p.join(' '); };
    // 上栏：价值
    const y1 = v => B1 - v / 12 * (B1 - T1);
    [0, 4, 8, 12].forEach(v => { g.push(`<line class="${v ? 'grid' : 'zero'}" x1="${L}" x2="${R}" y1="${f(y1(v))}" y2="${f(y1(v))}"/><text class="tk" x="${L - 6}" y="${f(y1(v) + 4)}" text-anchor="end">$${v}</text>`); });
    g.push(`<text class="ph" x="${L}" y="${T1 - 10}">看涨期权的价值</text>`);
    const kx = x(D.K);
    g.push(`<line class="kl" x1="${f(kx)}" x2="${f(kx)}" y1="${T1}" y2="${B1}"/>`);
    g.push(`<line class="kl" x1="${f(kx)}" x2="${f(kx)}" y1="${T2}" y2="${B2}"/>`);
    g.push(`<text class="kt" x="${f(kx + 5)}" y="${T1 + 10}">行权价 $50</text>`);
    D.DAYS.filter(d => d !== days).forEach(d => g.push(`<polyline class="vo" points="${curve(S => y1(D.call(S, d)), 40, 60)}"/>`));
    g.push(`<polyline class="pay" points="${f(x(40))},${f(y1(0))} ${f(kx)},${f(y1(0))} ${f(x(60))},${f(y1(10))}"/>`);
    g.push(`<polyline class="vc" points="${curve(S => y1(D.call(S, days)), 40, 60)}"/>`);
    g.push(`<text class="pl2" x="${f(x(narrow ? 51.2 : 52))}" y="${f(y1(narrow ? 0.2 : 0.35) - 6)}">到期价值</text>`);
    g.push(`<text class="cl" x="${f(x(43.5))}" y="${f(y1(D.call(43.5, days)) - 9)}" text-anchor="middle">离到期 ${days} 天</text>`);
    // 下栏
    let y2, lo, hi, ticks, fn, title;
    if (mode === 'g') { lo = 0; hi = 20; ticks = [0, 5, 10, 15, 20]; fn = (S, d) => D.gam(S, d); title = '每张合约的 gamma（股每美元）'; }
    else if (mode === 'L') { lo = -2.5; hi = 0.5; ticks = [-2, -1, 0]; fn = (S, d) => D.gain(S, d, 1); title = '循环增益：做市商净多 1,250 张'; }
    else { lo = -0.5; hi = 2.5; ticks = [0, 1, 2]; fn = (S, d) => D.gain(S, d, -1); title = '循环增益：做市商净空 1,250 张'; }
    y2 = v => B2 - (v - lo) / (hi - lo) * (B2 - T2);
    g.push(`<text class="ph" x="${L}" y="${T2 - 10}">${title}</text>`);
    let zone = null;
    if (mode === 'S') {
      zone = D.zone(days);
      if (zone) {
        g.push(`<rect class="zn" x="${f(x(zone[0]))}" y="${T2}" width="${f(x(zone[1]) - x(zone[0]))}" height="${f(B2 - T2)}"/>`);
        g.push(`<text class="znl" x="${f(x(zone[1]) + 6)}" y="${f(y2(2.15))}">${narrow ? '增益 &gt; 1' : '增益超过 1'}</text>`);
        g.push(`<text class="znl s" x="${f(x(zone[1]) + 6)}" y="${f(y2(2.15) + 16)}">${usd(zone[0], 1)}–${usd(zone[1], 1)}</text>`);
      }
    }
    ticks.forEach(v => { g.push(`<line class="${v === 0 ? 'zero' : 'grid'}" x1="${L}" x2="${R}" y1="${f(y2(v))}" y2="${f(y2(v))}"/><text class="tk" x="${L - 6}" y="${f(y2(v) + 4)}" text-anchor="end">${mode === 'g' ? v : (v > 0 ? '+' : v < 0 ? MINUS : '') + Math.abs(v)}</text>`); });
    if (mode === 'S') g.push(`<line class="one" x1="${L}" x2="${R}" y1="${f(y2(1))}" y2="${f(y2(1))}"/><text class="onel" x="${f(x(40) + 4)}" y="${f(y2(1) - 5)}">增益 = 1</text>`);
    D.DAYS.filter(d => d !== days).forEach(d => g.push(`<polyline class="go2 d${d}" points="${curve(S => y2(fn(S, d)), 40, 60)}"/>`));
    g.push(`<polyline class="gc" points="${curve(S => y2(fn(S, days)), 40, 60)}"/>`);
    // 标出当前曲线的最高（或最低）点
    let pS = 40, pv = fn(40, days);
    for (let S = 40; S <= 60; S += 0.25) { const v = fn(S, days); if (Math.abs(v) > Math.abs(pv)) { pv = v; pS = S; } }
    const py = y2(pv), up = mode !== 'L';
    g.push(`<text class="cl" x="${f(x(pS) + (days === 5 ? 8 : 0))}" y="${f(py + (up ? -8 : 17))}" text-anchor="${days === 5 ? 'start' : 'middle'}">${days} 天</text>`);
    for (const S of [40, 45, 50, 55, 60]) g.push(`<text class="tk" x="${f(x(S))}" y="${B2 + 18}" text-anchor="${S === 40 ? 'start' : S === 60 ? 'end' : 'middle'}">$${S}</text>`);
    return `<svg class="${narrow ? 'f2n' : 'f2w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
  };
  D.sr2 = function (days, mode) {
    const rd = D.read2(days, mode);
    const m = D.MODES.find(o => o.k === mode).lab;
    const z = mode === 'S' ? D.zone(days) : null;
    return `离到期 ${days} 天，下栏是「${m}」：` + rd.map(o => `股价 $${o.S} 时 ${o.v}${o.note ? '（' + o.note + '）' : ''}`).join('，') + (mode === 'S' ? (z ? `；增益超过 1 的区域约为 ${usd(z[0], 1)} 到 ${usd(z[1], 1)}` : '；增益处处低于 1') : '');
  };

  window.S1003Data = D;
})();
