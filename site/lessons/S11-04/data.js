/* S11-04 的数字。养老金计划、基金甲和图 3 的模型都是本课的假设（单位百万英镑，修正久期 20，按久期线性近似），
 * 与课文和本课的数值核验脚本一致；图 2 只放英格兰银行文件里写明的单个数字。浏览器和课程页配置都读这一份 */
(function () {
  'use strict';
  const D = {};
  D.n0 = v => String(Math.round(v));
  D.n1 = v => { const r = Math.round(v * 10) / 10; return (Object.is(r, -0) ? 0 : r).toFixed(1); };
  D.DUR = 20;
  const px = bp => 1 - D.DUR * bp * 1e-4;          // 收益率升 bp 个基点后的价格系数
  D.px = px;
  D.buf = (E, A) => E / (A * D.DUR * 1e-4);        // 收益率缓冲（基点）

  /* ---------- 图 1：养老金计划和基金甲（三步） ---------- */
  const S = 160, f = px(S);                         // 0.68
  const g0 = 200, b0 = 100, e0 = 100;
  const g1 = g0 * f, e1 = g1 - b0, call = b0 * (1 - f);
  const inj = g1 / 2 - e1, sell = g1 - 2 * e1;
  D.F1 = {
    shock: S, f,
    s1: { liab: 400, growth: 260, stake: e0, gilts: g0, pledged: b0, free: g0 - b0, repo: b0, eq: e0, lev: g0 / e0, buf: D.buf(e0, g0) },
    s2: { liab: 400 * f, growth: 260, stake: e1, gilts: g1, pledged: b0 * f, call, free: g1 - b0, repo: b0, eq: e1, lev: g1 / e1, buf: D.buf(e1, g1) },
    inj: { cash: inj, gilts: g1, repo: b0 - inj, eq: e1 + inj, growth: 260 - inj, hedge: g1 / (400 * f) },
    sell: { sold: sell, gilts: g1 - sell, repo: b0 - sell, eq: e1, hedge: (g1 - sell) / (400 * f) }
  };
  const F = D.F1;
  F.s1.assets = F.s1.growth + F.s1.stake; F.s2.assets = F.s2.growth + F.s2.stake;

  // 柱状账表。宽版左右两栏；窄版上下两栏。每根柱从下往上叠；第 3 步的两本小账放大一倍（虚框是第 2 步的 136，同一比例）
  D.svg1 = function (step, narrow) {
    const L = narrow
      ? { W: 340, k: 0.45, p1: { x: 0, yb: 244, t: 22, n: 44 }, p2: { x: 0, yb: 486, t: 290, n: 312 }, bw: 92, ax: [44, 196], fx: [44, 196], mx: [[18, 82], [190, 254]], mw: 50, H: 542 }
      : { W: 760, k: 0.5, p1: { x: 0, yb: 290, t: 26, n: 52 }, p2: { x: 390, yb: 290, t: 26, n: 52 }, bw: 96, ax: [40, 180], fx: [430, 570], mx: [[400, 466], [590, 656]], mw: 56, H: 344 };
    const k = L.k, r = v => Math.round(v * 10) / 10, g = [];
    const T = (x, y, s, c, a) => `<text x="${r(x)}" y="${r(y)}"${a ? ` text-anchor="${a}"` : ''} class="${c}">${s}</text>`;
    // 一根柱：segs 自下而上 [值, 类名, 标签]；标签放不下时写在柱顶上方
    function bar(x, w, yb, segs, under, ghost, kk) {
      kk = kk || k;
      let y = yb, above = [];
      if (ghost) g.push(`<rect class="gh" x="${x}" y="${r(yb - ghost * kk)}" width="${w}" height="${r(ghost * kk)}"/>`);
      segs.forEach(([v, c, lab]) => {
        const h = v * kk; y -= h;
        g.push(`<rect class="sgm ${c}" x="${x}" y="${r(y)}" width="${w}" height="${r(h)}"/>`);
        if (!lab) return;
        if (h >= 20) g.push(T(x + w / 2, y + h / 2 + 4.5, lab, 'bl ' + c, 'middle'));
        else above.push([lab, c]);
      });
      above.reverse().forEach(([lab, c], i) => g.push(T(x + w / 2, y - 7 - i * 19, lab, 'bl out ' + c, 'middle')));
      under.forEach((s, i) => g.push(T(x + w / 2, yb + 18 + i * 20, s, i ? 'ul2' : 'ul', 'middle')));
    }
    const n = v => D.n0(v);
    const p1 = L.p1, p2 = L.p2, s = step === 1 ? F.s1 : F.s2;
    // 计划
    g.push(`<line class="base" x1="${p1.x + 12}" x2="${p1.x + (narrow ? 328 : 360)}" y1="${p1.yb}" y2="${p1.yb}"/>`);
    g.push(T(p1.x + 14, p1.t, '养老金计划', 'pt'));
    g.push(step === 1 ? T(p1.x + 14, p1.n, '资产是负债的 90%，缺口 40', 'pn')
      : T(p1.x + 14, p1.n, '整体变好了：' + n(s.assets) + ' 对 ' + n(s.liab) + '，约 109%', 'pn up'));
    bar(L.ax[0], L.bw, p1.yb, [[s.growth, 'gr', '增长型 ' + n(s.growth)], [s.stake, 'fd', '基金甲 ' + n(s.stake)]], ['资产 ' + n(s.assets)], step > 1 ? F.s1.assets : 0);
    bar(L.ax[1], L.bw, p1.yb, [[s.liab, 'lb', '负债 ' + n(s.liab)]], ['承诺的现值'], step > 1 ? F.s1.liab : 0);
    // 基金甲
    g.push(`<line class="base" x1="${p2.x + 12}" x2="${p2.x + (narrow ? 328 : 360)}" y1="${p2.yb}" y2="${p2.yb}"/>`);
    if (step < 3) {
      g.push(T(p2.x + 14, p2.t, '基金甲（计划那 ' + (step === 1 ? '100' : '36') + ' 的里面）', 'pt'));
      g.push(step === 1 ? T(p2.x + 14, p2.n, '杠杆 2 倍，缓冲 250 个基点', 'pn')
        : T(p2.x + 14, p2.n, '本钱只剩 ' + n(s.eq) + '，银行要 ' + n(s.call) + ' 的抵押品', 'pn dn'));
      const gs = step === 1 ? [[s.pledged, 'pl', '押给银行 ' + n(s.pledged)], [s.free, 'fr', '自有 ' + n(s.free)]]
        : [[s.pledged, 'pl', '押着的 ' + n(s.pledged)], [s.call, 'cl', '追缴 ' + n(s.call)], [s.free, 'fr', '自有 ' + n(s.free)]];
      bar(L.fx[0], L.bw, p2.yb, gs, ['金边债券 ' + n(s.gilts)], step > 1 ? F.s1.gilts : 0);
      bar(L.fx[1], L.bw, p2.yb, [[s.repo, 'rp', '回购借款 ' + n(s.repo)], [s.eq, 'eq', '本钱 ' + n(s.eq)]], ['借款与本钱'], step > 1 ? F.s1.gilts : 0);
    } else {
      g.push(T(p2.x + 14, p2.t, '基金甲把杠杆拉回 2 倍：两条路', 'pt'));
      const P = [[F.inj, '补 ' + n(F.inj.cash) + '：养老金汇来现金', '对冲 ' + Math.round(F.inj.hedge * 100) + '%'],
                 [F.sell, '卖 ' + n(F.sell.sold) + '：卖债还借款', '对冲约 ' + D.n1(F.sell.hedge * 100) + '%']];
      P.forEach(([o, t, h], i) => {
        const [xa, xb] = L.mx[i], cx = (xa + xb + L.mw) / 2;
        g.push(T(cx, p2.n, t, 'pn' + (i ? ' dn' : ''), 'middle'));
        g.push(T(cx, p2.n + 18, h, 'pn2', 'middle'));
        bar(xa, L.mw, p2.yb, [[o.gilts, 'fr', n(o.gilts)]], ['债券'], F.s2.gilts, 2 * k);
        bar(xb, L.mw, p2.yb, [[o.repo, 'rp', n(o.repo)], [o.eq, 'eq', n(o.eq)]], ['借款', '+本钱'], F.s2.gilts, 2 * k);
      });
    }
    return { vb: `0 0 ${L.W} ${L.H}`, inner: g.join('') };
  };

  /* ---------- 图 2：英格兰银行文件里的单个数字 ---------- */
  const L5 = '坎利夫致财政委员会的信，2022 年 10 月 5 日', L18 = '坎利夫致财政委员会的信，2022 年 10 月 18 日', QB = '《英格兰银行季度公报》2023 年';
  D.TL = [
    { ph: 0, d: '9 月 22 日', w: '周四', t: '货币政策委员会宣布议息结果', n: [['约 20', '个基点', '长期金边债券收益率当天升幅']], src: L5 + '，第 2 页' },
    { ph: 0, d: '9 月 23 日', w: '周五', t: '政府公布《增长计划》；LDI 管理人第一次向英格兰银行表达担心', n: [['30', '个基点', '长期收益率当天升幅'], ['约 4%', '', '英镑对美元当天跌幅']], src: L5 + '，第 2 页' },
    { ph: 0, d: '9 月 26 日', w: '周一', t: '晚上的市场情报按字面推算：短时间内至少 500 亿英镑长期债券要卖，这些期限平时一天成交约 120 亿', n: [['约 50', '个基点', '30 年期收益率当天升幅'], ['80 多', '个基点', '比 23 日开盘时高']], src: L5 + '，第 3 页' },
    { ph: 0, d: '9 月 27 日', w: '周二', t: '上午回落 20 个基点；晚上基金管理人说多只 LDI 基金净值可能跌到零以下', n: [['67', '个基点', '晚上比上午高']], src: L5 + '，第 3–4 页' },
    { ph: 1, d: '9 月 28 日', w: '周三', t: '上午晚些时候宣布买入长期金边债券', n: [['100 多', '个基点', '30 年期收益率当天跌幅'], ['127', '个基点', '日内高低相差']], src: L5 + '，第 4、9 页' },
    { ph: 1, d: '10 月 10 日', w: '周一', t: '每次最多买入 50 亿增至 100 亿；推出临时扩大抵押品回购便利', n: [['63', '个基点', '30 年期通胀挂钩债券实际收益率当天升幅']], src: L18 + '，第 2–3 页与附录' },
    { ph: 1, d: '10 月 11 日', w: '周二', t: '开始买入通胀挂钩金边债券', n: [], src: L18 },
    { ph: 1, d: '10 月 14 日', w: '周五', t: '买入按期结束：普通金边债券 121 亿，通胀挂钩 72 亿', n: [['193 亿', '英镑', '合计买入']], src: L18 + '，附录；' + QB },
    { ph: 2, d: '2022 年 11 月 29 日至 2023 年 1 月 12 日', w: '', t: '全部卖回市场', n: [['12', '个交易日', '卖完所用']], src: QB + '；英格兰银行新闻稿，2023 年 1 月 12 日' }
  ];
  D.PH = ['九月最后一周', '买入：13 个工作日', '卖回'];
  // 9 月 28 日至 10 月 14 日的工作日数
  D.buyDays = (function () { let n = 0; for (let d = Date.UTC(2022, 8, 28); d <= Date.UTC(2022, 9, 14); d += 864e5) { const w = new Date(d).getUTCDay(); if (w > 0 && w < 6) n++; } return n; })();

  /* ---------- 图 3：一起卖的时候（与数值核验脚本的 sim 相同，另记下每一轮） ---------- */
  D.LS = [2, 2.5, 3, 4]; D.PHIS = [0, 0.25, 0.5, 0.75, 1]; D.KS = [0, 0.5, 1];
  D.DEF = { L: 2, s0: 160, phi: 0, k: 1, back: false };
  D.sim = function (L, s0, phi, k, back) {
    if (back) k = 0;
    let A = L * 100, B = A - 100;
    A = A * px(s0); let E = A - B; const call = B * D.DUR * s0 * 1e-4;
    let sold = 0, inj = 0, extra = 0, rounds = 0, dead = E <= 0;
    const rows = [], shockE = E, shockA = A;
    while (!dead && rounds < 200) {
      const need = A / L - E; if (need < 1e-9) break;
      const i = phi * need; E += i; B -= i; inj += i;
      const x = Math.max(0, A - L * E), frac = A > 0 ? x / A : 0;
      A -= x; B -= x; sold += x; rounds++;
      const d = k * frac * 100; extra += d;
      A = Math.max(0, A * px(d)); E = A - B;
      rows.push({ need, inj: i, x, d, E, buf: E > 0 ? D.buf(E, A) : 0 });
      if (E <= 0) { dead = true; break; }
      if (x < 1e-6) break;
    }
    return { L, s0, phi, k, back, call, sold, inj, extra, E, dead, rounds, rows, shockE, shockBuf: shockE > 0 ? D.buf(shockE, shockA) : 0, buf0: 1e4 / (L * D.DUR) };
  };
  D.bufLab = L => L === 3 ? '约 167' : D.n0(1e4 / (L * D.DUR));
  D.tabA = []; [2, 2.5, 3].forEach(L => D.KS.forEach(k => D.tabA.push(D.sim(L, 160, 0, k))));
  D.tabA4 = D.KS.every(k => D.sim(4, 160, 0, k).dead);
  D.tabB = D.PHIS.map(p => D.sim(2, 160, p, 1));
  D.tabC = [0, 50, 100, 150, 160, 200].map(s => D.sim(2, s, 0, 1));

  window.S1104Data = D;
})();
