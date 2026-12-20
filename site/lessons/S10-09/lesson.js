/* S10-09 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：债务雪球（三个滑块和四组试算）；图 2、图 3 是静态图，只管表格视图 */
(function () {
  'use strict';
  const D = window.S1009Data;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：债务雪球 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const svg = $('f1-svg'), ids = ['f1-r', 'f1-g', 'f1-x'];
    const narrow = window.matchMedia('(max-width:760px)');
    const TOP = 200; // 纵轴画到 200%，更高的用箭头标出
    const f = v => (Math.round(v * 10) / 10).toFixed(1).replace('-', '−');
    const sx = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v * 10) / 10).toFixed(1);
    let first = null; // 第一次画出的曲线，留作对照

    function axes(L) {
      const Y = v => L.b - v * (L.b - L.t) / TOP, X = t => L.x0 + t * (L.x1 - L.x0) / 30;
      let s = '';
      for (const v of [0, 50, 100, 150, 200]) s += `<line class="${v ? 'gd' : 'zr'}" x1="${L.x0}" x2="${L.x1}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L.x0 - 6}" y="${Y(v) + 4}" text-anchor="end">${v}%</text>`;
      for (const t of [0, 10, 20, 30]) s += `<text class="ax" x="${X(t)}" y="${L.b + 18}" text-anchor="${t ? t === 30 ? 'end' : 'middle' : 'start'}">${t ? '第 ' + t + ' 年' : '起点'}</text>`;
      s += `<line class="base" x1="${L.x0}" x2="${L.x1}" y1="${Y(60)}" y2="${Y(60)}"/><text class="bl" x="${X(30)}" y="${Y(60) + 18}" text-anchor="end">起点 60%</text>`;
      return { s, X, Y };
    }
    function pts(p, A) {
      // 超出 200% 的部分截在顶边
      const out = [];
      for (let t = 0; t < p.length; t++) {
        if (p[t] <= TOP) { out.push([A.X(t), A.Y(Math.max(p[t], -20))]); continue; }
        const a = p[t - 1], k = (TOP - a) / (p[t] - a);
        out.push([A.X(t - 1 + k), A.Y(TOP)]);
        return { pts: out, cut: true };
      }
      return { pts: out, cut: false };
    }
    function draw() {
      const [r, g, x] = ids.map(id => +$(id).value);
      $('f1-r-o').textContent = r + '%';
      $('f1-g-o').textContent = g + '%';
      $('f1-x-o').textContent = x < 0 ? '盈余 ' + -x + '%' : x + '%';
      const p = D.path1(r, g, x);
      if (!first) first = p;
      const L = narrow.matches ? { W: 340, H: 230, x0: 40, x1: 326, t: 14, b: 200 } : { W: 760, H: 280, x0: 48, x1: 740, t: 16, b: 246 };
      const A = axes(L);
      const P = pts(p, A), F = pts(first, A);
      const line = (o, cls) => `<polyline class="${cls}" points="${o.pts.map(q => q[0].toFixed(1) + ',' + q[1].toFixed(1)).join(' ')}"/>`;
      let s = A.s;
      if (first !== p) s += line(F, 'ghost');
      s += line(P, 'cur' + (p[30] > 60.05 ? ' up' : ''));
      s += `<circle class="st" cx="${A.X(0)}" cy="${A.Y(60)}" r="5"/>`;
      const e = P.pts[P.pts.length - 1];
      if (P.cut) s += `<path class="cut" d="M${(e[0] - 6).toFixed(1)},${(e[1] + 8).toFixed(1)}L${e[0].toFixed(1)},${(e[1] - 2).toFixed(1)}L${(e[0] + 6).toFixed(1)},${(e[1] + 8).toFixed(1)}z"/>`;
      else s += `<circle class="en" cx="${e[0].toFixed(1)}" cy="${e[1].toFixed(1)}" r="5"/>`;
      svg.setAttribute('viewBox', `0 0 ${L.W} ${L.H}`);
      svg.innerHTML = s;

      $('f1-end').textContent = p[30] > 999 ? '超过 999%' : f(p[30]) + '%';
      const y1 = D.step1(r, g, x, 60);
      $('f1-yr').textContent = `第一年：雪球 ${sx(y1.snow)}，基本赤字 ${sx(y1.x)}，合计 ${sx(y1.snow + y1.x)} 个百分点`;
      const gap = r - g;
      let say = gap < 0 ? `利率比增长率低 ${-gap} 个点，雪球往下滚。` : gap > 0 ? `利率比增长率高 ${gap} 个点，雪球往上滚。` : '利率和增长率一样，雪球不动，只看基本赤字。';
      const d = p[30] - 60;
      if (Math.abs(d) < 0.5) say += '30 年后债务率还在 60% 左右，两股力量正好抵消';
      else if (d < 0 && x > 0) say += `虽然每年都有 ${x}% 的基本赤字，债务率还是降到了 ${f(p[30])}%`;
      else if (d < 0) say += `30 年后债务率降到 ${f(p[30])}%`;
      else if (x < 0 && gap > 0) say += `每年 ${-x}% 的基本盈余也没能顶住，30 年后到了 ${f(p[30])}%`;
      else say += p[30] > TOP ? `30 年后到了 ${f(p[30])}%，超出图的上边` : `30 年后升到 ${f(p[30])}%`;
      $('fig1-say').textContent = say;
    }
    ids.forEach(id => $(id).addEventListener('input', draw));
    fig.querySelectorAll('.f1-pre button').forEach(b => b.addEventListener('click', () => {
      b.dataset.p.split(',').forEach((v, i) => { $(ids[i]).value = v; });
      draw();
    }));
    narrow.addEventListener('change', draw);
    draw();
  })();

  /* ---------- 图 2、图 3：静态图，只管表格视图 ---------- */
  (function () { ['fig2', 'fig3'].forEach(k => { const fig = $(k); if (fig) tables(fig); }); })();
})();
