/* S09-04 的图。数字与模型在 data.js；不自动播放，没有动画。
 * 图 1：资本结构，指向、聚焦或点一段，列出组成它的各档；
 * 图 2、图 3：同一个组件「证券化分层瀑布图」的两种模式。图 2 只有「给定损失情景」；
 * 图 3 默认是「损失分布」，抽到的情景可以「送进瀑布」，在图 3 里切到给定损失情景，看这一次的损失怎样逐层分配 */
(function () {
  'use strict';
  const D = window.S0904Data, num = D.num;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const f = x => x.toFixed(1);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  const pressed = (sg, v) => sg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v)));

  /* ---------- 图 1：资本结构 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const tip = $('fig1-tip'), gs = [...fig.querySelectorAll('.g1')];
    const wan = x => '$' + num(Math.round(x / 1e4)) + ' 万';
    function show(i) {
      const g = D.groups[i];
      gs.forEach(e => e.classList.toggle('on', +e.dataset.g === i));
      const head = g.k === 'X' ? '超额抵押 · 无评级' : g.k + ' · ' + g.n + ' · 评级 ' + g.rate;
      tip.innerHTML = `<p class="f1-th"><b>${head}</b><span>占池子 ${g.pct.toFixed(2)}%，下面垫着 ${g.below ? g.below.toFixed(2) + '%' : '0'}</span></p>` +
        `<div class="tblw"><table class="bs"><thead><tr><th>档</th><th>金额</th><th>占池子</th><th>票面差额（LIBOR 之上）</th></tr></thead><tbody>` +
        g.tr.map(t => `<tr><td>${t[0]}</td><td class="n">${wan(t[1])}</td><td class="n">${t[2].toFixed(2)}%</td><td class="n">${t[3] == null ? '无' : D.spread(t[3])}</td></tr>`).join('') +
        `</tbody></table></div>` + (g.k === 'X' ? '<p class="f1-tn">没有票面利率，平时拿其余各层付完之后剩下的现金，亏损来了最先被吃掉</p>' : '');
    }
    gs.forEach(e => {
      const i = +e.dataset.g;
      e.addEventListener('mouseenter', () => show(i));
      e.addEventListener('focus', () => show(i));
      e.addEventListener('click', () => show(i));
      e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); show(i); } });
    });
    show(5);
    tables(fig);
  })();

  /* ---------- 组件：模式一「给定损失情景」 ---------- */
  function Tower(root, st, onChange) {
    const id = root.id, r = $(id + '-L'), lv = $(id + '-Lv'), svg = root.querySelector('.tw-svg');
    const head = root.querySelector('.tw-head'), rows = root.querySelector('.tw-rows'), sum = root.querySelector('.tw-sum'), live = root.querySelector('.sr');
    const segs = [...root.querySelectorAll('.tw-ctl .seg')];
    const K = 7.4, TOP = 24, GY = TOP + 45 * K, X0 = 22, X1 = 196;
    const y = v => GY - v * 100 * K;
    function draw(w) {
      const g = [], A = w.A, s = w.s;
      // 地面以下：超额利差
      if (s > 0) {
        const sb = GY + s * 100 * K;
        g.push(`<rect class="sp" x="${X0}" y="${GY}" width="${X1 - X0}" height="${f(sb - GY)}"/>`);
        if (w.absorbed > 0) g.push(`<rect class="wt" x="${X0}" y="${f(sb - w.absorbed * 100 * K)}" width="${X1 - X0}" height="${f(w.absorbed * 100 * K)}"/>`);
        g.push(`<text class="sl sp-t" x="${X0 + 10}" y="${f((GY + sb) / 2 + 4)}">超额利差 ${D.lpc(s)}</text>`);
      }
      // 三层
      const fl = [[0, D.EQ, '次级层', 'eq'], [D.EQ, A, '中间层', 'mz'], [A, 0.45, '高级层', 'sn']];
      fl.forEach(([a, b, n, k]) => g.push(`<rect class="fl ${k}" x="${X0}" y="${f(y(b))}" width="${X1 - X0}" height="${f(y(a) - y(b))}"/>`));
      // 水位
      if (w.eff > 0) g.push(`<rect class="wt" x="${X0}" y="${f(y(w.eff))}" width="${X1 - X0}" height="${f(w.eff * 100 * K)}"/><line class="wl" x1="${X0}" x2="${X1 + 6}" y1="${f(y(w.eff))}" y2="${f(y(w.eff))}"/>`);
      fl.forEach(([a, b], i) => g.push(`<line class="fd" x1="${X0}" x2="${X1}" y1="${f(y(a))}" y2="${f(y(a))}"/>`));
      // 楼层文字
      w.tr.forEach((t, i) => {
        const a = fl[i][0], b = fl[i][1], top = y(b), bot = y(a);
        const ty = i === 2 ? bot - 34 : (top + bot) / 2 - 6;
        const lab = `${t.name} · ${D.wan(t.b - t.a)}`;
        g.push(`<text class="fn" x="${X0 + 10}" y="${f(ty)}">${lab}</text>`);
        g.push(`<text class="fv${t.loss > 0 ? ' hit' : ''}" x="${X0 + 10}" y="${f(ty + 20)}">${t.loss > 0 ? '亏 ' + D.wan(t.loss) + '（' + D.own(t.own) + '）' : '不亏'}</text>`);
      });
      // 顶上的断口：高级层一直到 100%
      g.push(`<path class="brk" d="M${X0 - 4} ${TOP + 4}l10 -6l10 6l10 -6l10 6l10 -6l10 6l10 -6l10 6l10 -6l10 6l10 -6l10 6l10 -6l10 6l10 -6l10 6l10 -6l4 2"/>`);
      g.push(`<text class="sl" x="${X1 + 8}" y="${TOP + 4}">往上到 100%</text>`);
      g.push(`<line class="gd" x1="${X0 - 10}" x2="${X1 + 10}" y1="${GY}" y2="${GY}"/>`);
      // 右侧刻度：0、8%、A
      [[0, '0'], [D.EQ, '8%'], [A, D.lpc(A)]].forEach(([v, t]) => g.push(`<text class="tk" x="${X1 + 8}" y="${f(y(v) + 4)}">${t}</text>`));
      if (w.eff > 0) {
        // 水位标签放在水位线上方；碰到右侧刻度就换到线下方，再不行往外挪
        const ticks = [0, D.EQ, A].map(v => y(v) + 4), yw = y(w.eff);
        const ly = [yw - 6, yw + 17, yw - 22, yw + 33].find(c => ticks.every(t => Math.abs(t - c) >= 17) && c > TOP + 20 && c < GY - 4);
        g.push(`<text class="wv" x="${ly == null ? X1 + 40 : X1 + 8}" y="${f(ly == null ? yw + 4 : ly)}">水位 ${D.lpc(w.eff)}</text>`);
      }
      svg.innerHTML = g.join('');
    }
    function render() {
      const w = D.waterfall(st.L, st.s, st.A);
      r.value = String(Math.round(st.L * 100));
      lv.textContent = D.lpc(st.L);
      r.setAttribute('aria-valuetext', D.lpc(st.L));
      segs.forEach(sg => pressed(sg, st[sg.dataset.k]));
      draw(w);
      head.innerHTML = `池子亏 <b>${D.lpc(st.L)}</b>，即 <b>${D.wan(st.L)}</b>` + (st.s > 0 ? `。超额利差先吸收 ${D.wan(w.absorbed)}，落到本金上的是 <b>${D.wan(w.eff)}</b>` : '');
      rows.innerHTML = w.tr.slice().reverse().map(t => `<li class="${t.k}${t.loss > 0 ? ' hit' : ''}"><span class="rn">${t.name}<small>本层 ${D.wan(t.b - t.a)}</small></span><span class="rb" aria-hidden="true"><i style="width:${(t.own * 100).toFixed(1)}%"></i></span><span class="rv">${t.loss > 0 ? '亏 ' + D.wan(t.loss) + '<small>占本层 ' + D.own(t.own) + '</small>' : '不亏'}</span></li>`).join('');
      const tot = w.tr.reduce((a, t) => a + t.loss, 0);
      sum.innerHTML = `三层合计 <b>${D.wan(tot)}</b> = 池子落到本金上的损失 <b>${D.wan(w.eff)}</b>`;
      const say = w.tr.map(t => t.loss > 0 ? `${t.name}亏 ${D.wan(t.loss)}` : `${t.name}不亏`).join('，');
      live.textContent = `池子损失 ${D.lpc(st.L)}${st.s > 0 ? '，超额利差先吸收 ' + D.lpc(w.absorbed) : ''}，${say}`;
    }
    r.addEventListener('input', () => { st.L = +r.value / 100; render(); if (onChange) onChange(); });
    segs.forEach(sg => sg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      st[sg.dataset.k] = +b.dataset.v; render(); if (onChange) onChange();
    }));
    root.querySelector('[data-a=reset]').addEventListener('click', () => { st.L = D.BASE.L; st.A = D.BASE.A; st.s = D.BASE.s; render(); if (onChange) onChange(); });
    render();
    return { render };
  }

  /* ---------- 组件：模式二「损失分布」 ---------- */
  function Dist(root, st, onSend) {
    const id = root.id, r = $(id + '-r'), rv = $(id + '-rv'), svg = root.querySelector('.ds-svg');
    const tb = root.querySelector('.ds-t tbody'), pool = root.querySelector('.ds-pool'), req = root.querySelector('.ds-req'), live = root.querySelector('.sr');
    const drawP = root.querySelector('.ds-draw'), drawT = root.querySelector('.ds-dt');
    const segs = [...root.querySelectorAll('.ds-ctl .seg')];
    let gen, last, many, nDrawn;
    const restart = () => { gen = D.draws(D.SEED); last = null; many = []; nDrawn = 0; };
    restart();

    function chart(R) {
      const narrow = root.clientWidth < 520;
      const W = narrow ? 300 : 640, T = 58, PH = 150, B = T + PH, H = B + 62, L0 = 10, L1 = W - 10;
      const x = v => L0 + v * 100 / 40 * (L1 - L0), bw = (L1 - L0) / 40;
      const g = [], s = R.s, A = R.A;
      svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
      g.push(`<rect class="zone" x="${f(x(A + s))}" y="${T}" width="${f(Math.max(0, x(0.40) - x(A + s)))}" height="${PH}"/>`);
      const mx = Math.max(...R.hist);
      R.hist.forEach((m, k) => {
        if (m <= 0) return;
        const h = m / mx * (PH - 8), cls = k >= Math.round((A + s) * 100) ? 'sn' : k >= Math.round((D.EQ + s) * 100) ? 'mz' : 'eq';
        g.push(`<rect class="bar ${cls}" x="${f(x(k / 100) + 0.6)}" y="${f(B - h)}" width="${f(bw - 1.2)}" height="${f(h)}"/>`);
      });
      g.push(`<line class="ax" x1="${L0}" x2="${L1}" y1="${B}" y2="${B}"/>`);
      [0, 10, 20, 30, 40].forEach(v => g.push(`<line class="tk" x1="${f(x(v / 100))}" x2="${f(x(v / 100))}" y1="${B}" y2="${B + 5}"/><text class="tl" x="${f(x(v / 100))}" y="${B + 18}" text-anchor="${v === 0 ? 'start' : v === 40 ? 'end' : 'middle'}">${v}%</text>`));
      g.push(`<text class="mx" x="${L1 - 2}" y="${T + 14}" text-anchor="end">最高一柱 ${D.pc(mx, 1)}</text>`);
      const lab = (xx, yy, t, cls) => {
        const w = t.length * (narrow ? 10.5 : 11.5);
        const end = xx + 4 + w > W - 4;
        return `<text class="${cls}" x="${f(end ? xx - 4 : xx + 4)}" y="${yy}" text-anchor="${end ? 'end' : 'start'}">${t}</text>`;
      };
      [[s, '次级层起点', 15], [D.EQ + s, '中间层起点', 33], [A + s, '高级层起点', 51]].forEach(([v, t, yy]) => {
        g.push(`<line class="cut" x1="${f(x(v))}" x2="${f(x(v))}" y1="${yy - 10}" y2="${B}"/>`);
        g.push(lab(x(v), yy, `${t} ${D.lpc(v)}`, 'cl'));
      });
      many.forEach((z, i) => { const L = D.lossGivenZ(z, R.p, R.rho); g.push(`<circle class="dot${L > A + s ? ' hit' : ''}" cx="${f(x(Math.min(L, 0.4)))}" cy="${B + 28 + (i % 4) * 3}" r="2.6"/>`); });
      if (last != null) {
        const L = D.lossGivenZ(last, R.p, R.rho);
        g.push(`<line class="dr" x1="${f(x(L))}" x2="${f(x(L))}" y1="${T}" y2="${B + 40}"/><circle class="drc" cx="${f(x(L))}" cy="${T}" r="5"/>`);
        g.push(lab(x(L), B + 54, `这一次：池子亏 ${D.lpc(L)}`, 'dl'));
      }
      svg.innerHTML = g.join('');
    }
    function render() {
      const R = D.dist(st.p, st.rho, st.A, st.s);
      r.value = String(Math.round(st.rho / D.RHO_STEP));
      rv.textContent = D.rho(st.rho);
      r.setAttribute('aria-valuetext', D.rho(st.rho));
      segs.forEach(sg => pressed(sg, st[sg.dataset.k]));
      chart(R);
      tb.innerHTML = R.tr.slice().reverse().map(t => `<tr class="${t.k}"><td>${t.name}<small>${D.lpc(t.a)}–${t.k === 'sn' ? '100%' : D.lpc(t.b)}</small></td><td class="n">${D.prob(t.hit, st.rho)}</td><td class="n">${D.etl(t.etl)}</td><td><b>${t.rate}</b></td></tr>`).join('');
      const items = [['池子平均损失', D.pc(R.mean, 1)], ['最坏 1% 的情景，损失至少', D.pc(R.q99, 1)]];
      if (many.length) items.push([`已抽 ${many.length} 个情景，高级层受损`, many.filter(z => D.lossGivenZ(z, st.p, st.rho) > st.A + st.s).length + ' 个']);
      pool.innerHTML = items.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');
      const ok = R.req <= st.A + 1e-12;
      req.innerHTML = `按教学标尺，要使高级层达到 AAA，下面至少要垫 <b>${D.pc(R.req, 1)}</b>；现在垫着 ${D.lpc(st.A)}，${ok ? '够了' : '不够'}`;
      if (last != null) {
        const L = D.lossGivenZ(last, st.p, st.rho), eff = Math.max(L - st.s, 0);
        drawP.hidden = false;
        drawT.textContent = `第 ${nDrawn} 个情景：共同因素 Z = ${last.toFixed(2).replace('-', '−')}，池子亏 ${D.lpc(L)}` + (eff > st.A ? '，高级层受损' : eff > D.EQ ? '，吃穿了次级层，落到中间层' : '');
      } else drawP.hidden = true;
      const sr = R.tr[2];
      live.textContent = `ρ = ${D.rho(st.rho)}：高级层受损概率 ${D.prob(sr.hit, st.rho)}，评级 ${sr.rate}`;
    }
    r.addEventListener('input', () => { st.rho = Math.round(+r.value * D.RHO_STEP * 100) / 100; render(); });
    segs.forEach(sg => sg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      st[sg.dataset.k] = +b.dataset.v; render();
    }));
    root.querySelector('.ds-act').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.a === 'one') { last = gen(); nDrawn++; }
      else if (b.dataset.a === 'hundred') { for (let i = 0; i < 100; i++) many.push(gen()); nDrawn += 100; if (many.length > 1000) many = many.slice(-1000); }
      else { restart(); Object.assign(st, { p: D.BASE.p, rho: D.BASE.rho, A: D.BASE.A, s: D.BASE.s }); }
      render();
    });
    drawP.querySelector('[data-a=send]').addEventListener('click', () => { if (last != null) onSend(D.lossGivenZ(last, st.p, st.rho)); });
    let narrowWas = root.clientWidth < 520;
    window.addEventListener('resize', () => { const n = root.clientWidth < 520; if (n !== narrowWas) { narrowWas = n; render(); } });
    render();
    return { render, get last() { return last; } };
  }

  /* ---------- 图 2 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const st = { L: D.BASE.L, A: D.BASE.A, s: D.BASE.s };
    const t = Tower($('fig2-w'), st);
    tables(fig);
    window.S0904 = Object.assign(window.S0904 || {}, { D, fig2: { st, t } });
  })();

  /* ---------- 图 3 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const st = { p: D.BASE.p, rho: D.BASE.rho, A: D.BASE.A, s: D.BASE.s, L: D.BASE.L };
    const dsEl = $('fig3-d'), twBox = fig.querySelector('.f3-tw'), modeSeg = $('fig3-mode');
    let tw = null, ds;
    function mode(m, focus) {
      modeSeg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      dsEl.hidden = m !== 'ds'; twBox.hidden = m !== 'tw';
      if (m === 'tw') { if (!tw) tw = Tower($('fig3-w'), st); else tw.render(); if (focus) $('fig3-w-L').focus(); }
      else { ds.render(); if (focus) dsEl.querySelector('[data-a=one]').focus(); }
    }
    ds = Dist(dsEl, st, L => { st.L = L; mode('tw', true); });
    modeSeg.addEventListener('click', e => { const b = e.target.closest('button'); if (b) mode(b.dataset.m); });
    twBox.querySelector('[data-a=back]').addEventListener('click', () => mode('ds', true));
    tables(fig);
    window.S0904 = Object.assign(window.S0904 || {}, { fig3: { st, ds, mode, get tw() { return tw; } } });
  })();
})();
