/* S09-02 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：取走人数滑块与双线图；图 2：五种账面；图 3：图 1 的滑块加保险开关 */
(function () {
  'use strict';
  const D = window.S0902Data, usd = D.usd;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  // 滑块加「上一档」「下一档」
  function slider(fig, k, ns, show) {
    const r = $(k + '-r');
    const set = i => { r.value = String(Math.max(0, Math.min(ns.length - 1, i))); show(); };
    r.addEventListener('input', show);
    fig.querySelectorAll('.nbtn button').forEach(b => b.addEventListener('click', () => set(+r.value + +b.dataset.d)));
    return () => {
      const i = +r.value, n = ns[i];
      $(k + '-rv').textContent = n + ' 人';
      r.setAttribute('aria-valuetext', n + ' 人');
      const [pv, nx] = fig.querySelectorAll('.nbtn button');
      pv.disabled = i === 0; nx.disabled = i === ns.length - 1;
      return n;
    };
  }
  function segs(fig, k, on) {
    const g = fig.querySelector('[aria-labelledby="' + k + '-l"]');
    const bs = [...g.querySelectorAll('button')];
    bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.setAttribute('aria-pressed', String(x === b))); on(); }));
    return () => +bs.find(b => b.getAttribute('aria-pressed') === 'true').dataset.v;
  }

  /* ---------- 双线图：横轴取走总人数，纵轴美元 ---------- */
  const f = n => Math.round(n * 10) / 10;
  const LAY = { w: { W: 720, H: 300, L: 62, R: 702, T: 22, fs: 12 }, n: { W: 320, H: 300, L: 50, R: 310, T: 22, fs: 12 } };
  function chart(svg, k, o) {
    const c = LAY[k], B = c.H - 48, YMAX = 1200;
    const x = n => c.L + (n - o.ns[0]) / (o.ns[o.ns.length - 1] - o.ns[0]) * (c.R - c.L);
    const y = v => B - v / YMAX * (B - c.T);
    const g = [];
    const span = (a, b, fn) => { const p = []; for (let n = a; n <= b + 1e-9; n += 0.5) p.push(f(x(n)) + ',' + f(y(fn(n)))); return p; };
    const path = pts => 'M' + pts.join('L');
    const n0 = o.ns[0], n1 = o.ns[o.ns.length - 1];
    // 网格与刻度
    [0, 500, 1000].forEach(v => {
      g.push(`<line class="grid" x1="${c.L}" x2="${c.R}" y1="${f(y(v))}" y2="${f(y(v))}"/>`);
      g.push(`<text class="tk" x="${c.L - 6}" y="${f(y(v) + 4)}" text-anchor="end">${usd(v)}</text>`);
    });
    g.push(`<line class="axis" x1="${c.L}" x2="${c.R}" y1="${B}" y2="${B}"/>`);
    // 当前这一档
    g.push(`<rect class="cur" x="${f(x(o.n) - 7)}" y="${c.T}" width="14" height="${f(B - c.T)}" rx="4"/>`);
    o.ns.forEach((n, i) => g.push(`<text class="tk" x="${f(x(n))}" y="${B + 17}" text-anchor="${i === 0 ? 'start' : i === o.ns.length - 1 ? 'end' : 'middle'}">${n}</text>`));
    g.push(`<text x="${c.R}" y="${B + 37}" text-anchor="end">这一周取走的总人数（含 ${D.FORCED} 位本来要用钱的）</text>`);
    // 保险补上的部分
    if (o.cover) {
      const top = span(n0, n1, n => Math.max(D.wait(n), o.cover)), bot = span(n0, n1, D.wait).reverse();
      g.push(`<path class="ins" d="${path(top.concat(bot))}Z"/>`);
      g.push(`<path class="lr" d="${path(span(n0, n1, D.wait))}"/>`);
      const lx = k === 'w' ? 66 : 70;
      g.push(`<text class="ins" x="${f(x(lx))}" y="${f(y(o.cover) + 40)}" text-anchor="middle">保险补上</text>`);
    }
    // 门槛
    if (o.thr) {
      g.push(`<line class="thr" x1="${f(x(o.thr))}" x2="${f(x(o.thr))}" y1="${c.T}" y2="${B}"/>`);
      g.push(`<text class="thl" x="${f(x(o.thr) + 5)}" y="${c.T + 12}">门槛 ${o.thr} 人</text>`);
    }
    // 两条线
    const wf = o.cover ? n => Math.max(D.wait(n), o.cover) : D.wait;
    g.push(`<path class="lt" d="${path(span(n0, n1, D.take))}"/>`);
    g.push(`<path class="lw" d="${path(span(n0, n1, wf))}"/>`);
    g.push(`<text class="ll w" x="${f(x(n0) + 6)}" y="${f(y(wf(n0)) - 9)}">等的人</text>`);
    g.push(`<text class="ll" x="${f(x(n0) + 6)}" y="${f(y(D.take(n0)) + 20)}">取的人</text>`);
    if (n1 > 80) g.push(`<text x="${c.R}" y="${f(y(1000) - 12)}" text-anchor="end">${k === 'w' ? '超过 80 人：取的人只剩期望' : '只剩期望'}</text>`);
    if (o.cover === 1000) g.push(`<text class="ll" x="${f(x(60))}" y="${f(y(1000) - 12)}" text-anchor="middle">等 = 取</text>`);
    // 这一档的两个点
    g.push(`<circle class="dt" cx="${f(x(o.n))}" cy="${f(y(D.take(o.n)))}" r="6"/>`);
    g.push(`<circle class="dw" cx="${f(x(o.n))}" cy="${f(y(wf(o.n)))}" r="6"/>`);
    svg.innerHTML = g.join('');
  }

  /* ---------- 图 1 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    let read;
    function show() {
      const n = read(), w = D.wait(n), t = D.take(n), b = D.better(w, t);
      ['w', 'n'].forEach(k => chart($('fig1-c' + k), k, { ns: D.NS1, n, thr: 40 }));
      $('fig1-w').textContent = usd(w);
      $('fig1-t2').innerHTML = usd(t) + (n > 80 ? '<small>位置随机时的期望</small>' : '');
      $('fig1-b').textContent = b === '一样' ? '一样' : b + '更好';
      $('fig1-say').textContent = `一共 ${n} 人取走：留下的人每人拿 ${usd(w)}，取的人拿 ${usd(t)}${n > 80 ? '（期望）' : ''}，${b === '一样' ? '两边一样' : b + '更好'}`;
    }
    read = slider(fig, 'fig1', D.NS1, show);
    show();
    tables(fig);
  })();

  /* ---------- 图 2 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const cells = [...$('fig2-grid').children];
    let read;
    function show() {
      const g = read(), r = D.rows2.find(m => m.g === g);
      const bar = $('fig2-bar');
      bar.style.width = (r.total / 120000 * 100).toFixed(2) + '%';
      bar.classList.toggle('short', r.insolvent);
      cells.forEach((c, i) => {
        let cls = '';
        if (i < D.FORCED) cls = 'nd';
        else if (r.insolvent) cls = 'all';
        else if (i < r.thr) cls = 'fs';
        if (!r.insolvent && i === r.thr - 1) cls += ' edge';
        c.className = cls;
      });
      $('fig2-tot').textContent = usd(r.total);
      $('fig2-sol').textContent = r.solv;
      $('fig2-thr').textContent = r.thrLab;
      $('fig2-first').textContent = r.firstLab;
      $('fig2-say').textContent = `每 $1 贷款到期收回 ${D.gLab(g)}：到期总额 ${usd(r.total)}，${r.solv}。` +
        (r.insolvent ? `哪怕只有那 ${D.FORCED} 位取走，留下的人也只拿 ${usd(r.calm)}，${r.res}`
          : r.first === 0 ? `门槛是 0，${r.res}`
          : `不急的储户里${r.firstLab}先取，剩下的人就该跟着取；${r.res}`);
    }
    read = segs(fig, 'fig2-g', show);
    show();
    tables(fig);
  })();

  /* ---------- 图 3 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    let readN, readC;
    function show() {
      const n = readN(), cover = readC(), m = D.cell3(n, cover);
      ['w', 'n'].forEach(k => chart($('fig3-c' + k), k, { ns: D.NS3, n, cover, thr: cover === 1000 ? null : 40 }));
      $('fig3-w').textContent = usd(m.floor);
      $('fig3-t2').textContent = usd(m.t);
      $('fig3-b').textContent = m.better === '一样' ? '一样' : m.better + '更好';
      $('fig3-p').textContent = cover === 0 ? '没有保险' : m.pay > 0 ? usd(m.pay) : '不用赔';
      const lead = cover === 0 ? '没有保险时' : cover === 1000 ? '保证本金时' : '只保 90% 时';
      $('fig3-say').textContent = `${lead}，${n} 人取走：等的人最少拿到 ${usd(m.floor)}，取的人拿 ${usd(m.t)}，${m.better === '一样' ? '一样' : m.better + '更好'}` +
        (cover === 0 ? '' : m.pay > 0 ? `；若挤兑仍然发生，保险机构赔 ${usd(m.pay)}` : '；保险机构不用赔');
    }
    readC = segs(fig, 'fig3-c', () => show());
    readN = slider(fig, 'fig3', D.NS3, show);
    show();
    tables(fig);
  })();
})();
