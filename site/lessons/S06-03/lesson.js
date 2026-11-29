/* S06-03 的图。数字在 data.js；不自动播放。
 * 图 1：二手车出价逐轮缩小（5 步，从 0 起）；图 2：一百个来客的计数（5 步，小题 2 作答之后可切到知情者 10%）；
 * 图 3：知情者占比滑块 + 「一定来 / 嫌贵会走」+ 逐轮加价 */
(function () {
  'use strict';
  const D = window.S0603Data, c$ = D.cents, usd2 = D.usd2;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  const pc = v => Math.round(v * 100) + '%';

  /* ---------- 图 1：二手车市场 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const R = D.rounds, MAX = D.C.MAX;
    const steps = [
      { label: '看得清的时候', what: '车主心里的价值在 $0 到 $2,000 之间；买方愿付的是车主心里价值的 1.5 倍。', why: '每一辆车从车主手里转到买方手里，双方都更满意。', learn: '如果双方都看得清每辆车的好坏，所有的车都会成交。' },
      ...R.map((r, i) => ({
        label: '第 ' + r.k + ' 轮出价',
        what: i === 0 ? `买方看不清车的好坏，只好按「平均的车」想：平均价值 $1,000，愿付 1.5 倍，出价 ${c$(r.bid)}。` : `出价降到 ${c$(r.bid)}，又一批较好的车退出了。`,
        why: `心里觉得自己的车值 ${c$(r.bid)} 以上的车主不会卖。还肯卖的车占 ${D.share(r.share)}，平均只值 ${c$(r.avg)}，买方只愿为它们付 ${c$(r.pay)}。`,
        learn: i === R.length - 1 ? '每一轮，买方愿付的都只有上一轮出价的四分之三，一直缩向零。' : `下一轮，买方就按 ${c$(r.pay)} 出价。`
      }))
    ];
    const out = $('fig1-outbar'), marks = $('fig1-marks');
    function draw(i) {
      const r = i ? R[i - 1] : null;
      out.style.left = r ? (r.bid / MAX * 100) + '%' : '100%';
      out.style.width = r ? (100 - r.bid / MAX * 100) + '%' : '0%';
      out.classList.toggle('on', !!r);
      marks.innerHTML = R.slice(0, i).map((x, k) => k === i - 1
        ? `<b class="mk cur" style="left:${x.bid / MAX * 100}%"><span>出价 ${c$(x.bid)}</span></b>`
        : `<i class="mk old" style="left:${x.bid / MAX * 100}%"></i>`).join('');
      $('fig1-bid').textContent = r ? c$(r.bid) : '—';
      $('fig1-share').textContent = r ? D.share(r.share) : '全部';
      $('fig1-avg').textContent = r ? c$(r.avg) : '$1,000';
      $('fig1-pay').textContent = r ? c$(r.pay) : '$1,500';
      $('fig1-end').hidden = i !== R.length;
    }
    stepper(fig, {
      steps, first: 0,
      render(i, st) { draw(st ? steps.length - 1 : i); if (st) $('fig1-end').hidden = false; }
    });
    tables(fig);
  })();

  /* ---------- 图 2：一百个来客 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const V = D.V;
    let alpha = 0.2;
    const cell = (kind, dir) => `<span class="c ${kind} ${dir}">${dir === 'b' ? '▲' : '▼'}</span>`;
    function grids(m) {
      ['good', 'bad'].forEach(day => {
        const good = day === 'good', h = [];
        for (let k = 0; k < m.inf; k++) h.push(cell('inf', good ? 'b' : 's'));
        for (let k = 0; k < m.half; k++) h.push(cell('liq', 'b'));
        for (let k = 0; k < m.half; k++) h.push(cell('liq', 's'));
        $('fig2-g-' + day).innerHTML = h.join('');
      });
    }
    const f$ = v => '$' + (Number.isInteger(v) ? v : v.toFixed(2));
    function draw(i, st) {
      const m = D.mix(alpha), chk = D.check(alpha);
      const k = st ? 4 : i;                       // 0..4 对应第 1..5 步
      fig.dataset.step = st ? 'static' : String(k + 1);
      $('fig2-pc').textContent = pc(alpha);
      const stage = fig.querySelector('.f2');
      stage.querySelectorAll('.c.liq').forEach(c => c.classList.toggle('dim', k < 1));
      stage.querySelectorAll('.c.s').forEach(c => c.classList.toggle('dim', k === 2 && true));
      stage.querySelectorAll('.c.b').forEach(c => c.classList.toggle('hl', k === 2));
      const cnt = { good: m.gb + ' 人买，' + (m.liq - m.half) + ' 人卖', bad: m.bb + ' 人买，' + m.bs + ' 人卖' };
      $('fig2-c-good').textContent = k === 0 ? `知情者 ${m.inf} 人：${m.inf} 人买` : k === 2 ? `买单 ${m.gb} 张` : cnt.good;
      $('fig2-c-bad').textContent = k === 0 ? `知情者 ${m.inf} 人：${m.inf} 人卖` : k === 2 ? `买单 ${m.bb} 张` : cnt.bad;
      const calc = $('fig2-calc');
      const ex = k === 2 ? `把两种日子的 ${V.N} 张买单收在一起：<b>${m.gb} 张来自好消息的日子，${m.bb} 张来自坏消息的日子</b>`
        : k === 3 ? `一张买单背后，股票的平均价值 = (${m.gb} × $60 + ${m.bb} × $40) ÷ ${V.N} = <b>${f$(m.ask)}</b>　一张卖单：(${m.gs} × $60 + ${m.bs} × $40) ÷ ${V.N} = <b>${f$(m.bid)}</b>　价差 ${f$(m.spread)}`
        : k === 4 ? `验算：${m.inf} 个知情的买家，每人拿走 $60 − ${f$(m.ask)} = ${f$(60 - m.ask)}，共 <b>${f$(chk.gain)}</b>；${m.liq} 个流动性买家，每人比平均价值多付 ${f$(m.ask)} − $50 = ${f$(m.ask - 50)}，共 <b>${f$(chk.pay)}</b>。两边正好相等`
        : '';
      calc.innerHTML = ex;
      calc.hidden = !ex;
    }
    function steps() {
      const m = D.mix(alpha);
      return [
        { label: '知情者', what: `${m.inf} 个知情者已经知道消息：好消息的日子买，坏消息的日子卖。`, why: '他们每人只买卖一股。', learn: `左边 ${m.inf} 个向上的箭头，右边 ${m.inf} 个向下的。` },
        { label: '流动性交易者', what: `另外 ${m.liq} 人是流动性交易者：不知道消息，一半买，一半卖。`, why: '他们买卖是出于自己的需要，与消息好坏无关，两种日子里都一样。', learn: `好消息的日子有 ${m.gb} 人买、${m.gs} 人卖；坏消息的日子有 ${m.bb} 人买、${m.bs} 人卖。` },
        { label: '把买单收到一起', what: `看做市商收到的 ${V.N} 张买单：${m.gb} 张来自好消息的日子，${m.bb} 张来自坏消息的日子。`, why: '做市商分不清哪一张来自哪一种日子。', learn: '「有人来买」本身就是一条消息，让「消息是好的」更可能。' },
        { label: '算出卖价和买价', what: `一张买单背后，股票平均值 (${m.gb} × $60 + ${m.bb} × $40) ÷ ${V.N} = ${f$(m.ask)}；一张卖单背后是 ${f$(m.bid)}。`, why: '做市商竞争激烈，平均不赚不亏，所以卖价就是这个平均价值。', learn: `卖价 ${f$(m.ask)}，买价 ${f$(m.bid)}，价差 ${f$(m.spread)}。` },
        { label: '验算：价差谁付的', what: `${m.inf} 个知情买家共拿走 ${f$(D.check(alpha).gain)}；${m.liq} 个流动性买家共多付 ${f$(D.check(alpha).pay)}。`, why: '做市商没有任何成本，也不赚钱。', learn: '价差，就是流动性交易者替知情交易者付的账。' }
      ];
    }
    const stepsArr = steps();
    const sp = stepper(fig, { steps: stepsArr, render(i, s) { draw(i, s); } });
    const list = fig.querySelector('.pf-steps');
    const tg = $('fig2-ten');
    tg.addEventListener('change', () => {
      alpha = tg.checked ? 0.1 : 0.2;
      grids(D.mix(alpha));
      steps().forEach((s, i) => Object.assign(stepsArr[i], s));
      list.innerHTML = stepsArr.map((s, i) => '<li><b>' + (i + 1) + '</b><span><strong>' + s.label + '</strong>　' + s.what + ' ' + s.why + ' <em>' + s.learn + '</em></span></li>').join('');
      sp.show(sp.step);
    });
    grids(D.mix(alpha)); sp.apply();
    /* 小题 2 作答（看参考答案）之后，才出现「知情者 10%」的切换 */
    const q2 = $('q2');
    const open = () => { if (q2 && q2.dataset.state === 'shown') $('fig2-tgw').hidden = false; };
    if (q2) { new MutationObserver(open).observe(q2, { attributes: true, attributeFilter: ['data-state'] }); open(); }
    tables(fig);
  })();

  /* ---------- 图 3：知情者的比例与价差 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const rng = $('fig3-a'), seg = $('fig3-seg'), svg = $('fig3-ax'), ppl = $('fig3-ppl');
    let mode = 'leave', walk = null;
    const L = 30, R = 370, Y = 70, x = v => L + (v - 40) / 20 * (R - L), f = v => v.toFixed(1);
    let dec = true;                                   // 「嫌贵会走」下始终写两位小数（0% 除外），与课文的表一致
    const d$ = v => dec || !Number.isInteger(Math.round(v * 100) / 100) ? usd2(v) : '$' + Math.round(v);
    function state(a) {
      if (mode === 'sure') return D.sure(a);
      if (walk) {
        if (a >= 0.5 - 1e-9 && walk.k >= 8) return { open: false, stay: 0, stopped: true };
        const seq = D.iter(a, walk.k), s = seq[walk.k - 1];
        return { s, ask: 50 + s, bid: 50 - s, spread: 2 * s, stay: 1 - s / D.T, open: true, round: walk.k, next: D.iter(a, walk.k + 1)[walk.k] };
      }
      return D.leave(a);
    }
    function axis(r) {
      const g = [];
      g.push(`<line class="axl" x1="${L}" x2="${R}" y1="${Y}" y2="${Y}"/>`);
      [40, 45, 50, 55, 60].forEach(v => g.push(`<line class="tk" x1="${f(x(v))}" x2="${f(x(v))}" y1="${Y - 4}" y2="${Y + 4}"/><text class="ax" x="${f(x(v))}" y="${Y + 30}" text-anchor="middle">$${v}</text>`));
      if (!r.open) {
        g.push(`<rect class="stop" x="${L}" y="${Y - 22}" width="${R - L}" height="44" rx="8"/><text class="stopt" x="${(L + R) / 2}" y="${Y + 6}" text-anchor="middle">停止报价</text>`);
      } else {
        const xa = x(r.ask), xb = x(r.bid);
        if (r.spread > 0) g.push(`<rect class="band" x="${f(xb)}" y="${Y - 12}" width="${f(xa - xb)}" height="24"/>`);
        g.push(`<line class="mk b" x1="${f(xb)}" x2="${f(xb)}" y1="${Y - 22}" y2="${Y + 22}"/><line class="mk a" x1="${f(xa)}" x2="${f(xa)}" y1="${Y - 22}" y2="${Y + 22}"/>`);
        const aEnd = xa > 290, bStart = xb < 110;
        g.push(`<text class="lb" x="${f(xa)}" y="${Y - 30}" text-anchor="${aEnd ? 'end' : 'start'}" dx="${aEnd ? -4 : 4}">卖价 ${d$(r.ask)}</text>`);
        g.push(`<text class="lb" x="${f(xb)}" y="${Y - 30}" text-anchor="${bStart ? 'start' : 'end'}" dx="${bStart ? 4 : -4}">买价 ${d$(r.bid)}</text>`);
        g.push(`<text class="sp" x="${f((xa + xb) / 2)}" y="${Y + 54}" text-anchor="middle">价差 ${d$(r.spread)}</text>`);
      }
      svg.innerHTML = g.join('');
    }
    function people(a, r) {
      const inf = Math.round(100 * a), liq = 100 - inf;
      const gone = Math.min(liq, Math.round(liq * (1 - r.stay)));
      const h = [];
      for (let i = 0; i < inf; i++) h.push('<span class="p inf"></span>');
      for (let i = 0; i < liq; i++) h.push('<span class="p liq' + (i >= liq - gone ? ' gone' : '') + '"></span>');
      ppl.innerHTML = h.join('');
      return { inf, liq, gone };
    }
    function draw() {
      const a = +rng.value / 100, r = (dec = mode === 'leave' && a > 0, state(a));
      $('fig3-av').textContent = Math.round(a * 100) + '%';
      rng.setAttribute('aria-valuetext', '知情者占 ' + Math.round(a * 100) + '%');
      seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === mode)));
      axis(r);
      const pp = people(a, r);
      $('fig3-ask').textContent = r.open ? d$(r.ask) : '—';
      $('fig3-bid').textContent = r.open ? d$(r.bid) : '—';
      $('fig3-sp').textContent = r.open ? d$(r.spread) : '—';
      $('fig3-st').textContent = r.open ? D.share(r.stay) : '0';
      const A = Math.round(a * 100);
      let t;
      if (!r.open) t = `<b>停止报价</b>　知情者占 ${A}%：任何低于 $60 的卖价、高于 $40 的买价，都会让做市商亏损`;
      else if (mode === 'sure') t = `<b>知情者占 ${A}%：卖价 ${d$(r.ask)}，买价 ${d$(r.bid)}，价差 ${d$(r.spread)}</b>　流动性交易者照常来，市场开着`;
      else if (walk) t = `<b>第 ${walk.k} 轮：卖价 ${d$(r.ask)}，买价 ${d$(r.bid)}</b>　离 $50 的距离超过上限的人离开，还留下 ${D.share(r.stay)}` + (r.next ? `；做市商按剩下的人重算，下一轮的半价差是 ${usd2(r.next)}` : '');
      else t = `<b>知情者占 ${A}%：卖价 ${d$(r.ask)}，买价 ${d$(r.bid)}，价差 ${d$(r.spread)}</b>　流动性交易者嫌贵会走，还留下 ${D.share(r.stay)}`;
      $('fig3-v').innerHTML = t;
      /* 逐轮加价：只在「嫌贵会走」下出现 */
      $('fig3-walk').hidden = mode !== 'leave';
      const conv = walk && a < 0.5 && walk.k > 1 && Math.abs(D.iter(a, walk.k)[walk.k - 1] - D.iter(a, walk.k)[walk.k - 2]) < 0.005;
      const end = walk && ((a >= 0.5 - 1e-9 && walk.k >= 8) || conv);
      $('fig3-next').disabled = !!end || a === 0;
      $('fig3-wk').textContent = !walk ? '' : conv ? `停下了：半价差约 ${usd2(D.iter(a, walk.k)[walk.k - 1])}` : (a >= 0.5 - 1e-9 && walk.k >= 8 ? '加价永远追不上，报价逼近 $60 和 $40，停止报价' : '');
    }
    seg.addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (!b) return; mode = b.dataset.m; walk = null; draw(); });
    rng.addEventListener('input', () => { walk = null; draw(); });
    $('fig3-next').addEventListener('click', () => { walk = walk ? { k: walk.k + 1 } : { k: 1 }; draw(); });
    $('fig3-reset').addEventListener('click', () => { walk = null; draw(); });
    draw();
    tables(fig);
  })();

  window.S0603 = { D };
})();
