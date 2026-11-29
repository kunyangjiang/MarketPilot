/* S07-02 的图。数字在 data.js；不自动播放。
 * 图 1：交出一个数，再分 7 步看推理层级和实验；图 2：四场实验的平均数折线，分 4 轮画出；图 3（两处）：点格子判断谁想单独改 */
(function () {
  'use strict';
  const D = window.S0702Data, f1 = D.f1;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = v => { if (v) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：猜平均数的三分之二 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const msg = $('fig1-msg'), dist = $('fig1-d'), inp = $('fig1-x'), clr = $('fig1-clr');
    let X = null;
    const L = D.LEVELS, E = D.EXP.target;
    /* 每一步：亮出哪些标记（k = 到第几步为止）、这一步用来算距离的数、说明文字 */
    const steps = [
      { label: '第 0 层：不考虑别人', what: '不去想别人，随便写一个数。如果很多人随便写，平均数大约是 50。', why: '目标数是平均数的三分之二，所以这时目标约 33.3。', learn: '没有一个「正确的数」在等你：好不好，全看别人写了什么。', t: L[0] },
      { label: '第 1 层', what: `我猜别人在第 0 层，平均约 50，目标就是 50 的三分之二，约 ${f1(L[1])}。我写 ${f1(L[1])}。`, why: '多想一层，就把「别人」往下推一层。', learn: '每多想一层，就再乘一次三分之二。', t: L[1] },
      { label: '第 2 层', what: `我猜别人都在第 1 层，都写 ${f1(L[1])} 左右，目标就是约 ${f1(L[2])}。`, why: '这一层的人，把别人当成第 1 层来应对。', learn: '在真实的实验里，赢的往往是这一层附近的人。', t: L[2] },
      { label: '第 3 层', what: `我猜别人都在第 2 层，目标约 ${f1(L[3])}。`, why: '这正是凯恩斯说的「第三层」：猜一般意见认为一般意见会是什么。', learn: '再往下，数字越来越小。', t: L[3] },
      { label: '第 4、5 层', what: `第 4 层约 ${f1(L[4])}，第 5 层约 ${f1(L[5])}。`, why: '要从 50 推到 1 以下，得推到第 10 层。', learn: '每一层都比上一层更靠近 0。', t: L[5] },
      { label: '一直推下去', what: '所有人都推到底：人人写 0，平均数是 0，目标也是 0，大家并列。', why: '别人都写 0，你改写任何正数，只会离目标更远。', learn: '均衡：人人写 0，谁也不想单独改。', t: 0 },
      { label: '真实的实验', what: `内格尔 1995 年的实验里，目标数为三分之二的四场，第一轮平均 ${D.EXP.mean}，中位数 ${D.EXP.median}，目标约 ${f1(E)}。`, why: '没有一个人写 0；离目标最近的，是大约第 2 层的人。', learn: '要赢，不是比别人想得都深，而是恰好比大多数人多想一步。', t: E }
    ];

    function draw(svg, W, narrow, k) {
      const A = narrow ? 100 : 96, Lm = narrow ? 14 : 30, R = W - (narrow ? 14 : 30), x = v => Lm + v / 100 * (R - Lm), f = v => v.toFixed(1);
      const g = [];
      g.push(`<line class="ax" x1="${Lm}" x2="${R}" y1="${A}" y2="${A}"/>`);
      for (const t of [0, 25, 50, 75, 100]) g.push(`<line class="tk0" x1="${f(x(t))}" x2="${f(x(t))}" y1="${A - 4}" y2="${A + 4}"/><text class="n0" x="${f(x(t))}" y="${A + 16}" text-anchor="${t === 0 ? 'start' : t === 100 ? 'end' : 'middle'}">${t}</text>`);
      /* 标记：row 行位（A1/A2 在轴上方，B1/B2 在轴下方） */
      const base = narrow ? { A1: [62, 76], A2: [30, 44], B1: [132, 146], B2: [166, 180] } : { A1: [66], A2: [40], B1: [134], B2: [166] };
      const marks = [
        { s: 1, v: L[0], row: 'A1', w: ['第 0 层：约 ' + f1(L[0])], n: ['第 0 层', '约 ' + f1(L[0])] },
        { s: 2, v: L[1], row: 'B1', w: ['第 1 层：约 ' + f1(L[1])], n: ['第 1 层', '约 ' + f1(L[1])] },
        { s: 3, v: L[2], row: 'A1', w: ['第 2 层：约 ' + f1(L[2])], n: ['第 2 层', '约 ' + f1(L[2])] },
        { s: 4, v: L[3], row: 'B1', w: ['第 3 层：约 ' + f1(L[3])], n: ['第 3 层', '约 ' + f1(L[3])] },
        { s: 5, v: L[4], v2: L[5], row: 'A2', w: ['第 4、5 层：约 ' + f1(L[4]) + '、约 ' + f1(L[5])], n: ['第 4、5 层', '约 ' + f1(L[4]) + '、' + f1(L[5])], start: true },
        { s: 6, v: 0, row: 'B2', w: ['均衡：人人写 0'], n: ['均衡', '人人写 0'], start: true },
        { s: 7, v: E, row: 'B2', w: ['内格尔的实验：第一轮目标约 ' + f1(E)], n: ['实验：', '目标约 ' + f1(E)], exp: true, start: true }
      ];
      marks.forEach(mk => {
        if (mk.s > k) return;
        const cur = mk.s === k, lines = narrow ? mk.n : mk.w, ys = base[mk.row], above = mk.row[0] === 'A';
        const stemTo = above ? ys[0] - (narrow ? 12 : 12) : ys[0] - 12;
        const xs = [mk.v].concat(mk.v2 !== undefined ? [mk.v2] : []);
        xs.forEach(v => g.push(`<line class="stem${cur ? ' cur' : ''}${mk.exp ? ' exp' : ''}" x1="${f(x(v))}" x2="${f(x(v))}" y1="${A}" y2="${above ? ys[ys.length - 1] + 6 : ys[0] - 12}"/>`));
        const tx = mk.start ? (mk.exp && !narrow ? x(mk.v) - 8 : x(mk.v) - (narrow ? 0 : 0)) : x(mk.v);
        const anchor = mk.start ? 'start' : 'middle';
        lines.forEach((ln, i) => g.push(`<text class="ml${cur ? ' cur' : ''}${mk.exp ? ' exp' : ''}" x="${f(Math.max(4, tx))}" y="${ys[i] !== undefined ? ys[i] : ys[0]}" text-anchor="${anchor}">${ln}</text>`));
      });
      if (X !== null) {
        g.push(`<path class="you" d="M${f(x(X))},${A - 2} l-7,-13 h14 z"/>`);
        g.push(`<text class="yl" x="${f(Math.min(Math.max(x(X), Lm + 18), R - 18))}" y="${narrow ? 12 : 16}" text-anchor="middle">你：${X}</text>`);
        if (!narrow) g.push(`<line class="yline" x1="${f(x(X))}" x2="${f(x(X))}" y1="${narrow ? 16 : 20}" y2="${A - 15}"/>`);
      }
      svg.innerHTML = g.join('');
    }
    function nums(k) {
      if (X === null) { dist.hidden = true; return; }
      const t = steps[k - 1].t, d = Math.abs(X - t);
      dist.hidden = false;
      dist.textContent = k === 7 ? `你的数 ${X} 离实验第一轮的目标约 ${f1(E)} 有 ${d.toFixed(1)}` : k === 6 ? `你的数 ${X} 离均衡 0 有 ${d.toFixed(1)}` : `如果别人都在上一层，这一层写约 ${f1(t)}；你的数 ${X} 离它有 ${d.toFixed(1)}`;
    }
    const sp = stepper(fig, {
      steps,
      render(i, st) {
        const k = st ? 7 : i + 1;
        draw($('fig1-w'), 640, false, k); draw($('fig1-s'), 340, true, k);
        nums(st ? 7 : k);
      },
      reset() { X = null; inp.value = ''; msg.textContent = ''; clr.hidden = true; }
    });
    $('fig1-form').addEventListener('submit', e => {
      e.preventDefault();
      const raw = inp.value.trim().replace('．', '.');
      if (!/^\d+(\.\d)?$/.test(raw) || +raw < 0 || +raw > 100) { msg.textContent = '请写 0 到 100 之间的数，最多一位小数'; return; }
      X = +raw; X = Math.round(X * 10) / 10;
      msg.textContent = `你写了 ${X}。点「下一步」，看它和每一层的目标差多远`;
      clr.hidden = false;
      sp.apply();
    });
    clr.addEventListener('click', () => { X = null; inp.value = ''; msg.textContent = ''; clr.hidden = true; sp.apply(); inp.focus(); });
    tables(fig);
  })();

  /* ---------- 图 2：四个房间，四轮下来 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const hl = $('fig2-hl');
    const DASH = ['', '9 5', '2 5', '10 4 2 4'];
    function draw(svg, W, narrow, k) {
      const Lm = 40, R = W - (narrow ? 84 : 110), T = 26, B = 250, y = v => B - v / 45 * (B - T), x = i => Lm + i / 3 * (R - Lm), f = v => v.toFixed(1);
      const g = [];
      for (const v of [0, 15, 30, 45]) g.push(`<line class="gr" x1="${Lm}" x2="${R}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="tk" x="${Lm - 6}" y="${f(y(v) + 4)}" text-anchor="end">${v}</text>`);
      g.push(`<line class="zr" x1="${Lm}" x2="${R}" y1="${y(0)}" y2="${y(0)}"/><text class="eqt" x="${Lm + 6}" y="${f(y(0) - 7)}">均衡：0</text>`);
      for (let i = 0; i < 4; i++) g.push(`<text class="tk" x="${f(x(i))}" y="${B + 22}" text-anchor="middle">第 ${i + 1} 轮</text>`);
      D.ROOMS.forEach((rm, si) => {
        const pts = rm.v.slice(0, k);
        g.push(`<polyline class="ln" style="stroke-dasharray:${DASH[si]}" points="${pts.map((v, i) => f(x(i)) + ',' + f(y(v))).join(' ')}"/>`);
        pts.forEach((v, i) => g.push(`<circle class="pt" cx="${f(x(i))}" cy="${f(y(v))}" r="4"/>`));
      });
      if (k === 4) {
        const ends = D.ROOMS.map((rm, si) => ({ si, y: y(rm.v[3]), v: rm.v[3], n: rm.name })).sort((a, b) => a.y - b.y);
        for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 15) ends[i].y = ends[i - 1].y + 15;
        ends.forEach(e => g.push(`<text class="el" x="${f(R + 10)}" y="${f(e.y + 4)}">${e.n} ${e.v.toFixed(1)}</text>`));
      }
      svg.innerHTML = g.join('');
    }
    const vs = k => D.ROOMS.map(r => `${r.name} ${r.v[k - 1].toFixed(1)}`).join('，');
    const steps = [
      { label: '第 1 轮', what: `四场第一轮的平均数：${vs(1)}。`, why: '同一组人连玩四轮，每轮结束后公开所有人写的数、平均数和目标数。', learn: '第一轮都在 30 多，离 0 很远。' },
      { label: '第 2 轮', what: `第 2 轮的平均数：${vs(2)}。`, why: '人们看到了上一轮的结果，开始往下调。', learn: '四场都比上一轮低。' },
      { label: '第 3 轮', what: `第 3 轮的平均数：${vs(3)}。`, why: '数字一路往下，但还在 10 到 20 之间徘徊。', learn: '每场每轮都比上一轮低。' },
      { label: '第 4 轮', what: `第 4 轮的平均数：${vs(4)}。`, why: '四轮下来，平均数在 3.2 到 16.7 之间。', learn: '往 0 走，却没有一场走到 0。' }
    ];
    stepper(fig, {
      steps,
      render(i, st) {
        const k = st ? 4 : i + 1;
        draw($('fig2-w'), 640, false, k); draw($('fig2-s'), 340, true, k);
        hl.hidden = !(st || k === 4);
      }
    });
    tables(fig);
  })();

  /* ---------- 图 3：两张收益表（同一个组件出现两次） ---------- */
  function fig3(fig) {
    if (!fig) return;
    const st = D.PAGES.map(() => ({ seen: new Set(), all: false, cur: null }));
    const pages = [...fig.querySelectorAll('.f3-pg')];
    let page = +fig.dataset.page;
    const cells = pages.map((pgEl, pi) => {
      const pg = D.PAGES[pi], grid = pgEl.querySelector('.f3-grid');
      grid.innerHTML = '<span class="gh corner">你选 / 对方选</span>' + pg.cols.map(c => `<span class="gh">对方选${c}</span>`).join('') +
        pg.rows.map((rw, r) => `<span class="gh row">你选${rw}</span>` + pg.cols.map((c, k) => `<button type="button" class="cell" data-r="${r}" data-c="${k}" aria-pressed="false" aria-label="你选${rw}，对方选${c}：你得 ${pg.pay[r][k][0]}，对方得 ${pg.pay[r][k][1]}"><b>${pg.pay[r][k][0]}，${pg.pay[r][k][1]}</b><small></small></button>`).join('')).join('');
      return [...grid.querySelectorAll('.cell')];
    });
    function render() {
      const sta = isStatic();
      pages.forEach((pgEl, pi) => {
        const pg = D.PAGES[pi], s = st[pi], q = pgEl.querySelector('.f3-q');
        pgEl.hidden = !sta && pi !== page;
        const show = sta || s.all;
        cells[pi].forEach(btn => {
          const r = +btn.dataset.r, c = +btn.dataset.c, a = D.analyse(pg, r, c);
          const key = r * 2 + c, clicked = s.seen.has(key), sel = !sta && s.cur === key;
          btn.classList.toggle('sel', sel);
          btn.setAttribute('aria-pressed', String(sel));
          btn.classList.toggle('eq', a.eq && (show || clicked));
          const sm = btn.querySelector('small');
          sm.textContent = a.eq && (show || clicked) ? '均衡' : '';
          btn.classList.remove('tgt');
        });
        if (!sta && s.cur !== null) {
          const r = s.cur >> 1, c = s.cur & 1, a = D.analyse(pg, r, c);
          if (a.me.better) { const b = cells[pi][a.rr * 2 + c]; b.classList.add('tgt'); }
          if (a.op.better) { const b = cells[pi][r * 2 + a.cc]; b.classList.add('tgt'); }
          const line = (who, o, to) => `<p><b>${who}单独改成「${o.to_label}」</b>：从 ${o.from} 变成 ${o.to}，${o.better ? '<span class="want">想改</span>' : o.to === o.from ? '不变，不想改' : '会更差，不想改'}</p>`;
          q.innerHTML = line('你', a.me) + line('对方', a.op) + `<p class="res">${a.eq ? '两个人都不想单独改：这一格是均衡' : '至少有一个人想改：这一格不是均衡'}</p>`;
        } else q.innerHTML = sta ? '' : '<p class="hint">点任何一格看看</p>';
        pgEl.querySelector('.f3-fin').hidden = !(sta || s.all || s.seen.size === 4);
        if (sta) { pgEl.querySelectorAll('.f3-q').forEach(e => { e.hidden = true; }); } else q.hidden = false;
      });
      fig.querySelectorAll('button[data-pg]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.pg === page)));
      fig.querySelector('.f3-tm').textContent = D.PAGES[page].tab;
    }
    pages.forEach((pgEl, pi) => {
      pgEl.querySelector('.f3-grid').addEventListener('click', e => {
        const b = e.target.closest('.cell'); if (!b) return;
        const key = +b.dataset.r * 2 + +b.dataset.c;
        st[pi].cur = key; st[pi].seen.add(key); render();
      });
      pgEl.querySelector('.f3-bar').addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        if (b.dataset.a === 'all') st[pi].all = true; else { st[pi].all = false; st[pi].seen.clear(); st[pi].cur = null; }
        render();
      });
    });
    fig.querySelectorAll('button[data-pg]').forEach(b => b.addEventListener('click', () => { page = +b.dataset.pg; render(); }));
    render(); onMode(render);
    tables(fig);
  }
  fig3($('fig3')); fig3($('fig3b'));

  window.S0702 = { D };
})();
