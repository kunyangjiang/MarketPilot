/* S07-05 的图。模型在 model.js，画线在 plot.js（课程页生成时与这里用同一份代码）。
 * 图 1：点「显示数字」才现场计算并显示；图 2、图 3：分步图；图 4：点格子才现场算一次运行并画出。不自动播放 */
(function () {
  'use strict';
  const M = window.FWModel, P = window.S0705Plot, { fmt, int } = P;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const B0 = M.BASE;

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：两段一万天 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const btn = $('fig1-go'); let shown = false, done = false;
    function fill() {
      const segs = { A: M.simulate(M.params({ an: 0, ap: 0 }), { seed: 1 }), B: M.simulate(B0, { seed: 1 }) };
      for (const k of ['A', 'B']) {
        const s = M.summary(segs[k].r), row = fig.querySelector('.f1-row[data-seg=' + k + ']');
        row.querySelector('[data-v=k]').textContent = fmt(s.k);
        row.querySelector('[data-v=t4]').textContent = s.t4 + ' 天';
        row.querySelector('[data-v=a10]').textContent = fmt(s.a[10]);
      }
      done = true;
    }
    function set(v) {
      shown = v; if (v && !done) fill();
      fig.classList.toggle('shown', v);
      btn.setAttribute('aria-expanded', String(v));
      btn.textContent = v ? '遮住数字' : '显示数字';
      $('fig1-live').hidden = !v;
    }
    btn.addEventListener('click', () => set(!shown));
    const st = s => { if (s) set(true); };
    st(isStatic()); onMode(st);
    tables(fig);
  })();

  /* ---------- 图 2：模型里的一天 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const stage = fig.querySelector('.pf-stage');
    stepper(fig, {
      steps: [
        { label: '基本面型下单', what: '订单 = 0.12 ×（基本价值 − 价格）+ 噪声，噪声的标准差是 0.758。', why: '价格低于价值就买，高于就卖；偏离越远，订单越大。', learn: '基本价值固定不变，是模型里唯一的「锚」。' },
        { label: '趋势型下单', what: '订单 = 1.50 ×（今天的价格 − 昨天的价格）+ 噪声，噪声的标准差是 2.087。', why: '涨了买，跌了卖。', learn: '趋势型的噪声比基本面型大得多。' },
        { label: '做市商定价', what: '两类订单按人数比例加总，价格调整 = 0.01 × 买卖之差。旁边是走一遍的例子：0.7 × 0.488 + 0.3 ×（−0.985）≈ 0.0461，价格调高约 0.046%。', why: '买的多于卖的，价格就上调。', learn: '去掉噪声只剩 −0.0039：规则说往下，噪声说往上，最后听的是噪声。' },
        { label: '收盘后换组', what: '吸引力 = 偏好（−0.327）+ 从众（1.79 × 两组比例之差）+ 偏离回归（18.43 × 偏离的平方）。S 形曲线把吸引力换成第二天基本面型的比例。', why: '人多的一组更吸引人，价格偏得远又把人拉回基本面型。', learn: '吸引力为 0 时两组各占一半。' },
        { label: '第二天', what: '第二天的人数比例带回第 1 步，重新开始。', why: '人数比例决定这一天的噪声有多大。', learn: '人数会不会起落，是整个模型的要害。' }
      ],
      render(i, st) { reveal(stage, i + 1, st); }
    });
    tables(fig);
  })();

  /* ---------- 图 3：动荡的时候，谁在市场上 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const stage = fig.querySelector('.pf-stage');
    const hi = fig.dataset.hi, lo = fig.dataset.lo, mhi = fig.dataset.mhi, mlo = fig.dataset.mlo;
    stepper(fig, {
      steps: [
        { label: '每天的回报', what: 'B 段（原文参数，随机种子 1）的一万天日回报。', why: '先只看价格：大的涨跌扎堆出现。', learn: '动荡和平静一段一段地交替。' },
        { label: '加上趋势型的比例', what: '下图是当天趋势型占的比例，0 到 100%。', why: '比例每天都在变，大部分时间在两成到五成之间起落。', learn: '对着上下两条图找：比例高的时候，上图在做什么？' },
        { label: '标出趋势型过半的日子', what: `斜纹竖条标出趋势型过半的日子。这样的日子有 ${hi} 天，绝对回报平均约 ${mhi}%；趋势型不到两成的 ${lo} 天，平均约 ${mlo}%。`, why: '趋势型的噪声更大，人多的日子晃动就大。', learn: '涨跌最大的 100 天，全部落在斜纹里。' }
      ],
      render(i, st) { reveal(stage, i + 1, st); }
    });
    tables(fig);
  })();

  /* ---------- 图 4：参数地图 ---------- */
  (function () {
    const fig = $('fig4'); if (!fig) return;
    const KMAX = +fig.dataset.kmax, AMAX = +fig.dataset.amax, Y = +fig.dataset.y;
    const grids = [$('fig4-grid'), $('fig4-fixed')];
    const cells = [...fig.querySelectorAll('td.c')];
    let mode = 'k', sel = null;

    function paint() {
      for (const td of cells) {
        const v = mode === 'k' ? +td.dataset.k : +td.dataset.a, h = P.heat(v / (mode === 'k' ? KMAX : AMAX));
        td.style.background = h.bg; td.classList.toggle('dk', h.dark);
        td.firstChild.textContent = fmt(v);
        td.setAttribute('aria-label', td.dataset.lab + '，' + (mode === 'k' ? '超额峰度 ' : '绝对回报滞后 10 天的自相关 ') + fmt(v) + '，' + td.dataset.cl);
      }
      $('fig4-r1').textContent = (mode === 'k' ? KMAX : AMAX) + ' 以上';
    }
    $('fig4-seg').addEventListener('click', e => {
      const b = e.target.closest('button[data-m]'); if (!b) return;
      mode = b.dataset.m;
      $('fig4-seg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      paint();
    });

    function pick(td) {
      if (sel) { sel.classList.remove('sel'); sel.setAttribute('aria-selected', 'false'); }
      sel = td; td.classList.add('sel'); td.setAttribute('aria-selected', 'true');
      let over;
      if (td.dataset.fx != null) over = { fixedNc: +td.dataset.fx };
      else over = { an: +td.dataset.an, sc: +td.dataset.sc };
      const run = M.simulate(M.params(over), { seed: 1 }), s = M.summary(run.r);
      const m = Math.max(2, P.scaleFor(run.r));
      const c = n => ({ L: n ? 34 : 44, R: (n ? 340 : 640) - 6, T: 8, B: n ? 110 : 128, lo: -m, hi: m, bins: n ? 300 : 590, yt: P.yTicksR(m), xt: true, narrow: n, base: 0, cls: 'bar' });
      const svg = n => `<svg class="${n ? 'nw' : 'wd'}" viewBox="0 0 ${n ? 340 : 640} ${n ? 132 : 150}" aria-hidden="true">${P.chart(run.r, c(n))}</svg>`;
      $('fig4-plot').innerHTML = svg(false) + svg(true);
      const lag = M.LAGS.map(L => `<div><dt>滞后 ${L} 天</dt><dd>${fmt(s.a[L])}</dd></div>`).join('');
      $('fig4-st').innerHTML = `<div class="k"><dt>超额峰度</dt><dd>${fmt(s.k)}</dd></div>${lag}`;
      const name = td.dataset.fx != null ? '比例固定，趋势型占 ' + Math.round(+td.dataset.fx * 100) + '%' : '从众 ' + td.dataset.an + '，趋势型噪声 ' + td.dataset.sc;
      $('fig4-ph').innerHTML = `<b>${name}</b>　随机种子 1 的一万天；下面是它的超额峰度和绝对回报的自相关`;
      $('fig4-hint').hidden = true; $('fig4-run').hidden = false;
    }
    fig.addEventListener('click', e => { const td = e.target.closest('td.c'); if (td) { focus(td); pick(td); } });

    /* 方向键在格子间移动，回车或空格选中 */
    const pos = td => { const g = td.closest('table'), tr = td.parentElement; return { g, r: [...g.tBodies[0].rows].indexOf(tr), c: [...tr.querySelectorAll('td.c')].indexOf(td) }; };
    function focus(td) { cells.forEach(x => x.tabIndex = -1); td.tabIndex = 0; td.focus(); }
    fig.addEventListener('keydown', e => {
      const td = e.target.closest && e.target.closest('td.c'); if (!td) return;
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(td); return; }
      const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]; if (!d) return;
      e.preventDefault();
      const { g, r, c } = pos(td);
      let nt = null;
      if (d[0] === 0) nt = g.tBodies[0].rows[r].querySelectorAll('td.c')[c + d[1]];
      else if (g === grids[0]) { const nr = g.tBodies[0].rows[r + d[0]]; nt = nr ? nr.querySelectorAll('td.c')[c] : (d[0] > 0 ? grids[1].tBodies[0].rows[0].querySelectorAll('td.c')[Math.min(c, 4)] : null); }
      else if (d[0] < 0) { const rows = grids[0].tBodies[0].rows; nt = rows[rows.length - 1].querySelectorAll('td.c')[c]; }
      if (nt) focus(nt);
    });
    paint();
    tables(fig);
  })();
})();
