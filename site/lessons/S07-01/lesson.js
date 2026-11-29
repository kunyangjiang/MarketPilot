/* S07-01 的图。数字在 data.js；不自动播放。
 * 图 1：五本账，分 5 步翻开；图 2：七个月的价格路径与三种持仓，分 7 步推进 */
(function () {
  'use strict';
  const D = window.S0701Data, n = D.n, s = D.s, m = D.m;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = v => { if (v) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：五本账 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const steps = [
      { label: '价值型：按估值', what: `他估北岭电池每股值 $${D.V}，价格 ${m(46)} 比估值低，想持有 ${n(D.v1)} 股，原来是 ${n(D.v0)} 股。`, why: `规则是想持有 ${n(D.K)} ×（${D.V} − 价格）股：价格比估值低得越多，想持有的越多。`, learn: `价格跌，他买：买 ${n(D.vTrade)} 股。` },
      { label: '趋势型：按过去的价格', what: `${m(46)} 低于一个月前的 $50，信号由正翻成负：持仓从 ${s(D.t0)} 股换成 ${s(D.t1)} 股。`, why: '这条规则从头到尾不碰北岭电池值多少，只看价格自己走过的路。', learn: `价格跌，他也卖，而且卖得比价值型买的更多：卖 ${n(-D.tTrade)} 股，其中 ${n(D.TREND)} 股是卖空。` },
      { label: '指数基金：按指数和资金', what: `有人申购，相当于基金规模的 1%，新钱按指数比例买成每一只成分股：北岭电池多买 ${n(D.idxBuy)} 股。`, why: '它对 $46 是贵还是便宜，没有任何看法；它的规则里没有价格这一项。', learn: '这一笔来自资金进来，不来自价格下跌。' },
      { label: '老股东：需要现金', what: `一位老股东下周要交房子首付，卖出 ${n(D.HOLDER)} 股。`, why: '付款日期写在合同上，他需要用钱就卖。', learn: '方向和趋势型相同，理由完全不同。' },
      { label: '做市商：看自己的存货', what: `前四笔加起来，买进 ${n(D.vTrade + D.idxBuy)} 股，卖出 ${n(-D.tTrade + D.HOLDER)} 股，差额 ${n(D.mm)} 股由做市商接下。存货多了，它把买价和卖价一起下调 ${Math.round(D.shift * 100)} 美分。`, why: `规则是存货每多 1,000 股，两边报价一起下调 2 美分：${n(D.mm / 1000 * 1000)} 股就是 ${D.mm / 1000} × 2 = ${Math.round(D.shift * 100)} 美分。`, learn: `买进 ${n(D.buys)} 股 = 卖出 ${n(D.sells)} 股：每一笔成交都有一买一卖。` }
    ];
    stepper(fig, { steps, render(i, st) { reveal(fig.querySelector('.pf-stage'), i + 1, st); } });
    tables(fig);
  })();

  /* ---------- 图 2：价格路径与三种持仓 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const M = D.months, N = M.length - 1;            // 7 个月（第 0 点是第一个价格）
    const hl = $('fig2-hl');
    const NOTE = { 4: '价值型卖出 3,000 股，趋势型买进 6,000 股，和 $46 那天正好相反', 7: '趋势型翻成空头，价值型不持有、也不卖空' };

    function draw(svg, W, narrow, k) {
      const L = narrow ? 40 : 60, R = W - (narrow ? 14 : 24);
      const x = i => L + 18 + i / N * (R - L - 30), f = v => v.toFixed(1);
      const g = [];
      /* 层一：价格，范围 $42–$58 */
      const P0 = 34, P1 = narrow ? 110 : 112, py = p => P1 - (p - 42) / 16 * (P1 - P0);
      g.push(`<text class="ly" x="${L}" y="14">价格</text>`);
      g.push(`<line class="ax" x1="${L}" x2="${R}" y1="${P1}" y2="${P1}"/>`);
      for (const p of [44, 50, 56]) g.push(`<line class="gr" x1="${L}" x2="${R}" y1="${f(py(p))}" y2="${f(py(p))}"/><text class="tk" x="${L - 6}" y="${f(py(p) + 4)}" text-anchor="end">$${p}</text>`);
      const pts = M.slice(0, k + 1);
      g.push(`<polyline class="pl" points="${pts.map((o, i) => f(x(i)) + ',' + f(py(o.p))).join(' ')}"/>`);
      pts.forEach((o, i) => g.push(`<circle class="pd${i === k ? ' cur' : ''}" cx="${f(x(i))}" cy="${f(py(o.p))}" r="${i === k ? 6 : 4}"/><text class="pv" x="${f(x(i))}" y="${f(py(o.p) - 10)}" text-anchor="middle">$${o.p}</text>`));
      /* 层二：持仓，−6,000 到 +10,000 */
      const Q0 = narrow ? 168 : 168, Q1 = narrow ? 326 : 300, S0 = -6000, S1 = 10000, qy = v => Q1 - (v - S0) / (S1 - S0) * (Q1 - Q0);
      g.push(`<text class="ly" x="${L}" y="${Q0 - 14}">价值型与趋势型的持股（股）</text>`);
      for (const v of [-4000, 0, 4000, 8000]) g.push(`<line class="${v === 0 ? 'zr' : 'gr'}" x1="${L}" x2="${R}" y1="${f(qy(v))}" y2="${f(qy(v))}"/><text class="tk" x="${L - 6}" y="${f(qy(v) + 4)}" text-anchor="end">${s(v)}</text>`);
      const ser = (key, cls, dk, lab) => {
        const ps = M.slice(1, k + 1);
        g.push(`<polyline class="${cls}" points="${ps.map((o, i) => f(x(i + 1)) + ',' + f(qy(o[key]))).join(' ')}"/>`);
        ps.forEach((o, i) => {
          const gi = i + 1;
          g.push(`<circle class="${cls}d" cx="${f(x(gi))}" cy="${f(qy(o[key]))}" r="4.5"/>`);
          const ch = o[dk];
          if (ch) g.push(`<text class="${cls}l" x="${f(x(gi))}" y="${f(qy(o[key]) + (key === 'v' ? -10 : 18))}" text-anchor="middle">${D.chg(ch)}</text>`);
        });
      };
      ser('v', 'sv', 'dv'); ser('t', 'st', 'dt');
      /* 层三：指数基金 */
      const I = narrow ? 392 : 366;
      g.push(`<text class="ly" x="${L}" y="${I - 16}">指数基金持股</text>`);
      g.push(`<line class="si" x1="${x(1)}" x2="${f(x(k))}" y1="${I}" y2="${I}"/>`);
      if (k >= 1) g.push(`<text class="il" x="${f((x(1) + x(Math.max(k, 1))) / 2 + (k === 1 ? 40 : 0))}" y="${I - 8}" text-anchor="middle">${n(D.idx0)} 股，不变</text>`);
      /* 横轴月份 */
      const AX = narrow ? 420 : 396;
      M.forEach((o, i) => g.push(`<text class="tk" x="${f(x(i))}" y="${AX}" text-anchor="middle">${i - 1}</text>`));
      svg.innerHTML = g.join('');
    }
    stepper(fig, {
      steps: M.slice(1).map((o, i) => {
        const prev = M[i], up = o.p > prev.p, mo = i + 1;
        const vtxt = o.dv ? `价值型想持有 ${n(M[i].v)} 股 → ${n(o.v)} 股，${D.chg(o.dv)}` : `价值型想持有 ${n(o.v)} 股${i === 0 ? '' : '，不变'}`;
        const ttxt = o.dt ? `趋势型 ${s(M[i].t)} → ${s(o.t)} 股，${D.chg(o.dt)}` : `趋势型 ${s(o.t)} 股${i === 0 ? '' : '，不变'}`;
        const learnBy = { 1: '三条规则各看各的：价值型看估值，趋势型看上个月，指数基金不看价格。', 2: '价格跌，价值型买，趋势型卖：这就是开场那天。', 3: '价格继续跌，价值型再买，趋势型信号没变。', 4: NOTE[4] + '。', 5: '价格逼近估值，价值型把持股卖光。', 6: '价格涨到估值之上，两条规则都没有动作。', 7: NOTE[7] + '。' };
        return { label: `第 ${mo} 个月 · ${m(o.p)}`, what: `价格${i === 0 ? '从 $48 涨到' : up ? '涨到' : '跌到'} ${m(o.p)}。${vtxt}；${ttxt}；指数基金仍是 ${n(D.idx0)} 股。`, why: i === 0 ? `价格 $50 低于估值 $${D.V} 一点，价值型想持有的不多；价格比上个月高，趋势型的信号为正。` : `${m(o.p)}${o.p < D.V ? '低于' : o.p > D.V ? '高于' : '等于'}估值 $${D.V}；价格比上个月${up ? '高' : '低'}，趋势型的信号${up ? '为正' : '为负'}。`, learn: learnBy[mo] };
      }),
      render(i, st) {
        const k = st ? N : i + 1;
        draw($('fig2-w'), 640, false, k); draw($('fig2-nw'), 340, true, k);
        const t = st ? null : NOTE[k];
        hl.hidden = !t; hl.textContent = t || '';
      }
    });
    tables(fig);
  })();

  window.S0701 = { D };
})();
