/* S09-06 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 1、图 3 是静态的（由页面配置生成）；图 2：借法、甲少收、外部债务的位置三组按钮，网络图与违约家数阶梯线 */
(function () {
  'use strict';
  const D = window.S0906Data, fmt = D.fmt;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const f = n => Math.round(n * 10) / 10;

  function tables(fig) {
    const ds = fig.querySelectorAll('details.tbl');
    const st = s => { if (s) ds.forEach(d => { d.open = true; }); };
    st(isStatic()); onMode(st);
  }
  function segs(fig, k, on) {
    const g = fig.querySelector('.seg[data-k="' + k + '"]');
    const bs = [...g.querySelectorAll('button')];
    bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.setAttribute('aria-pressed', String(x === b))); on(); }));
    return { read: () => bs.find(b => b.getAttribute('aria-pressed') === 'true').dataset.v, bs };
  }

  /* ---------- 图 2 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const P2 = { pos: [[170, 80], [292, 228], [48, 228]], r: 26, bend: 13, lofs: 6, along: 34, fs: 13, cw: 7.6 };

    function net(k, e, s) {
      const r = D.at(k, e, s), Ym = D.NETS[k].Y;
      const svg = D.netSvg(Ym, Object.assign({
        id: 'f2n',
        label: (i, j) => fmt(r.x[i][j]) + ' / ' + fmt(Ym[i][j]),
        edgeCls: (i, j) => r.x[i][j] < Ym[i][j] - 1e-9 ? (r.x[i][j] < 1e-9 ? 'short zero' : 'short') : '',
        nodeCls: i => r.rep[i].def ? 'def' : '',
        sub: i => [
          { t: (i === 0 ? '收回 ' + (D.A - e) + ' · ' : '') + (r.rep[i].def ? '违约' : '付清'), c: r.rep[i].def ? 'def' : '' },
          { t: '外部 ' + fmt(r.rep[i].outside) + ' / ' + D.V }
        ]
      }, P2));
      $('fig2-net').innerHTML = svg + (k === 'iso' ? '<text class="none" x="170" y="190" text-anchor="middle">三家之间没有借贷</text>' : '');
      return r;
    }

    /* 阶梯线：横轴甲少收 0–12，纵轴违约家数 0–3 */
    function steps(k, e, s, r) {
      const L = 40, Rt = 326, T = 16, B = 186;
      const x = v => L + v / 12 * (Rt - L), y = d => B - d / 3 * (B - T - 10);
      const g = [];
      for (let d = 0; d <= 3; d++) {
        g.push(`<line class="grid" x1="${L}" x2="${Rt}" y1="${f(y(d))}" y2="${f(y(d))}"/>`);
        g.push(`<text class="tk" x="${L - 14}" y="${f(y(d) + 4)}" text-anchor="end">${d}</text>`);
      }
      D.SHOCKS.forEach(v => g.push(`<text class="tk" x="${f(x(v))}" y="${B + 18}" text-anchor="middle">${v}</text>`));
      g.push(`<text x="${Rt}" y="${B + 40}" text-anchor="end">甲少收（亿美元）</text>`);
      g.push(`<text x="${L - 30}" y="${T - 2}">家数</text>`);
      g.push(`<line class="sys" x1="${f(x(D.SYS))}" x2="${f(x(D.SYS))}" y1="${T + 4}" y2="${B}"/>`);
      g.push(`<text class="sysl" x="${f(x(D.SYS) + 5)}" y="${f(y(0) - 8)}">缓冲合计 ${D.SYS}</text>`);
      const path = pts => { let p = ''; pts.forEach(([a, d], i) => { const b = i < pts.length - 1 ? pts[i + 1][0] : 12; p += (i ? 'L' : 'M') + f(x(a)) + ',' + f(y(d)) + 'L' + f(x(b)) + ',' + f(y(d)); }); return p; };
      g.push(`<path class="lc" d="${path(D.stepLines['comp|' + s])}"/>`);
      g.push(`<path class="lr" d="${path(D.stepLines['ring|' + s])}"/>`);
      D.SHOCKS.forEach(v => g.push(`<circle class="dot" cx="${f(x(v))}" cy="${f(y(D.at(k, v, s).d))}" r="3"/>`));
      g.push(`<circle class="cur" cx="${f(x(e))}" cy="${f(y(r.d))}" r="8"/>`);
      $('fig2-st').innerHTML = g.join('');
    }

    let N, E, S;
    function show() {
      const k = N.read(), e = +E.read(), iso = k === 'iso';
      S.bs.forEach(b => { b.disabled = iso; });
      fig.querySelector('.seg[data-k="s"]').closest('.sg').classList.toggle('off', iso);
      const s = S.read() === '1';
      const r = net(k, e, s);
      steps(k, e, s, r);
      $('fig2-d').textContent = r.d + ' 家';
      $('fig2-l').textContent = r.loss < 1e-9 ? '0' : fmt(r.loss);
      const who = r.who ? r.who.split('').join('、') + '违约' : '没有机构违约';
      const lost = r.loss < 1e-9 ? '外部债权人一分不少' : '外部债权人一共少拿 ' + fmt(r.loss);
      const over = !iso && s && e > D.SYS ? '。冲击超过了三家缓冲合计 ' + D.SYS + '，多出的 ' + fmt(e - D.SYS) + ' 只能由外部债权人承担' : '';
      $('fig2-say').textContent = `${D.NETS[k].name}，甲少收 ${e}${iso ? '' : '，外部债务' + (s ? '优先于同业' : '与同业按比例分')}：${who}，${lost}${over}`;
    }
    N = segs(fig, 'net', () => show());
    E = segs(fig, 'e', () => show());
    S = segs(fig, 's', () => show());
    show();
    tables(fig);
  })();
})();
