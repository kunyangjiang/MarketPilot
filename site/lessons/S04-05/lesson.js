/* S04-05 的图。数字在 data.js；不自动播放。
 * 图 1：两排按钮选再投资率与投资回报率，折线与读数立即更新；图 2：回购前后的一股，分四步 */
(function () {
  'use strict';
  const D = window.S0405Data, Y = D.Y, yi = D.yi, pc = D.pc;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const m2 = x => '$' + x.toFixed(2);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  /* 按钮组：点按或用左右键切换，aria-pressed 标出当前选中 */
  function seg(group, key, pick) {
    const bs = [...group.querySelectorAll('button')];
    const set = i => { bs.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j))); pick(+bs[i].dataset[key]); };
    group.addEventListener('click', e => { const b = e.target.closest('button'); if (b) set(bs.indexOf(b)); });
    group.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const i = bs.indexOf(document.activeElement); if (i < 0) return;
      const j = (i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length;
      e.preventDefault(); bs[j].focus(); set(j);
    });
  }

  /* ---------- 图 1：同样赚 1 亿 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    let b = D.B0, roi = D.ROI0;
    const T = D.YEARS;
    function plot(svg, narrow, mx, cross) {
      const W = narrow ? 340 : 640, H = narrow ? 250 : 300;
      const L = narrow ? 34 : 44, R = W - 12, Tp = 18, B = H - 34;
      const x = t => L + (t - 1) / (T - 1) * (R - L), y = v => B - v / mx * (B - Tp);
      const g = [];
      const step = mx > 5 ? 2 : 1;
      for (let v = 0; v <= mx + 1e-9; v += step) g.push(`<line class="gr" x1="${L}" x2="${R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="ax" x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`);
      g.push(`<text class="ax u" x="2" y="${Tp - 6}">亿美元</text>`);
      (narrow ? [1, 10, 20, 30, 40] : [1, 5, 10, 15, 20, 25, 30, 35, 40]).forEach(t => g.push(`<text class="ax" x="${x(t).toFixed(1)}" y="${B + 18}" text-anchor="middle">${t}</text>`));
      g.push(`<text class="ax u" x="${R}" y="${B + 32}" text-anchor="end">第几年</text>`);
      if (cross && cross > 1) {
        g.push(`<line class="cx" x1="${x(cross).toFixed(1)}" x2="${x(cross).toFixed(1)}" y1="${Tp}" y2="${B}"/><text class="cxl" x="${(x(cross) + 5).toFixed(1)}" y="${Tp + 12}">第 ${cross} 年</text>`);
      }
      g.push(`<line class="la" x1="${L}" x2="${R}" y1="${y(1).toFixed(1)}" y2="${y(1).toFixed(1)}"/><text class="lt" x="${R}" y="${(y(1) - 6).toFixed(1)}" text-anchor="end">A　1</text>`);
      const pts = []; for (let t = 1; t <= T; t++) pts.push(x(t).toFixed(1) + ',' + y(D.fcf(b, roi, t)).toFixed(1));
      g.push(`<polyline class="lb" points="${pts.join(' ')}"/>`);
      const f1 = D.fcf(b, roi, 1), fT = D.fcf(b, roi, T);
      g.push(`<text class="lt" x="${(x(1) + 8).toFixed(1)}" y="${(y(f1) + (f1 < 1 ? 16 : -8)).toFixed(1)}">B　${+f1.toFixed(2)}</text>`);
      g.push(`<text class="lt" x="${(x(T) - 4).toFixed(1)}" y="${(y(fT) - 8).toFixed(1)}" text-anchor="end">${b === 0 ? '' : 'B　' + (+fT.toFixed(2))}</text>`);
      svg.innerHTML = g.join('');
    }
    function draw() {
      const g = D.g(b, roi), v = D.value(b, roi), pv = D.pvgo(b, roi), cross = D.cross(b, roi);
      const mx = Math.max(2, Math.ceil(D.fcf(b, roi, T) + 0.2));
      const c = b === 0 ? 0 : cross;
      plot($('fig1-w'), false, mx, c); plot($('fig1-n'), true, mx, c);
      $('fig1-g').textContent = pc(g);
      $('fig1-v').textContent = yi(v) + ' 亿';
      $('fig1-p').textContent = yi(pv) + ' 亿';
      $('fig1-pe').textContent = yi(D.pe(b, roi)) + ' 倍';
      $('fig1-x').textContent = b === 0 ? '不再投资，B 就是 A' : '第 ' + cross + ' 年起不少于 A';
      const st = $('fig1-st');
      let t;
      if (b === 0) t = '<b>B 不再投资，就是 A</b>　价值 10 亿，市盈率 10 倍';
      else if (Math.abs(roi - D.R) < 1e-9) t = `<b>回报率等于折现率：增长不增加价值</b>　g = ${pc(g)}，价值仍是 10 亿，增长机会 0`;
      else if (roi > D.R) t = `<b>回报率高于折现率：增长创造价值</b>　g = ${pc(g)}｜价值 ${yi(v)} 亿｜增长机会 ${yi(pv)} 亿｜市盈率 ${yi(D.pe(b, roi))} 倍｜第 ${cross} 年起超过 A`;
      else t = `<b>回报率低于折现率：增长减少价值</b>　g = ${pc(g)}｜价值 ${yi(v)} 亿｜增长机会 ${yi(pv)} 亿，比不增长的 A 少`;
      st.innerHTML = t;
      st.dataset.state = b === 0 ? 'a' : roi > D.R ? 'up' : roi < D.R ? 'dn' : 'eq';
      fig.dataset.b = String(b); fig.dataset.roi = String(roi);
    }
    seg($('fig1-b'), 'b', v => { b = v; draw(); });
    seg($('fig1-r'), 'r', v => { roi = v; draw(); });
    draw(); tables(fig);
  })();

  /* ---------- 图 2：回购前后的一股 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const cash = $('fig2-cash'), biz = $('fig2-biz'), gh = $('fig2-gh'), aside = $('fig2-aside');
    const set = (k, v) => { $('fig2-' + k).textContent = v; };
    function bar(c, bz) {
      const tot = 100;
      cash.style.height = (c / tot * 100) + '%'; biz.style.height = (bz / tot * 100) + '%';
      cash.querySelector('span').textContent = c > 0 ? '现金 ' + m2(c) : '';
      biz.querySelector('span').textContent = '生意 ' + (bz === Math.round(bz) ? '$' + bz : m2(bz));
      cash.hidden = c <= 0;
    }
    function draw(i, st) {
      const last = st ? 3 : i;
      const after = last >= 2;
      gh.hidden = !(st || last >= 3);
      gh.classList.toggle('struck', !gh.hidden);
      if (!after) { bar(Y.cash, Y.biz); set('tot', '$100'); set('n', D.N0.toLocaleString('en-US') + ' 万股'); set('eps', m2(Y.eps0)); set('pe', '约 ' + Y.pe0.toFixed(1) + ' 倍'); set('v', '$100'); }
      else { bar(0, Y.v1); set('tot', '$100'); set('n', Y.n1.toLocaleString('en-US') + ' 万股'); set('eps', m2(Y.eps1)); set('pe', Y.pe1 + ' 倍'); set('v', '$100'); }
      if (last === 1) { set('n', D.N0.toLocaleString('en-US') + ' 万股 → ' + Y.n1.toLocaleString('en-US') + ' 万股'); }
      fig.querySelectorAll('.f2-nums [data-k]').forEach(e => e.classList.toggle('hl', (last === 1 && e.dataset.k === 'n') || (last >= 2 && (e.dataset.k === 'eps' || e.dataset.k === 'pe')) && !st));
      aside.textContent = last === 0 ? `现金每年只赚 ${pc(D.INT)}，按价格 ÷ 利润算，这一块的「市盈率」是 ${Y.cashPE} 倍` : last >= 3 ? '市盈率不是公司固定的标签，它跟着公司里装的是什么而变' : '';
      aside.hidden = !aside.textContent;
    }
    stepper(fig, {
      steps: [
        { label: '回购之前', what: `一股代表 ${m2(Y.biz)} 的生意加 ${m2(Y.cash)} 的现金，合计 $100。每股收益 ${m2(Y.eps0)}，市盈率约 ${Y.pe0.toFixed(1)} 倍。`, why: `公司利润 ${Y.e0} 亿 = 生意 ${D.E1} 亿 + 现金利息 800 万，共 ${D.N0.toLocaleString('en-US')} 万股。`, learn: '一股里装着两样东西：赚 10% 的生意和只赚 4% 的现金。' },
        { label: '按 $100 买回股票', what: `公司用 2 亿现金按每股 $100 买回 ${Y.bought} 万股，股数从 ${D.N0.toLocaleString('en-US')} 万变成 ${Y.n1.toLocaleString('en-US')} 万。`, why: '按每股价值回购，卖出的股东拿走了他那份现金。', learn: '花掉的是那一块低收益的现金。' },
        { label: '回购之后', what: `一股变成整根「生意 $100」，合计仍是 $100。每股收益 ${m2(Y.eps1)}，涨了约 ${pc(Math.round(Y.epsUp * 1000) / 1000)}；市盈率 ${Y.pe1} 倍。`, why: '利息没了，利润只剩生意的 1 亿，分给更少的股。', learn: '每股收益涨了，每股价值一分没变：$100 → $100。' },
        { label: '拆穿错觉', what: `如果有人仍按 ${Y.pe0.toFixed(1)} 倍的市盈率给 ${m2(Y.eps1)} 的每股收益定价，会得出约 $${Math.round(Y.ghost)}。`, why: '市盈率跟着公司里装的东西变：现金少了，市盈率就低了。', learn: '每股收益的增长和公司价值的增长不是一回事。' }
      ],
      render(i, st) { draw(i, st); }
    });
    tables(fig);
  })();

  window.S0405 = { D };
})();
