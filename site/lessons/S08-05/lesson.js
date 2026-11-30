/* S08-05 的图。数字在 data.js；不自动播放。
 * 图 1：选保险机构家数与承接能力，「下一轮」「上一步」「走到底」「重来」一轮一轮推进；改参数即重来
 * 图 2：静态时间线，只需在静态模式下展开表格 */
(function () {
  'use strict';
  const D = window.S0805Data, num = D.num, usd = D.usd;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：卖得掉吗 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const P1 = D.P0 - D.SHOCK;                       // 坏消息之后的 $95
    let M = D.M0, d = D.D0, run = D.run(M, d), k = 0;
    const btn = a => fig.querySelector('.pf-ctrl [data-a=' + a + ']');
    const f = x => x.toFixed(1);

    /* 价格尺：$0 到 $100，固定不缩放。宽屏纵向，窄屏横向 */
    function scaleV(p, marks) {
      const T = 20, B = 420, X = 60, W = 26, y = v => T + (100 - v) / 100 * (B - T), g = [];
      for (let v = 0; v <= 100; v += 10) g.push(`<line class="tk" x1="${X - 6}" x2="${X}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${X - 10}" y="${f(y(v) + 4)}" text-anchor="end">$${v}</text>`);
      g.push(`<rect class="rail" x="${X}" y="${T}" width="${W}" height="${B - T}"/>`);
      g.push(`<rect class="shock" x="${X}" y="${f(y(100))}" width="${W}" height="${f(y(P1) - y(100))}"/>`);
      if (p < P1) g.push(`<rect class="drop" x="${X}" y="${f(y(P1))}" width="${W}" height="${f(y(p) - y(P1))}"/>`);
      marks.forEach(m => g.push(`<line class="rm" x1="${X}" x2="${X + W}" y1="${f(y(m))}" y2="${f(y(m))}"/>`));
      const cy = y(p), lx = X + W + 14;
      g.push(`<text class="lb" x="${lx}" y="${f(y(100) + 4)}">起点 $100</text>`);
      if (k > 0) g.push(`<text class="lb" x="${lx}" y="${f(y(P1) + 4)}">坏消息后 $95</text>`);
      let ly = cy;
      if (k > 0 && Math.abs(cy - y(P1)) < 24) ly = y(P1) + 26;
      if (ly !== cy) g.push(`<path class="ld" d="M${X + W + 2} ${f(cy)}L${lx - 4} ${f(ly - 4)}"/>`);
      g.push(`<circle class="cur" cx="${X + W / 2}" cy="${f(cy)}" r="8"/>`);
      g.push(`<text class="pv" x="${lx}" y="${f(ly + 2)}">${usd(p)}</text><text class="sm" x="${lx}" y="${f(ly + 18)}">${k ? '第 ' + k + ' 轮末' : '坏消息之后'}</text>`);
      return g.join('');
    }
    function scaleH(p, marks) {
      const L = 22, R = 318, Y = 44, H = 18, x = v => L + v / 100 * (R - L), g = [];
      g.push(`<rect class="rail" x="${L}" y="${Y}" width="${R - L}" height="${H}"/>`);
      g.push(`<rect class="shock" x="${f(x(P1))}" y="${Y}" width="${f(x(100) - x(P1))}" height="${H}"/>`);
      if (p < P1) g.push(`<rect class="drop" x="${f(x(p))}" y="${Y}" width="${f(x(P1) - x(p))}" height="${H}"/>`);
      marks.forEach(m => g.push(`<line class="rm" x1="${f(x(m))}" x2="${f(x(m))}" y1="${Y}" y2="${Y + H}"/>`));
      for (let v = 0; v <= 100; v += 20) g.push(`<line class="tk" x1="${f(x(v))}" x2="${f(x(v))}" y1="${Y + H}" y2="${Y + H + 5}"/><text class="ax" x="${f(x(v))}" y="${Y + H + 20}" text-anchor="middle">$${v}</text>`);
      const cx = x(p), anc = cx > R - 30 ? 'end' : cx < L + 30 ? 'start' : 'middle';
      g.push(`<circle class="cur" cx="${f(cx)}" cy="${Y + H / 2}" r="8"/>`);
      g.push(`<text class="pv" x="${f(anc === 'end' ? cx + 8 : cx)}" y="${Y - 14}" text-anchor="${anc}">${usd(p)}</text>`);
      if (k > 0 && x(P1) - cx > 70) g.push(`<text class="sm" x="${R}" y="${Y - 14}" text-anchor="end">坏消息后 $95</text>`);
      return g.join('');
    }

    function render() {
      const n = run.rows.length, done = k === n, row = k ? run.rows[k - 1] : null;
      const p = row ? row.price : P1, marks = run.rows.slice(0, Math.max(0, k - 1)).map(r => r.price);
      $('fig1-v').innerHTML = scaleV(p, marks);
      $('fig1-h').innerHTML = scaleH(p, marks);
      $('fig1-own').textContent = usd(run.own);
      $('fig1-own-s').textContent = '只算自己第一轮的 ' + num(D.RULE * D.SHOCK) + ' 份';
      $('fig1-all').textContent = usd(P1 - p);
      $('fig1-all-s').textContent = k ? '从 $95 算起，到第 ' + k + ' 轮末' : '从 $95 算起，还没开始卖';
      fig.classList.toggle('big', P1 - p > run.own * 2);
      const cum = row ? row.cum : 0;
      $('fig1-meta').innerHTML = `循环增益 <b>${D.gain(run.g)}</b><span>每家累计卖出 <b>${num(cum / M)}</b> 份（持有 ${num(D.HOLD)} 份）</span>`;
      const body = [`<tr class="z${k === 0 ? ' now' : ''}"><td class="n">0</td><td>坏消息</td><td class="n f1-c">0</td><td class="n">${usd(P1)}</td></tr>`];
      for (let i = 0; i < k; i++) {
        const r = run.rows[i];
        body.push(`<tr class="${i === k - 1 ? 'now' : ''}${r.out ? ' out' : ''}"><td class="n">${r.n}</td><td class="n">${num(r.q)}</td><td class="n f1-c">${num(r.cum)}</td><td class="n">${usd(r.price)}</td></tr>`);
      }
      $('fig1-rows').innerHTML = body.join('');
      const lw = $('fig1-lw'), now = lw.querySelector('tr.now');
      if (now) lw.scrollTop = Math.max(0, now.offsetTop + now.offsetHeight - lw.clientHeight + 4);
      const res = $('fig1-res');
      res.hidden = !done;
      res.textContent = !done ? '' : run.out
        ? `各家已无股可卖：${M} 家的 ${num(D.HOLD * M)} 份在第 ${n} 轮全部卖光，价格停在 ${usd(run.price)}`
        : `再下一轮要卖的不足半份，循环停了：第 ${n} 轮后价格停在 ${usd(run.price)}，比 $95 又跌了 ${usd(P1 - run.price)}`;
      $('fig1-edge').hidden = !(done && run.g >= 1);
      let live = k ? `第 ${k} 轮：卖出 ${num(row.q)} 份，价格 ${usd(row.price)}` : `坏消息：价格从 $100 跌到 $95。${M} 家机构，价格每多跌 $1 需要净卖出 ${num(d)} 份`;
      if (done && k) live += run.out ? '，各家已无股可卖' : '。下一轮要卖的不足半份，循环停了';
      $('fig1-live').textContent = live;
      $('fig1-cnt').textContent = '第 ' + k + ' / ' + n + ' 轮';
      btn('prev').disabled = k === 0;
      btn('next').disabled = done;
      btn('end').disabled = done;
    }
    function go(i) { k = Math.max(0, Math.min(run.rows.length, i)); render(); }
    fig.querySelector('.pf-ctrl').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const a = b.dataset.a;
      if (a === 'prev') go(k - 1);
      else if (a === 'next') go(k + 1);
      else if (a === 'end') go(run.rows.length);
      else if (a === 'again') { go(0); btn('next').focus(); }
      if (b.disabled) btn(a === 'prev' ? 'next' : 'prev').focus();
    });
    fig.querySelectorAll('.f1-ctl .seg').forEach(sg => sg.addEventListener('click', e => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      sg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (sg.dataset.k === 'm') M = +b.dataset.v; else d = +b.dataset.v;
      run = D.run(M, d);
      go(isStatic() ? run.rows.length : 0);
    }));
    const st = s => go(s ? run.rows.length : 0);
    st(isStatic()); onMode(st);
    tables(fig);
  })();

  /* ---------- 图 2：10 月 19 日这一天 ---------- */
  (function () { const fig = $('fig2'); if (fig) tables(fig); })();

  window.S0805 = { D };
})();
