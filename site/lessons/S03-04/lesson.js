/* S03-04 的图。数字在 data.js；不自动播放。
 * 图 1：分步图，溢价（申购）与折价（赎回）各 6 步，可切换；图 2：溢价滑块与无套利区间；图 4：同一个 5% 折价的两种读法 */
(function () {
  'use strict';
  const D = window.S0304Data, usd = D.usd, pct = D.pct;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const n0 = x => x.toLocaleString('en-US');

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：申购与赎回 ---------- */
  // 每一步：份额总数的变化、交易所里两行的说明与压力、AP 手里的几行（hl = 这一步变化的行）、基金的说明、这一步的流向
  const N = n0(D.N), stocks = D.basket.map(x => x.n.replace('股票', '') + ' ' + n0(x.q)).join(' · ');
  const cr = D.cr, rd = D.rd;
  const cashCr = [0, -cr.buy, -cr.buy - D.FEE, -cr.buy - D.FEE, cr.net, cr.net];
  const cashRd = [0, -rd.buy, -rd.buy - D.FEE, -rd.buy - D.FEE, rd.net, rd.net];
  const CR = {
    mid: D.PREM_MID, pd: '溢价 ' + pct(D.prem), title: '溢价时',
    steps: [
      { label: '份额比篮子贵', what: `交易所里份额的中间价是 ${usd(D.PREM_MID, 0, 2)}，篮子按中间价合每份 ${usd(D.NAV, 0, 2)}。`, why: `（${usd(D.PREM_MID, 0, 2)} − ${usd(D.NAV, 0, 2)}）÷ ${usd(D.NAV, 0, 2)} = ${pct(D.prem)}，这是溢价。`, learn: '份额贵、篮子便宜：卖贵的，买便宜的。',
        tot: 0, etf: `买一 ${usd(cr.bid)} · 卖一 ${usd(D.PREM_MID + D.TICK)}`, stk: '按中间价合每份 ' + usd(D.NAV, 0, 2), fund: '持有篮子；每份净值 ' + usd(D.NAV, 0, 2), flows: [] },
      { label: '买下篮子', what: `AP 在股票市场买下一个篮子：${stocks} 股。`, why: `想马上买到，只能按卖一成交，每股多付半个价差：共 ${usd(cr.buy, 0, 2)}。`, learn: '篮子被买进，股票受到上涨的压力。',
        tot: 0, stk: '有人一次买进一整个篮子', on: ['mkt', 'ap'], hl: ['cash', 'bk'], bk: '篮子一个', fund: '持有篮子；每份净值 ' + usd(D.NAV, 0, 2),
        flows: [['money', 'AP', '股票市场', usd(cr.buy, 0, 2), '按卖一买进三只股票'], ['stock', '股票市场', 'AP', '篮子', stocks + ' 股']] },
      { label: '交篮子，付申购费', what: `AP 把篮子交给基金，并付申购费 ${usd(D.FEE)}。`, why: '申购费是基金为弥补办理申赎的成本而收的；这里假设 $500。', learn: '换的是证券，不是现金：这叫实物申购。',
        tot: 0, on: ['ap', 'fund'], hl: ['cash', 'bk'], bk: '—', fund: `收到篮子和申购费 ${usd(D.FEE)}`,
        flows: [['stock', 'AP', '基金', '篮子', '实物申购'], ['money', 'AP', '基金', usd(D.FEE), '申购费']] },
      { label: '新造份额', what: `基金新造 ${N} 份交给 AP。`, why: `一个篮子正好换一个申赎单位：${N} 份。`, learn: `份额总数增加 ${N} 份。`,
        tot: D.N, on: ['fund', 'ap', 'tot'], hl: ['sh'], sh: N + ' 份', fund: `新造 ${N} 份交给 AP`,
        flows: [['stock', '基金', 'AP', N + ' 份', '新造出来的份额']] },
      { label: '卖出份额', what: `AP 在交易所按买一 ${usd(cr.bid)} 卖出 ${N} 份，收到 ${usd(cr.sell, 0, 2)}。`, why: `卖出一边还要付第 31 条费用 ${usd(cr.fee31)}。扣完各项，净利润 ${usd(cr.net, 1, 2)}。`, learn: '份额被卖出，份额受到下跌的压力。',
        tot: D.N, etf: '有人一次卖出 ' + N + ' 份', on: ['mkt', 'ap'], hl: ['cash', 'sh'], sh: '0', fund: `份额多了 ${N} 份`,
        flows: [['stock', 'AP', '二级市场的买家', N + ' 份', '按买一卖出'], ['money', '二级市场的买家', 'AP', usd(cr.sell, 0, 2), '扣第 31 条费用 ' + usd(cr.fee31)]] },
      { label: '两边一起往中间推', what: '篮子被买，股票价格受到上涨的压力；份额被卖，份额价格受到下跌的压力。', why: `只要溢价盖得住成本，AP 就会继续做；每做一次，份额总数多 ${N} 份。`, learn: '两边一起往中间推，份额价格和净值互相靠近。',
        tot: D.N, etf: '', stk: '', pe: 'dn', ps: 'up', on: ['mkt'], fund: `份额多了 ${N} 份`, flows: [] }
    ]
  };
  const RD = {
    mid: D.DISC_MID, pd: '折价 ' + Math.abs(D.disc).toFixed(2) + '%', title: '折价时',
    steps: [
      { label: '份额比篮子便宜', what: `交易所里份额的中间价是 ${usd(D.DISC_MID, 0, 2)}，篮子按中间价合每份 ${usd(D.NAV, 0, 2)}。`, why: `（${usd(D.DISC_MID, 0, 2)} − ${usd(D.NAV, 0, 2)}）÷ ${usd(D.NAV, 0, 2)} = ${pct(D.disc)}，这是折价。`, learn: '份额便宜、篮子贵：这回反过来做。',
        tot: 0, etf: `买一 ${usd(D.DISC_MID - D.TICK)} · 卖一 ${usd(rd.ask)}`, stk: '按中间价合每份 ' + usd(D.NAV, 0, 2), fund: '持有篮子；每份净值 ' + usd(D.NAV, 0, 2), flows: [] },
      { label: '买进份额', what: `AP 在交易所按卖一 ${usd(rd.ask)} 买进 ${N} 份，花 ${usd(rd.buy, 0, 2)}。`, why: '想马上买到，只能按卖一成交。', learn: '份额被买进，份额受到上涨的压力。',
        tot: 0, etf: '有人一次买进 ' + N + ' 份', on: ['mkt', 'ap'], hl: ['cash', 'sh'], sh: N + ' 份', fund: '持有篮子；每份净值 ' + usd(D.NAV, 0, 2),
        flows: [['money', 'AP', '二级市场的卖家', usd(rd.buy, 0, 2), '按卖一买进'], ['stock', '二级市场的卖家', 'AP', N + ' 份', '']] },
      { label: '交回份额，付赎回费', what: `AP 把 ${N} 份交给基金赎回，并付赎回费 ${usd(D.FEE)}。`, why: '这里假设赎回费和申购费一样，也是 $500。', learn: '份额回到了基金手里。',
        tot: 0, on: ['ap', 'fund'], hl: ['cash', 'sh'], sh: '—', fund: `收到 ${N} 份和赎回费 ${usd(D.FEE)}`,
        flows: [['stock', 'AP', '基金', N + ' 份', '赎回'], ['money', 'AP', '基金', usd(D.FEE), '赎回费']] },
      { label: '换回篮子，份额注销', what: `基金把一个篮子交给 AP：${stocks} 股。交回来的 ${N} 份就此注销。`, why: '赎回和申购一样，只能整批做。', learn: `份额总数减少 ${N} 份。`,
        tot: -D.N, on: ['fund', 'ap', 'tot'], hl: ['bk'], bk: '篮子一个', fund: `交出篮子，注销 ${N} 份`,
        flows: [['stock', '基金', 'AP', '篮子', stocks + ' 股']] },
      { label: '卖出股票', what: `AP 按买一卖掉三只股票，拿到 ${usd(rd.sell, 0, 2)}。`, why: `每股少拿半个价差；卖出一边付第 31 条费用约 ${usd(rd.fee31)}。净利润 ${usd(rd.net, 1, 2)}。`, learn: '股票被卖出，股票受到下跌的压力。',
        tot: -D.N, stk: '有人一次卖出一整个篮子', on: ['mkt', 'ap'], hl: ['cash', 'bk'], bk: '—', fund: `份额少了 ${N} 份`,
        flows: [['stock', 'AP', '股票市场', '篮子', '按买一卖出三只股票'], ['money', '股票市场', 'AP', usd(rd.sell, 0, 2), '扣第 31 条费用 ' + usd(rd.fee31)]] },
      { label: '两边反向往中间推', what: '份额被买，份额价格受到上涨的压力；股票被卖，股票价格受到下跌的压力。', why: `只要折价盖得住成本，AP 就会继续做；每做一次，份额总数少 ${N} 份。`, learn: '方向和溢价时相反，两边还是往中间推。',
        tot: -D.N, etf: '', stk: '', pe: 'up', ps: 'dn', on: ['mkt'], fund: `份额少了 ${N} 份`, flows: [] }
    ]
  };
  const MODES = { cre: CR, red: RD };
  const FK = { money: '钱', stock: '' };
  const PS = { up: '↑ 上涨的压力', dn: '↓ 下跌的压力' };

  (function () {
    const el = $('fig1'); if (!el) return;
    const stage = el.querySelector('.pf-stage');
    const q = s => stage.querySelector(s);
    let cur = el.dataset.mode;
    const runs = {};
    // 交易所两行的说明沿用上一步，直到某一步改写
    function carry(md, i, k) { for (let j = i; j >= 0; j--) if (md.steps[j][k] !== undefined) return md.steps[j][k]; return ''; }
    function draw(m, i) {
      const md = MODES[m], s = md.steps[i];
      el.dataset.m = m;
      q('.f1-mid').textContent = usd(md.mid, 0, 2);
      q('.f1-pd').textContent = md.pd;
      q('.f1-tn').textContent = s.tot === 0 ? '不变' : (s.tot > 0 ? '+' : '−') + n0(Math.abs(s.tot)) + ' 份';
      q('.f1-tot').classList.toggle('cur', (s.on || []).includes('tot'));
      q('[data-q=etf]').textContent = carry(md, i, 'etf');
      q('[data-q=stk]').textContent = carry(md, i, 'stk');
      const pe = q('[data-p=etf]'), ps = q('[data-p=stk]');
      pe.textContent = s.pe ? PS[s.pe] : ''; pe.className = 'f1-ps' + (s.pe ? ' ' + s.pe : '');
      ps.textContent = s.ps ? PS[s.ps] : ''; ps.className = 'f1-ps' + (s.ps ? ' ' + s.ps : '');
      const hl = s.hl || [];
      const rows = [['cash', '现金', usd(m === 'cre' ? cashCr[i] : cashRd[i], 1, 2)], ['bk', '篮子', carry(md, i, 'bk') || '—'], ['sh', '份额', carry(md, i, 'sh') || '—']];
      q('.bx-l').innerHTML = rows.map(r => '<div class="' + (hl.includes(r[0]) ? 'hl' : '') + '"><dt>' + r[1] + '</dt><dd>' + r[2] + '</dd></div>').join('');
      q('.fund .bx-t').textContent = s.fund;
      ['mkt', 'ap', 'fund'].forEach(k => q('[data-b=' + k + ']').classList.toggle('cur', (s.on || []).includes(k)));
      q('.f1-flows').innerHTML = s.flows.length ? s.flows.map(f =>
        '<li class="fl ' + f[0] + '"><span class="fr">' + f[1] + '</span><span class="ar"><em>' + (FK[f[0]] ? FK[f[0]] + ' ' : '') + f[3] + '</em></span><span class="to">' + f[2] + '</span>' + (f[4] ? '<small>' + f[4] + '</small>' : '') + '</li>').join('')
        : '<li class="fl none">' + (i === 0 ? '这一步还没有东西移动' : '两边一起往中间推') + '</li>';
    }
    ['cre', 'red'].forEach(m => {
      const box = el.querySelector('.f1-run[data-m=' + m + ']');
      runs[m] = stepper(box, {
        steps: MODES[m].steps,
        render(i, st) { if (m === cur) draw(m, st ? MODES[m].steps.length - 1 : i); }
      });
    });
    function pick(m) {
      cur = m;
      el.querySelectorAll('button[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      el.querySelectorAll('.f1-run').forEach(b => { b.classList.toggle('idle', b.dataset.m !== m); b.hidden = b.dataset.m !== m; });
      el.querySelector('.f1-tm').textContent = MODES[m].title;
      if (isStatic()) runs[m].apply(); else runs[m].show(0);
    }
    el.querySelectorAll('button[data-m]').forEach(b => b.addEventListener('click', () => pick(b.dataset.m)));
    pick(cur);
    tables(el);
  })();

  /* ---------- 图 2：无套利区间 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const rng = $('fig2-p'), hard = $('fig2-hard');
    const k = () => (hard.checked ? D.HARD : 1);
    /* 横轴 −1.00% 到 +1.00%；区间两端、游标都由公式算出。宽屏画五个刻度，窄屏三个 */
    function axis(svg, W, narrow, p, b) {
      const L = narrow ? 16 : 34, R = W - L, Y = narrow ? 66 : 58;
      const x = v => L + (v + 1) / 2 * (R - L), f = v => x(v).toFixed(1);
      const g = [];
      g.push(`<rect class="band" x="${f(b.down)}" y="${Y - 14}" width="${(x(b.up) - x(b.down)).toFixed(1)}" height="28"/>`);
      g.push(`<line class="ax" x1="${L}" x2="${R}" y1="${Y}" y2="${Y}"/>`);
      (narrow ? [-1, 0, 1] : [-1, -0.5, 0, 0.5, 1]).forEach(v => {
        g.push(`<line class="tk" x1="${f(v)}" x2="${f(v)}" y1="${Y - 5}" y2="${Y + 5}"/><text class="lt" x="${f(v)}" y="${Y + 34}" text-anchor="${narrow && v === -1 ? 'start' : narrow && v === 1 ? 'end' : 'middle'}">${v === 0 ? '0' : pct(v)}</text>`);
      });
      g.push(`<line class="be" x1="${f(b.down)}" x2="${f(b.down)}" y1="${Y - 18}" y2="${Y + 14}"/><line class="be" x1="${f(b.up)}" x2="${f(b.up)}" y1="${Y - 18}" y2="${Y + 14}"/>`);
      g.push(`<text class="bl" x="${(x(b.down) - 4).toFixed(1)}" y="${Y - 22}" text-anchor="end">${pct(b.down)}</text><text class="bl" x="${(x(b.up) + 4).toFixed(1)}" y="${Y - 22}" text-anchor="start">${pct(b.up)}</text>`);
      const ry = narrow ? 14 : Y - 38;
      g.push(`<text class="rg" x="${narrow ? L : f(-0.6)}" y="${ry}" text-anchor="${narrow ? 'start' : 'middle'}">← 赎回有利</text><text class="rg" x="${narrow ? R : f(0.6)}" y="${ry}" text-anchor="${narrow ? 'end' : 'middle'}">申购有利 →</text>`);
      g.push(`<line class="cur" x1="${f(p)}" x2="${f(p)}" y1="${Y - 14}" y2="${Y + 14}"/><circle class="now" cx="${f(p)}" cy="${Y}" r="7"/>`);
      svg.innerHTML = g.join('');
    }
    function draw() {
      const p = +rng.value / 100, b = D.band(k()), r = D.point(p, k());
      const pl = p === 0 ? '0' : pct(p);
      $('fig2-pv').textContent = pl;
      rng.setAttribute('aria-valuetext', (p > 0 ? '溢价 ' : p < 0 ? '折价 ' : '') + pl.replace(/^[+−]/, ''));
      const act = { cre: '申购', red: '赎回', none: '不动' }[r.act];
      $('fig2-act').textContent = act;
      $('fig2-net').textContent = usd(r.net, 1, 2);
      $('fig2-band').textContent = '约 ±' + b.up.toFixed(2) + '%';
      let t;
      if (r.act === 'cre') t = `<b>申购</b>　买篮子、申购、卖份额，净赚 ${usd(r.net, 1, 2)}；份额被卖、篮子被买，两边往中间推`;
      else if (r.act === 'red') t = `<b>赎回</b>　买份额、赎回、卖股票，净赚 ${usd(r.net, 1, 2)}；份额被买、股票被卖，两边往中间推`;
      else t = `<b>不动</b>　在无套利区间之内：就算去${p < 0 ? '赎回' : '申购'}，也要亏 ${usd(r.net, 0, 2).replace('−', '')}`;
      const st = $('fig2-st'); st.innerHTML = t; st.dataset.state = r.act;
      axis($('fig2-w'), 640, false, p, b);
      axis($('fig2-n'), 340, true, p, b);
    }
    rng.addEventListener('input', draw);
    hard.addEventListener('change', draw);
    /* 方向键 ±0.01%（滑块自带）；PageUp / PageDown ±0.10% */
    rng.addEventListener('keydown', e => {
      if (e.key !== 'PageUp' && e.key !== 'PageDown') return;
      e.preventDefault();
      rng.value = Math.max(D.MIN, Math.min(D.MAX, +rng.value + (e.key === 'PageUp' ? 10 : -10)));
      draw();
    });
    draw();
    tables(fig);
  })();

  /* ---------- 图 4：同一个 5% 折价，两种读法 ---------- */
  (function () {
    const fig = $('fig4'); if (!fig) return;
    const sl = [0, 1, 2, 3].map(i => $('fig4-s' + i));
    const fmtP = v => (v === 0 ? '0' : v + '%');
    /* 横条：0 到 max($4.95, 两段之和)；超出 $4.95 的部分就是亏损 */
    function bar(svg, W, narrow, a, c, pr) {
      const L = 8, R = W - 8, Y = 30, H = 28;
      const top = Math.max(D.gapB, a + c), x = v => L + v / top * (R - L), f = v => x(v).toFixed(1);
      const g = [];
      const seg = (cls, v0, v1, t) => {
        if (v1 - v0 <= 1e-9) return;
        g.push(`<rect class="${cls}" x="${f(v0)}" y="${Y}" width="${(x(v1) - x(v0)).toFixed(1)}" height="${H}"/>`);
        if (x(v1) - x(v0) > (narrow ? 46 : 58)) g.push(`<text class="sv ${cls}" x="${((x(v0) + x(v1)) / 2).toFixed(1)}" y="${Y + 19}" text-anchor="middle">${t}</text>`);
      };
      seg('ov', 0, a, usd(a, 0, 2));
      seg('co', a, a + c, usd(c, 0, 2));
      if (pr > 0) seg('pr', a + c, D.gapB, usd(pr, 0, 2));
      g.push(`<rect class="frame" x="${L}" y="${Y}" width="${(x(D.gapB) - L).toFixed(1)}" height="${H}"/>`);
      g.push(`<line class="gap" x1="${f(D.gapB)}" x2="${f(D.gapB)}" y1="${Y - 12}" y2="${Y + H + 12}"/><text class="gl" x="${f(D.gapB)}" y="${Y - 16}" text-anchor="end">差价 ${usd(D.gapB)}</text>`);
      if (pr < 0) {
        g.push(`<path class="loss" d="M${f(D.gapB)} ${Y + H + 6}v6H${f(a + c)}v-6"/>`);
        const mx = (x(D.gapB) + x(a + c)) / 2;
        g.push(`<text class="ll" x="${Math.min(mx, R - 4).toFixed(1)}" y="${Y + H + 26}" text-anchor="${mx > R - 60 ? 'end' : 'middle'}">超出 ${usd(-pr, 0, 2)}：亏损</text>`);
      }
      svg.innerHTML = g.join('');
    }
    function draw(preset) {
      const v = sl.map(s => +s.value), s = v.reduce((p, q) => p + q, 0);
      v.forEach((x, i) => { $('fig4-v' + i).textContent = fmtP(x); sl[i].setAttribute('aria-valuetext', fmtP(x)); });
      const a = D.r2(D.NAVb * v[0] / 100), c = D.r2(D.NAVb * (v[1] + v[2] + v[3]) / 100 + D.FEEB / D.NB);
      const net = D.netB(s), pr = D.r2(net / D.NB);
      $('fig4-sum').textContent = fmtP(Math.round(s * 10) / 10);
      $('fig4-real').textContent = usd(D.realize(s));
      $('fig4-net').textContent = usd(net, 1) + (net > 0 ? ' 盈利' : net < 0 ? ' 亏损' : '');
      $('fig4-parts').innerHTML =
        `<div class="ov"><dt>净值高估</dt><dd>${usd(a, 0, 2)} / 份</dd></div>` +
        `<div class="co"><dt>成本<small>价差、冲击、持有成本和赎回费</small></dt><dd>${usd(c, 0, 2)} / 份</dd></div>` +
        `<div class="${pr < 0 ? 'ls' : 'pr'}"><dt>${pr < 0 ? '剩余利润：负的' : '剩余利润'}</dt><dd>${usd(pr, 1, 2)} / 份</dd></div>`;
      let t;
      if (net > 0) t = `<b>份额确实便宜</b>　扣完成本，AP 还能赚 ${usd(net, 1)}`;
      else if (net < 0) t = v[0] > 0 && v[0] >= v[1] + v[2] + v[3] ? `<b>份额并不便宜</b>　折价里很大一块是净值估高了，买份额去赎回要亏 ${usd(-net)}` : `<b>成本吃掉了折价</b>　买份额去赎回要亏 ${usd(-net)}`;
      else t = '<b>不赚不亏</b>';
      const st = $('fig4-st'); st.innerHTML = t; st.dataset.state = net > 0 ? 'win' : net < 0 ? 'loss' : 'even';
      bar($('fig4-w'), 640, false, a, c, pr);
      bar($('fig4-n'), 340, true, a, c, pr);
      const k = preset || Object.keys(D.PRESETS).find(key => D.PRESETS[key].every((x, i) => x === v[i]));
      $('fig4-seg').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
    }
    $('fig4-seg').addEventListener('click', e => {
      const b = e.target.closest('button[data-k]'); if (!b) return;
      D.PRESETS[b.dataset.k].forEach((x, i) => { sl[i].value = x; });
      draw(b.dataset.k);
    });
    sl.forEach(s => s.addEventListener('input', () => draw()));
    draw();
    tables(fig);
  })();

  window.S0304 = { D, MODES };
})();
