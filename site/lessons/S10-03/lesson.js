/* S10-03 的图。数字与画图函数在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：净 gamma 与外来买卖两个滑块，逐轮轨迹；图 2：离到期天数与下栏内容两组按钮 */
(function () {
  'use strict';
  const D = window.S1003Data;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：对冲的回声 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const rg = $('fig1-g'), rq = $('fig1-q'), reset = fig.querySelector('[data-a=reset]');
    const gLab = G => D.snum(G) + ' 股每美元';
    const qLab = Q => Q === 0 ? '0 股' : (Q > 0 ? '买入 ' : '卖出 ') + D.num(Math.abs(Q)) + ' 股';
    function draw() {
      const G = +rg.value, Q = +rq.value, r = D.loop(G, Q), o = D.out1(r);
      $('fig1-gv').textContent = gLab(G); rg.setAttribute('aria-valuetext', gLab(G));
      $('fig1-qv').textContent = qLab(Q); rq.setAttribute('aria-valuetext', qLab(Q));
      $('fig1-s').textContent = o.s;
      $('fig1-gg').textContent = o.g;
      $('fig1-x').textContent = o.x;
      $('fig1-m').textContent = o.m;
      $('fig1-t2').textContent = o.t;
      fig.classList.toggle('stops', r.stops && Q !== 0);
      $('fig1-svg').innerHTML = D.svg1(r, false) + D.svg1(r, true);
      const rd = D.rounds1(r);
      $('fig1-rd').innerHTML = rd; $('fig1-rd').hidden = !rd;
      $('fig1-say').textContent = o.say;
      reset.disabled = G === D.G0 && Q === D.Q0;
    }
    rg.addEventListener('input', draw);
    rq.addEventListener('input', draw);
    reset.addEventListener('click', () => { rg.value = String(D.G0); rq.value = String(D.Q0); draw(); rg.focus(); });
    draw();
    tables(fig);
  })();

  /* ---------- 图 2：gamma 挤向行权价 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const groups = ['fig2-d', 'fig2-m'].map(k => [...fig.querySelector('[aria-labelledby="' + k + '-l"]').querySelectorAll('button')]);
    const cur = bs => bs.find(b => b.getAttribute('aria-pressed') === 'true').dataset.v;
    function draw() {
      const days = +cur(groups[0]), mode = cur(groups[1]);
      $('fig2-svg').innerHTML = D.svg2(days, mode, false) + D.svg2(days, mode, true);
      $('fig2-read').innerHTML = D.read2(days, mode).map(o => `<div><dt>股价 $${o.S}</dt><dd>${o.v}<small>${o.sub}${o.note ? ' · ' + o.note : ''}</small></dd></div>`).join('');
      $('fig2-sr').textContent = D.sr2(days, mode);
    }
    groups.forEach(bs => bs.forEach(b => b.addEventListener('click', () => {
      bs.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    })));
    draw();
    tables(fig);
  })();

  window.S1003 = { D };
})();
