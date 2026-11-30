/* S09-05 的图。数字在 data.js；不自动播放。
 * 图 1：折扣率实验台，两组按钮共 15 种组合，两根条与四个读数随之重画；图 2：资金流向，点按一条通道看说明 */
(function () {
  'use strict';
  const D = window.S0905Data, yi = D.yi;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：折扣率实验台 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const st = $('fig1-st'), cfg = Object.assign({}, D.BASE);
    function draw() {
      const r = D.ALL[D.key(cfg.h, cfg.d)];
      st.innerHTML = D.bars(r, false) + D.bars(r, true);
      $('f1-a').textContent = yi(r.A2) + ' 亿';
      $('f1-b').textContent = yi(r.repo) + ' 亿';
      $('f1-s').textContent = yi(r.S) + ' 亿';
      $('f1-e').textContent = yi(r.E2) + ' 亿';
      $('f1-say').textContent = D.say(r);
    }
    fig.querySelectorAll('.f1-ctl .seg').forEach(sg => sg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const o = sg.dataset.o, v = +b.dataset.v;
      sg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (cfg[o] === v) return;
      cfg[o] = v; draw();
    }));
    tables(fig);
    window.S0905 = Object.assign(window.S0905 || {}, { fig1: { cfg, draw } });
  })();

  /* ---------- 图 2：点按一条通道 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const st = $('fig2-st'), list = $('fig2-list');
    let cur = '';
    function pick(c) {
      cur = cur === c ? '' : c;
      if (cur) st.dataset.c = cur; else delete st.dataset.c;
      st.querySelectorAll('.ch').forEach(g => g.classList.toggle('on', g.dataset.c === cur));
      list.querySelectorAll('li').forEach(li => {
        const on = li.dataset.c === cur;
        li.classList.toggle('on', on);
        li.querySelector('button').setAttribute('aria-pressed', String(on));
      });
    }
    st.addEventListener('click', e => { const g = e.target.closest('.ch'); if (g) pick(g.dataset.c); });
    list.addEventListener('click', e => { const li = e.target.closest('li'); if (li && e.target.closest('button')) pick(li.dataset.c); });
    window.S0905 = Object.assign(window.S0905 || {}, { fig2: { pick } });
  })();
})();
