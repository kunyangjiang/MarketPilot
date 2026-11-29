/* S03-03 的图。数字在 data.js；不自动播放。
 * 图 1：静态柱图（config 生成）+ 计算器（违约概率、违约损失率、市场利差）；图 2、图 3 是静态图 */
(function () {
  'use strict';
  const D = window.S0303Data, { f2, usd, pct } = D;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  (function () {
    const fig = $('fig1'); if (!fig) return;
    const ids = ['p', 'l', 's'], rg = {}, nb = {};
    ids.forEach(k => { rg[k] = $('c-' + k); nb[k] = $('c-' + k + '-n'); });
    const seg = fig.querySelector('.calc-h .seg');
    const clamp = (el, v) => Math.min(+el.max, Math.max(+el.min, v));
    function out(o) {
      $('o-el').textContent = pct(o.el);
      $('o-back').textContent = usd(o.back);
      $('o-fair').textContent = usd(o.fair);
      $('o-fs').textContent = f2(o.fairSpread) + ' 个百分点';
      $('o-mkt').textContent = usd(o.mkt);
      $('o-gap').textContent = f2(o.gap) + ' 个百分点';
      const q = $('o-q'), m = $('o-m');
      q.className = m.className = '';
      if (o.q === null) { q.textContent = '无法计算'; q.className = 'na'; } else q.textContent = pct(o.q);
      if (o.mult === null) { m.textContent = o.q === null ? '无法计算' : '不显示'; m.className = 'na'; } else m.textContent = '约 ' + (o.mult < 2 ? o.mult.toFixed(1) : Math.round(o.mult)) + ' 倍';
    }
    function read() { return D.calc(+rg.p.value, +rg.l.value, +rg.s.value); }
    function draw() { out(read()); }
    ids.forEach(k => {
      rg[k].addEventListener('input', () => { nb[k].value = rg[k].value; seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false')); draw(); });
      nb[k].addEventListener('input', () => {
        if (nb[k].value === '' || isNaN(+nb[k].value)) return;
        rg[k].value = clamp(rg[k], +nb[k].value); seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', 'false')); draw();
      });
      nb[k].addEventListener('change', () => { nb[k].value = rg[k].value; });
    });
    seg.addEventListener('click', e => {
      const b = e.target.closest('button[data-c]'); if (!b) return;
      const c = D.CO[b.dataset.c];
      rg.p.value = nb.p.value = c.p; rg.l.value = nb.l.value = c.L; rg.s.value = nb.s.value = c.s;
      seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    });
    draw();
    tables(fig);
  })();
  if ($('fig2')) tables($('fig2'));
  window.S0303 = { D };
})();
