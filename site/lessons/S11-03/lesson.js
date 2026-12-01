/* S11-03 的图。数字与画图函数在 data.js；不自动播放，只在读者操作时更新。
 * 图 1、图 3 是静态图，只需要在减少动态效果或打印时打开表格；图 2：两个滑块、两组按钮，算所需年数 */
(function () {
  'use strict';
  const D = window.S1103Data;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    fig.querySelectorAll('details.tbl').forEach(d => {
      const st = s => { if (s) d.open = true; };
      st(isStatic()); onMode(st);
    });
  }
  ['fig1', 'fig3'].forEach(k => { const f = $(k); if (f) tables(f); });

  /* ---------- 图 2：要多少年 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const ra = $('fig2-a'), rt = $('fig2-te'), reset = fig.querySelector('[data-a=reset]');
    const groups = ['fig2-z', 'fig2-p'].map(k => [...fig.querySelector('[aria-labelledby="' + k + '-l"]').querySelectorAll('button')]);
    const cur = bs => bs.find(b => b.getAttribute('aria-pressed') === 'true').dataset.v;
    function draw() {
      const a = +ra.value, te = +rt.value, lv = cur(groups[0]), pv = cur(groups[1]), o = D.read2(a, te, lv, pv);
      $('fig2-av').textContent = a + '%'; ra.setAttribute('aria-valuetext', '每年 ' + a + '%');
      $('fig2-tv').textContent = te + '%'; rt.setAttribute('aria-valuetext', te + '%');
      $('fig2-y').textContent = o.y;
      $('fig2-ir').textContent = o.ir;
      $('fig2-l').textContent = o.line;
      $('fig2-svg').innerHTML = D.svg2(a, te, lv, pv, false) + D.svg2(a, te, lv, pv, true);
      $('fig2-say').textContent = o.say;
      reset.disabled = a === D.A.d && te === D.T.d && lv === D.LINE0 && pv === D.POW0;
    }
    ra.addEventListener('input', draw);
    rt.addEventListener('input', draw);
    groups.forEach(bs => bs.forEach(b => b.addEventListener('click', () => {
      bs.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    })));
    reset.addEventListener('click', () => {
      ra.value = String(D.A.d); rt.value = String(D.T.d);
      groups[0].forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === D.LINE0)));
      groups[1].forEach(x => x.setAttribute('aria-pressed', String(x.dataset.v === D.POW0)));
      draw(); ra.focus();
    });
    draw();
    tables(fig);
  })();
})();
