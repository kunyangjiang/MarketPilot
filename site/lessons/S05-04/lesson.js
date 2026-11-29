/* S05-04 的图。数字在 data.js；不自动播放。
 * 图 1：分步复制表（6 步，第 6 步有概率滑块）；图 2：两期树（6 步，最后一步换成看跌）；图 3：三种人的买卖（4 步，可选看涨/看跌与涨/跌） */
(function () {
  'use strict';
  const D = window.S0504Data, usd = D.usd, n1 = D.n1, n2 = D.n2;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const t = (x, y, s, cls, anc) => '<text x="' + (+x).toFixed(1) + '" y="' + (+y).toFixed(1) + '"' + (cls ? ' class="' + cls + '"' : '') + (anc ? ' text-anchor="' + anc + '"' : '') + '>' + s + '</text>';
  const cost = D.cost.toFixed(2), loan = D.loan.toFixed(2);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：一期复制 ---------- */
  (function () {
    const el = $('fig1'); if (!el) return;
    const steps = [
      { label: '股价树', what: `今天 $${D.S0}，三个月后 $${D.PU} 或 $${D.PD}。`, why: '没有第三种可能，这是这一课的假设。', learn: '下面每一格，都要在这两种结果下对得上。' },
      { label: '看涨期权的到期值', what: `行权价 $${D.K}：股价 $${D.PU} 时值 ${usd(D.pay[0])}，股价 $${D.PD} 时一文不值。`, why: '要找的是一个组合，在两种结果下给出完全相同的钱。', learn: `期权的起伏是 $${D.pay[0]}，股票的起伏是 $${D.PU - D.PD}。` },
      { label: '放入半股股票', what: `半股股票在两种结果下值 ${usd(D.stk[0])} 和 ${usd(D.stk[1])}，起伏 $${D.stk[0] - D.stk[1]}。`, why: `期权的起伏是股票的一半，所以持有半股，起伏就和期权一样大。`, learn: '起伏对上了，水平还差一截：两种结果下都多 $20。' },
      { label: '放入借款', what: `两种结果下各归还 $${D.debt}，组合合计变成 ${usd(D.stk[0] - D.debt)} 和 ${usd(D.stk[1] - D.debt)}。`, why: '借钱，就是持有一笔负的现金。', learn: '组合和期权逐格对齐：$10 对 $10，$0 对 $0。' },
      { label: '今天的成本', what: `买半股花 $${D.half * D.S0}，今天能借到 $${D.debt} ÷ 1.01 ≈ $${loan}，自己只需出 $${cost}。`, why: '组合和期权在每种结果下都一样，经济上就是同一样东西。', learn: `所以这份期权今天值 $${cost}（更精确地说约 $${D.cost.toFixed(3)}）。` },
      { label: '换一个概率', what: '拖动上涨的概率，「平均到期值」跟着变，复制成本停在原处。', why: `复制组合只用了今天的股价、两种结果、行权价和利率，没有用到概率。`, learn: `认为九成会涨的人算出 $${(0.9 * D.pay[0]).toFixed(0)}，认为三成的算出 $${(0.3 * D.pay[0]).toFixed(0)}；两人面对的复制成本都是 $${cost}。` }
    ];
    const g = $('fig1-g'), r = $('fig1-r'), pbox = $('fig1-p');
    function prob() {
      const p = +r.value;
      $('fig1-rv').textContent = p + '%';
      $('fig1-av').textContent = '$' + (p / 100 * D.pay[0]).toFixed(p % 10 ? 2 : 0).replace(/(\.\d)0$/, '$1');
    }
    r.addEventListener('input', prob); prob();
    stepper(el, {
      steps,
      render(i, st) {
        const s = i + 1;
        reveal(el.querySelector('.pf-stage'), s, st);
        g.classList.toggle('aligned', st || s >= 4);
        r.disabled = !st && s < 6;
        // 第 6 步之前，滑块区只是预告
        pbox.classList.toggle('off', !st && s < 6);
      }
    });
    tables(el);
  })();

  /* ---------- 图 2：两期树 ---------- */
  (function () {
    const el = $('fig2'); if (!el) return;
    const dd = x => n2(x);
    const steps = [
      { label: '两期股价树', what: `$${D.S0} → $${D.PU} 或 $${D.PD} → $${D.LEAF[0]}、$${D.LEAF[1]}（一涨一跌，不论先后）或 $${D.LEAF[2]}。`, why: '每三个月涨 20% 或跌 20%，利率每三个月 1%。', learn: '六个月后有三种可能。' },
      { label: '到期时的看涨期权', what: `六个月后，看涨期权（行权价 $${D.K}）值 ${usd(D.CALL_LEAF[0])}、${usd(D.CALL_LEAF[1])}、${usd(D.CALL_LEAF[2])}。`, why: '到期时，一切都由股价决定。', learn: '树上不显示三个月后和今天的期权价格，只看每个节点要持有多少股。' },
      { label: `$${D.PU} 节点`, what: `再过三个月，期权值 ${usd(D.CALL_LEAF[0])} 或 ${usd(D.CALL_LEAF[1])}，股价 $${D.LEAF[0]} 或 $${D.LEAF[1]}：delta = ${D.CALL_LEAF[0]} ÷ ${D.LEAF[0] - D.LEAF[1]} ≈ ${dd(D.DC[1])}。`, why: '从这里到期满只剩一步，正好用上一图的算法。', learn: '涨到 $60 之后，期权越来越像股票本身。' },
      { label: `$${D.PD} 节点`, what: `股价 $${D.LEAF[1]} 或 $${D.LEAF[2]}，到期值都是 $0：delta = 0。`, why: '两个到期值都是 0，期权没有起伏。', learn: '跌到 $40 之后，期权越来越像一张废纸，一股都不用持有。' },
      { label: '起点', what: `起点的 delta 约 ${dd(D.DC[0])}。`, why: '先算出三个月后两个节点上的期权值，再看它们的起伏与股价起伏之比。', learn: `涨了要多持有（${dd(D.DC[0])} → ${dd(D.DC[1])}），跌了要少持有（${dd(D.DC[0])} → ${dd(D.DC[2])}）。` },
      { label: '换成看跌期权', what: `看跌期权的 delta：起点约 ${dd(D.DP[0])}，涨到 $${D.PU} 后约 ${dd(D.DP[1])}，跌到 $${D.PD} 后是 ${dd(D.DP[2])}。`, why: `从 $${D.PD} 出发，$${D.LEAF[1]} 和 $${D.LEAF[2]} 都低于行权价，看跌期权到期一定有价值，复制它要卖空整整一股。`, learn: '看跌的 delta 是负数，变化的方向却一样：随股价上涨而变大，离 0 更近。' }
    ];
    // 节点：k = 在树上的序号；pos = [x, y]（宽 / 窄两套）
    const W = { box: [118, 56], pos: { r: [84, 165], u: [300, 90], d: [300, 240], l0: [548, 40], l1: [548, 165], l2: [548, 290] }, vb: [640, 330] };
    const N = { box: [120, 56], pos: { r: [170, 60], u: [90, 206], d: [250, 206], l0: [64, 372], l1: [170, 372], l2: [276, 372] }, vb: [340, 440] };
    const nodes = [['r', D.S0, 0, 0], ['u', D.PU, 1, 1], ['d', D.PD, 2, 2], ['l0', D.LEAF[0], null, 0], ['l1', D.LEAF[1], null, 1], ['l2', D.LEAF[2], null, 2]];
    const edges = [['r', 'u', '涨 20%'], ['r', 'd', '跌 20%'], ['u', 'l0', ''], ['u', 'l1', ''], ['d', 'l1', ''], ['d', 'l2', '']];
    function draw(svg, L, narrow, s, put) {
      const g = [], [bw, bh] = L.box;
      const dl = put ? D.DP : D.DC, leaf = put ? D.PUT_LEAF : D.CALL_LEAF;
      const lastLeaf = k => k.startsWith('l');
      // 边
      edges.forEach(([a, b, lab]) => {
        const pa = L.pos[a], pb = L.pos[b];
        const x1 = narrow ? pa[0] : pa[0] + bw / 2, y1 = narrow ? pa[1] + bh / 2 : pa[1];
        const x2 = narrow ? pb[0] : pb[0] - bw / 2, y2 = narrow ? pb[1] - bh / 2 : pb[1];
        g.push('<line class="ed" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>');
        if (lab && s >= 5) {
          const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
          const up = a === 'r' && b === 'u';
          if (s === 4 || s === 5) g.push(t(narrow ? mx + (up ? -32 : 32) : mx, narrow ? my : my + (up ? -14 : 22), up ? '多持有' : '少持有', 'ar' + (up ? '' : ' dn'), 'middle'));
        }
      });
      nodes.forEach(([k, price, di]) => {
        const [x, y] = L.pos[k];
        const leafI = lastLeaf(k) ? +k[1] : null;
        const hot = (s === 3 && k === 'u') || (s === 4 && k === 'd') || (s === 5 && k === 'r') || (s === 6 && di !== null && false);
        const showDelta = !lastLeaf(k) && ((k === 'u' && s >= 3) || (k === 'd' && s >= 4) || (k === 'r' && s >= 5));
        const wk = lastLeaf(k) ? Math.min(bw, 100) : bw;
        g.push('<rect class="nd' + (hot ? ' hot' : '') + (lastLeaf(k) ? ' lf' : '') + '" x="' + (x - wk / 2) + '" y="' + (y - bh / 2) + '" width="' + wk + '" height="' + bh + '" rx="10"/>');
        const hasSecond = lastLeaf(k) ? s >= 2 : showDelta;
        g.push(t(x, hasSecond ? y - 6 : y + 6, '$' + price, 'pr', 'middle'));
        if (lastLeaf(k) && s >= 2) g.push(t(x, y + 17, (put ? '看跌 ' : '看涨 ') + usd(leaf[leafI]), 'py', 'middle'));
        if (showDelta) g.push(t(x, y + 17, 'delta ' + (k === 'r' ? '约 ' : '') + dd(dl[di]), 'dl' + (put ? ' neg' : ''), 'middle'));
      });
      // 层标签
      const lab = narrow ? [['今天', 22], ['三个月后', 168], ['六个月后', 334]] : [['今天', 84], ['三个月后', 300], ['六个月后', 548]];
      lab.forEach(([s0, p]) => g.push(narrow ? t(6, p, s0, 'lv', 'start') : t(p, 318, s0, 'lv', 'middle')));
      // 注解
      if (s === 3) g.push(t(...(narrow ? [170, 292] : [300, 30]), `$${D.CALL_LEAF[0]} ÷ $${D.LEAF[0] - D.LEAF[1]}`, 'nt', 'middle'));
      if (s === 4) g.push(t(...(narrow ? [170, 292] : [300, 320]), put ? '' : '两个到期值都是 $0', 'nt', 'middle'));
      if (s === 6) g.push(t(...(narrow ? [170, 292] : [300, 320]), `$${D.LEAF[1]}、$${D.LEAF[2]} 都低于行权价`, 'nt', 'middle'));
      svg.innerHTML = g.join('');
    }
    const TTL = ['两期股价树', '到期时的看涨期权', '看涨 · $60 节点', '看涨 · $40 节点', '看涨 · 起点', '看跌期权的 delta'];
    stepper(el, {
      steps,
      render(i, st) {
        const s = st ? 6 : i + 1, put = s === 6;
        $('fig2-ttl').textContent = TTL[s - 1];
        draw($('fig2-w'), W, false, s, put);
        draw($('fig2-n'), N, true, s, put);
        const dl = put ? D.DP : D.DC;
        $('fig2-sr').textContent = (put ? '看跌' : '看涨') + '期权：' + (s >= 5 ? `起点 delta 约 ${dd(dl[0])}；` : '') + (s >= 3 ? `股价 $${D.PU} 的节点 delta ${dd(dl[1])}；` : '') + (s >= 4 ? `股价 $${D.PD} 的节点 delta ${dd(dl[2])}` : '');
      }
    });
    tables(el);
  })();

  /* ---------- 图 3：三种人怎样交易 ---------- */
  (function () {
    const el = $('fig3'); if (!el) return;
    let type = 'put', mv = 'down';
    const NAMES = { put: ['持有看跌期权，并做 delta 对冲', '卖出看跌期权，并做 delta 对冲', '没有期权，用股票加现金合成保护性看跌期权'], call: ['持有看涨期权，并做 delta 对冲', '卖出看涨期权，并做 delta 对冲', '没有期权，用股票加借款合成看涨期权'] };
    const PURP = ['抵消', '抵消', '制造'];
    const hold = h => h === 0 ? '0 股' : (h > 0 ? '持有 ' : '卖空 ') + n1(h) + ' 股';
    const idx = () => mv === 'up' ? 1 : 2;
    const trade = r => { const h = D.rows(type)[r], x = h[idx()] - h[0]; return { buy: x > 0, txt: n1(x) }; };
    const steps = [0, 1, 2, 3].map(i => ({
      get label() { return i < 3 ? NAMES[type][i] : '第二行和第三行：交易相同'; },
      get what() { if (i === 3) return `${type === 'put' ? '卖出看跌期权的对冲者' : '卖出看涨期权的对冲者'}和合成者的交易一模一样：${trade(1).buy ? '买入' : '卖出'} ${trade(1).txt} 股。`; const h = D.rows(type)[i], tr = trade(i); return `起点 ${hold(h[0])}，${mv === 'up' ? '涨到 $' + D.PU : '跌到 $' + D.PD} 后 ${hold(h[idx()])}：${tr.buy ? '买入' : '卖出'} ${tr.txt} 股。`; },
      get why() { return i === 3 ? '卖出期权的人要抵消风险，手里就得拿着这份期权的复制品；合成者做的正是复制这份期权。' : i < 2 ? `目的：抵消手中${i ? '卖出' : '持有'}的${type === 'put' ? '看跌' : '看涨'}期权的敏感度。` : `目的：制造一份${type === 'put' ? '保护性看跌' : '看涨'}期权多头。`; },
      get learn() { return i === 3 ? '合成一份期权多头，就要做出和期权空头对冲者相同的交易。' : i === 2 ? '合成者的交易，和卖出期权的人一样。' : i === 0 ? '持有期权的人，对冲逆着价格走。' : '卖出期权的人，对冲顺着价格走。'; }
    }));
    const ol = $('fig3-c');
    function draw(s) {
      const rows = D.rows(type);
      ol.innerHTML = [0, 1, 2].map(r => {
        const h = rows[r], tr = trade(r), on = isStatic() || s === r || s === 3;
        return '<li class="card' + (s === r && !isStatic() ? ' cur' : '') + (!isStatic() && s < r ? ' off' : '') + (r === 2 && s === 3 ? ' eqc' : '') + (r === 1 && s === 3 ? ' eqc' : '') + '"><p class="cn">' + NAMES[type][r] + '</p><p class="cp ' + (r < 2 ? 'ab' : 'mk') + '">目的：' + PURP[r] + '</p><dl><div><dt>起点</dt><dd>' + hold(h[0]) + '</dd></div><div><dt>之后</dt><dd>' + hold(h[idx()]) + '</dd></div></dl><p class="tr ' + (tr.buy ? 'buy' : 'sell') + '"><span class="ar" aria-hidden="true">' + (tr.buy ? '▲' : '▼') + '</span>' + (tr.buy ? '买入 ' : '卖出 ') + tr.txt + ' 股</p></li>' + (r === 1 ? '<li class="eq' + ((s === 3 || isStatic()) ? ' on' : '') + '" aria-hidden="true">第二、三行：交易相同</li>' : '');
      }).join('');
      $('fig3-sr').textContent = [0, 1, 2].map(r => NAMES[type][r] + '：' + (trade(r).buy ? '买入 ' : '卖出 ') + trade(r).txt + ' 股').join('；');
    }
    const api = stepper(el, {
      steps,
      render(i, st) { draw(st ? 3 : i); }
    });
    // 静态版的步骤列表由当前选择生成
    const list = el.querySelector('.pf-steps');
    function relist() { list.innerHTML = steps.map((s, i) => '<li><b>' + (i + 1) + '</b><span><strong>' + s.label + '</strong>　' + s.what + ' ' + s.why + ' <em>' + s.learn + '</em></span></li>').join(''); }
    function sync() { relist(); api.apply(); }
    function seg(id, set) {
      const g = $(id);
      g.addEventListener('click', e => {
        const b = e.target.closest('button[data-v]'); if (!b) return;
        g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        set(b.dataset.v); sync();
      });
    }
    seg('fig3-t1', v => { type = v; });
    seg('fig3-t2', v => { mv = v; });
    relist();
    tables(el);
  })();

  window.S0504 = { D };
})();
