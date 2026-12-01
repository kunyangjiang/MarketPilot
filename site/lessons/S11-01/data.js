/* S11-01 的数字：全部是本课的教学假设，与课文和本课的数值核验脚本用同样的公式。图上的数字都由这里算出
 * 平均回报 = 五年算术平均；波动率 = 五年回报的样本标准差（除以 n − 1）；夏普比率 =（平均回报 − 4%）÷ 波动率
 * 最大回撤：按每年年末净值，从此前最高点（起点 1 计入）到之后最低点的最大跌幅；五年后财富 = $10,000 × Π(1 + r)
 * 杠杆 L 下每年的回报 = L × 基金乙 + (1 − L) × c；L ≤ 1 时 c = 4%（国库券），L > 1 时 c = 借钱的利率
 * 这个文件也由 lessons/S11-01/页面配置/config.js 在 Node 里用 vm 读取，生成默认画面与表格 */
(function () {
  'use strict';
  const RF = 4;
  const J = [30, -32, 40, 12, 20], Y = [14, -2, 16, 8, 9], I = [18, -14, 24, 10, 12];
  const I2 = I.map(x => 2 * x - RF);
  const D = {
    RF, J, Y, I, I2,
    LS: [0, 0.5, 1, 1.5, 2, 2.5, 3], L0: 1, RATES: [4, 6], RATE0: 4,
    // 开场：$10,000 自有 + $10,000 按 4% 借来，全部买大盘指数基金；指数基金去年连股息涨 12%
    HERO: { own: 10000, loan: 10000, idx: 12, rate: 4 }
  };
  const MINUS = '−';
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  const sd = a => { const m = mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)); };
  const sharpe = a => (mean(a) - RF) / sd(a);
  const grow = a => a.reduce((p, x) => p * (1 + x / 100), 1);
  const mdd = a => { let v = 1, pk = 1, d = 0; for (const x of a) { v *= 1 + x / 100; pk = Math.max(pk, v); d = Math.max(d, 1 - v / pk); } return d * 100; };
  const lev = (L, b) => Y.map(x => L * x + (1 - L) * (L > 1 ? b : RF));
  /* 往前 k 年的每年复利增长（%），截至最后一年 */
  const geo = (a, k) => (grow(a.slice(a.length - k)) ** (1 / k) - 1) * 100;

  /* 格式：去掉末尾的 .0；负号用 − */
  const r1 = x => Math.round(x * 10) / 10;
  const n1 = x => { const v = r1(x); return (v < 0 ? MINUS : '') + String(Math.abs(v)); };
  const pct = x => n1(x) + '%';
  const spct = x => (r1(x) > 0 ? '+' : '') + pct(x);
  const f1 = x => (x < 0 ? MINUS : '') + Math.abs(r1(x)).toFixed(1);
  const comma = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const usd = n => '$' + comma(n);
  const lx = L => String(L) + ' 倍';
  Object.assign(D, { MINUS, mean, sd, sharpe, grow, mdd, lev, geo, r1, n1, pct, spct, f1, comma, usd, lx });

  /* 一组回报的读数 */
  D.stat = function (a) {
    const v = sd(a), z = v < 1e-9;
    return { a, m: mean(a), v: z ? 0 : v, s: z ? null : sharpe(a), d: mdd(a), w: grow(a) * 10000 };
  };
  D.txt = function (st) {
    return {
      yrs: st.a.map(spct).join('　'), m: pct(st.m), v: st.v === 0 ? '0' : pct(st.v),
      s: st.s === null ? '—' : st.s.toFixed(2), d: st.d < 1e-9 ? '0' : Math.round(st.d) + '%', w: '约 ' + usd(st.w)
    };
  };
  D.FIX = [
    { k: 'jia', name: '基金甲', short: '基金甲', st: D.stat(J) },
    { k: 'idx', name: '大盘', short: '大盘', st: D.stat(I) },
    { k: 'i2', name: '借一倍钱买大盘', short: '借一倍买大盘', st: D.stat(I2) }
  ];
  D.JIA = D.FIX[0].st;

  /* 图 1 的读数与一句话 */
  D.out1 = function (L, rate) {
    const st = D.stat(lev(L, rate)), t = D.txt(st), J0 = D.JIA;
    let say;
    if (L === 0) say = '杠杆 0 倍：钱全部放在国库券里，每年 4%，没有波动，夏普比率无从算起';
    else {
      say = '杠杆 ' + lx(L) + '：平均 ' + t.m + '，波动率 ' + t.v + '，夏普比率 ' + t.s + '，最大回撤 ' + t.d;
      if (Math.abs(st.m - J0.m) < 1e-9) say += '。平均和基金甲一样，波动率只有它的一半左右';
      else if (st.m > J0.m && st.v < J0.v) say += '。平均高过基金甲，波动率仍比它小';
      if (L > 1 && rate > RF) say += '。借钱的利率是 ' + rate + '%，杠杆越高，夏普比率降得越多';
      if (L < 1) say += '。还有 ' + (1 - L) * 100 + '% 的钱放在国库券里';
      if (L <= 1 && rate > RF) say += '（不到 1 倍不用借钱，借钱的利率不起作用）';
    }
    return { st, t, say };
  };

  /* 图 1 的 SVG。narrow：手机版 */
  D.svg1 = function (L, rate, narrow) {
    const f = n => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '');
    const W = narrow ? 340 : 640, H = narrow ? 300 : 380;
    const X0 = narrow ? 38 : 52, X1 = W - (narrow ? 10 : 18), Y0 = H - (narrow ? 38 : 44), Y1 = 18;
    const x = v => X0 + v / 32 * (X1 - X0), y = v => Y0 - v / 20 * (Y0 - Y1);
    const g = [];
    for (let v = 0; v <= 20; v += 4) {
      g.push(`<line class="grid" x1="${X0}" x2="${X1}" y1="${f(y(v))}" y2="${f(y(v))}"/>`);
      g.push(`<text class="tk" x="${X0 - 11}" y="${f(y(v) + 4)}" text-anchor="end">${v}%</text>`);
    }
    for (let v = 0; v <= 32; v += narrow ? 8 : 4) {
      if (v) g.push(`<line class="grid" x1="${f(x(v))}" x2="${f(x(v))}" y1="${Y1}" y2="${Y0}"/>`);
      if (v) g.push(`<text class="tk" x="${f(x(v))}" y="${Y0 + 16}" text-anchor="${v === 32 ? 'end' : 'middle'}">${v}%</text>`);
    }
    g.push(`<line class="ax" x1="${X0}" x2="${X1}" y1="${Y0}" y2="${Y0}"/><line class="ax" x1="${X0}" x2="${X0}" y1="${Y1}" y2="${Y0}"/>`);
    g.push(`<text class="at" x="${X1}" y="${Y0 + (narrow ? 32 : 36)}" text-anchor="end">波动率 →</text>`);
    g.push(`<text class="at" x="${X0 + 6}" y="${Y1 + 12}">↑ 平均回报</text>`);
    // 基金乙的杠杆线
    const pts = r => D.LS.map(l => { const s = D.stat(lev(l, r)); return [s.v, s.m]; });
    const P4 = pts(RF), Pr = pts(rate);
    const path = P => 'M' + P.map(([a, b]) => f(x(a)) + ' ' + f(y(b))).join('L');
    if (rate > RF) g.push(`<path class="ghost" d="${path(P4.slice(2))}"/>`);
    g.push(`<path class="ln" d="${path(Pr)}"/>`);
    Pr.forEach(([a, b], i) => { if (i) g.push(`<circle class="tick" cx="${f(x(a))}" cy="${f(y(b))}" r="2.6"/>`); });
    const e4 = P4[P4.length - 1], er = Pr[Pr.length - 1];
    g.push(`<text class="lnl${rate > RF ? ' g' : ''}" x="${f(x(e4[0]) + 13)}" y="${f(y(e4[1]) + 4)}">${rate > RF ? '借钱 ' + RF + '% · 0.71' : narrow ? '乙的杠杆线 0.71' : '基金乙的杠杆线 · 0.71'}</text>`);
    if (rate > RF) g.push(`<text class="lnl r" x="${f(x(er[0]) + 8)}" y="${f(y(er[1]) + 16)}">${narrow ? '借钱 ' + rate + '%' : '借钱 ' + rate + '% · ' + D.stat(lev(3, rate)).s.toFixed(2)}</text>`);
    // 无风险利率
    g.push(`<rect class="rf" x="${f(x(0) - 4.5)}" y="${f(y(RF) - 4.5)}" width="9" height="9"/>`);
    g.push(`<text class="pl" x="${f(x(0) + 8)}" y="${f(y(RF) + 18)}">国库券 4%</text>`);
    // 固定点
    const lab = { jia: [0, 22, 'end'], idx: [10, 18, 'start'], i2: [0, -12, 'end'] };
    D.FIX.forEach(p => {
      const cx = x(p.st.v), cy = y(p.st.m), [dx, dy, an] = lab[p.k];
      g.push(`<circle class="fx ${p.k}" cx="${f(cx)}" cy="${f(cy)}" r="${narrow ? 5 : 6}"/>`);
      g.push(`<text class="pl" x="${f(cx + dx)}" y="${f(cy + dy)}" text-anchor="${an}">${narrow ? p.short : p.name} <tspan class="sv">${p.st.s.toFixed(2)}</tspan></text>`);
    });
    // 当前的基金乙
    const c = D.stat(lev(L, rate)), cx = x(c.v), cy = y(c.m), right = c.v < 5;
    g.push(`<circle class="cur" cx="${f(cx)}" cy="${f(cy)}" r="${narrow ? 7 : 8}"/>`);
    g.push(`<text class="cl" x="${f(cx + (right ? 12 : -12))}" y="${f(cy - (right ? 12 : 8))}" text-anchor="${right ? 'start' : 'end'}">基金乙 ${lx(L)}</text>`);
    return `<svg class="${narrow ? 'f1n' : 'f1w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
  };

  /* 图 2：换一个起点（截至最后一年，往前 k 年） */
  D.WIN = [1, 2, 3, 4, 5].map(k => {
    const a = geo(J, k), b = geo(I, k), d = r1(a) - r1(b);
    return { k, a, b, d, dt: (r1(d) >= 0 ? '+' : MINUS) + Math.abs(r1(d)).toFixed(1) };
  });

  window.S1101Data = D;
})();
