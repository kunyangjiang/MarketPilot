/* S03-02 的图。数字在 data.js；不自动播放。
 * 图 1：同一串现金流换三个折现率（两个标签页，各 4 步）；图 2：价格走向面值（4 步，最后一步换成真实国债） */
(function () {
  'use strict';
  const D = window.S0302Data, usd = D.usd;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const f1 = v => v.toFixed(1);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  const listHtml = steps => steps.map((s, i) => '<li><b>' + (i + 1) + '</b><span><strong>' + s.label + '</strong>　' + s.what + ' ' + s.why + ' <em>' + s.learn + '</em></span></li>').join('');

  /* ---------- 图 1 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    let tab = 'a', rate = 4;
    const rows = $('fig1-rows'), ck = $('fig1-ck');
    const rel = r => r === 4 ? '等于面值' : r > 4 ? '低于面值（折价）' : '高于面值（溢价）';

    function stepsA(r) {
      const o = D.at(r), y = r + '%';
      return [
        { label: '合同上的钱', what: '1 年后 $4，2 年后 $104。', why: '票息和本金从买入那天起就写定了，不随市场变。', learn: `下面三步，把它们按 ${y} 折回今天。` },
        { label: '$4 折回今天', what: `按 ${y} 折现，1 年后的 $4 今天值 ${usd(o.a)}。`, why: `$4 ÷ ${(1 + r / 100).toFixed(2)} ≈ ${usd(o.a)}。`, learn: '同一个 $4，折现率不同，现值不同。' },
        { label: '$104 折回今天', what: `按 ${y} 折现，2 年后的 $104 今天值 ${usd(o.b)}。`, why: `$104 ÷ ${(1 + r / 100).toFixed(2)}² ≈ ${usd(o.b)}。`, learn: '越远的钱，对折现率越敏感。' },
        { label: '相加得到价格', what: `${usd(o.a)} + ${usd(o.b)} = ${usd(o.price)}，${rel(r)}。`, why: '买家按这个价买进，每年的回报正好是市场要的收益率。', learn: r === 4 ? '票面利率等于收益率，价格等于面值。' : r > 4 ? '收益率高于票面利率，价格低于面值。' : '收益率低于票面利率，价格高于面值。' }
      ];
    }
    function stepsB(r) {
      const o = D.at(r), y = r + '%', same = r === 4, less = r > 4;
      const w = less ? '少' : '多';
      return [
        { label: '新债和旧债', what: `市场上同类新债每年付 $${r}，小林的旧债每年付 $4。`, why: same ? '两者一样，没有差额。' : `旧债每年${w}付 $1，一共${w}付 2 次。`, learn: same ? '价格就是面值。' : `买家要把这两笔「${w}拿的票息」在买入价里${less ? '讨回来' : '补给卖家'}。` },
        { label: '第 1 年的差额', what: same ? '第 1 年没有差额，现值 $0。' : `${w} $1，折回今天值 ${usd(o.d1)}。`, why: same ? '' : `$1 ÷ ${(1 + r / 100).toFixed(2)} ≈ ${usd(o.d1)}。`, learn: same ? '新债旧债一样。' : '差额也要折现。' },
        { label: '第 2 年的差额', what: same ? '第 2 年也没有差额。' : `${w} $1，折回今天值 ${usd(o.d2)}。`, why: same ? '' : `$1 ÷ ${(1 + r / 100).toFixed(2)}² ≈ ${usd(o.d2)}。`, learn: same ? '合计 $0。' : `两笔合计 ${usd(o.dsum)}。` },
        { label: '得到价格', what: same ? `价格 = ${usd(100)}。` : `${usd(100)} ${less ? '−' : '+'} ${usd(o.dsum)} = ${usd(o.price)}。`, why: '这和图的另一页把两笔现金流直接折现，得到同一个数。', learn: same ? '价格等于面值。' : less ? '价格低于面值：折价。' : '价格高于面值：溢价。' }
      ];
    }
    const STEPS = { a: stepsA(rate), b: stepsB(rate) };

    const row = (tm, cf, pv, cls) => `<li class="f1-r${cls || ''}"><span class="tm">${tm}</span>${cf}${pv}</li>`;
    const cfc = (small, b, vio) => `<span class="cf${vio ? ' vio' : ''}"><small>${small}</small><b>${b}</b></span>`;
    const pvc = (i, on, cur, small, b, vio) => on ? `<span class="pvc on${cur ? ' cur' : ''}${vio ? ' vio' : ''}"><small>${small}</small><b>${b}</b></span>` : `<span class="pvc"><span class="ph">${i}</span></span>`;

    function draw(t, i) {
      const o = D.at(rate);
      if (t === 'a') {
        rows.innerHTML =
          row('今天', cfc('合同', '—'), pvc('第 4 步：相加', i >= 3, i === 3, rel(rate), '价格 ' + usd(o.price)), ' sum') +
          row('1 年后', cfc('票息', '$4'), pvc('第 2 步：折回今天', i >= 1, i === 1, '折回今天', usd(o.a))) +
          row('2 年后', cfc('票息 + 本金', '$104'), pvc('第 3 步：折回今天', i >= 2, i === 2, '折回今天', usd(o.b)));
        ck.hidden = true;
      } else {
        const same = rate === 4, less = rate > 4, w = same ? '同' : less ? '少 $1' : '多 $1';
        const cf = same ? cfc('新债 $' + rate + ' · 旧债 $4', '一样') : cfc('新债 $' + rate + ' · 旧债 $4', '旧债' + w, less);
        rows.innerHTML =
          row('今天', cfc('合同', '—'), pvc('第 4 步：得到价格', i >= 3, i === 3, '价格', same ? usd(100) : usd(100) + (less ? ' − ' : ' + ') + usd(o.dsum) + ' = ' + usd(o.price), less), ' sum') +
          row('1 年后', cf, pvc('第 2 步：折回今天', i >= 1, i === 1, '差额的现值', same ? '$0' : usd(o.d1), less)) +
          row('2 年后', cf, pvc('第 3 步：折回今天', i >= 2, i === 2, '差额的现值', same ? '$0' : usd(o.d2), less));
        if (rate === 5 && i >= 3) {
          ck.hidden = false;
          ck.textContent = `验算：按 ${usd(o.price)} 买进，一年后 ${usd(o.price)} × 1.05 ≈ ${usd(o.withHeld)}，付出票息 $4 后剩 ${usd(o.after)}，再放一年 ≈ $104.00。`;
        } else ck.hidden = true;
      }
      fig.dataset.t = t;
    }

    const runs = {};
    ['a', 'b'].forEach(t => {
      const box = fig.querySelector('.f1-run[data-t=' + t + ']');
      runs[t] = stepper(box, { steps: STEPS[t], render(i, st) { if (t === tab) draw(t, st ? 3 : i); } });
    });
    function refresh() {
      STEPS.a.splice(0, 4, ...stepsA(rate)); STEPS.b.splice(0, 4, ...stepsB(rate));
      ['a', 'b'].forEach(t => { fig.querySelector('.f1-run[data-t=' + t + '] .pf-steps').innerHTML = listHtml(STEPS[t]); runs[t].show(0); runs[t].apply(); });
    }
    const tabBtns = [...$('fig1-tab').querySelectorAll('button')];
    function pick(t) {
      tab = t;
      tabBtns.forEach(b => { const on = b.dataset.t === t; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
      fig.querySelectorAll('.f1-run').forEach(b => b.classList.toggle('idle', b.dataset.t !== t));
      runs[t].show(0); runs[t].apply();
    }
    tabBtns.forEach((b, k) => {
      b.addEventListener('click', () => pick(b.dataset.t));
      b.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        const n = tabBtns[(k + (e.key === 'ArrowRight' ? 1 : tabBtns.length - 1)) % tabBtns.length]; n.focus(); pick(n.dataset.t);
      });
    });
    $('fig1-rate').addEventListener('click', e => {
      const b = e.target.closest('button[data-r]'); if (!b) return;
      rate = +b.dataset.r;
      $('fig1-rate').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      refresh();
    });
    pick('a');
    tables(fig);
  })();

  /* ---------- 图 2 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const o5 = D.at(5), o3 = D.at(3);
    const S5 = [o5.price, o5.p1, 100], S3 = [o3.price, o3.p1, 100];
    const [c0, c1, c2, c3] = D.CDR;
    const STEPS = [
      { label: '坐标', what: '横轴是时间，纵轴是每 $100 面值的价格，虚线是面值 $100。', why: '到期那天，财政部按面值还本。', learn: '先记住这条虚线：价格最后要落在它上面。' },
      { label: '收益率保持 5%', what: `价格 ${usd(S5[0])} → ${usd(S5[1])} → ${usd(100)}。`, why: '剩下少拿的票息：2 笔 → 1 笔 → 0 笔，要补给买家的差额一年比一年少。', learn: '收益率没动，折价的价格一路走向面值。' },
      { label: '收益率保持 3%', what: `价格 ${usd(S3[0])} → ${usd(S3[1])} → ${usd(100)}。`, why: '剩下多拿的票息：2 笔 → 1 笔 → 0 笔，多付的那部分一年比一年少。', learn: '溢价的价格一路走向面值，也在到期落在虚线上。' },
      { label: '真实国债 91282CDR9', what: `四个点：${usd(c0.price)}（拍卖）、约 ${usd(c1.price)}、约 ${usd(c2.price)}、${usd(100, 0)}（到期）。`, why: '2022 年市场收益率大幅上升，价格跌了；剩下的时间越来越短，能折掉的差额也越来越少。', learn: '空心点是按当天财政部收益率估算的，不是成交价；纵轴范围已经改变。' }
    ];

    /* 画一张图：narrow 时用较窄的版面。i 是第几步（0 起） */
    function chart(svg, W, H, narrow, i) {
      const L = narrow ? 46 : 62, R = W - (narrow ? 34 : 62), T = 24, B = H - (narrow ? 70 : 76);
      const real = i === 3, lo = real ? 95 : 97, hi = real ? 101 : 103;
      const y = p => B - (p - lo) / (hi - lo) * (B - T);
      const g = [];
      for (let t = lo; t <= hi; t++) g.push(`<line class="gd" x1="${L}" x2="${R}" y1="${f1(y(t))}" y2="${f1(y(t))}"/><text x="${L - 8}" y="${f1(y(t) + 4)}" text-anchor="end">${t}</text>`);
      g.push(`<line class="ax" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`);
      g.push(`<line class="par" x1="${L}" x2="${R}" y1="${f1(y(100))}" y2="${f1(y(100))}"/>`);
      let xs, xl;
      if (!real) { xs = [0, 1, 2].map(k => L + k * (R - L) / 2); xl = ['今天', '1 年后', '到期']; }
      else { xs = D.CDR.map(c => L + c.m / 24 * (R - L)); xl = D.CDR.map(c => c.k.slice(0, 7)); }
      xs.forEach((x, k) => g.push(`<text x="${f1(x)}" y="${B + 20}" text-anchor="${k === 0 ? 'start' : k === xs.length - 1 && !narrow ? 'end' : 'middle'}"${narrow && real ? ' style="font-size:11px"' : ''}>${xl[k]}</text>`));
      const mid = (xs[0] + xs[1]) / 2;
      g.push(`<text x="${f1(real ? (xs[1] + xs[2]) / 2 : mid)}" y="${f1(y(100) - 7)}" text-anchor="middle" class="pl">面值 $100</text>`);
      const series = (S, cls, below, cur) => {
        g.push(`<polyline class="ln ${cls}" points="${S.map((p, k) => f1(xs[k]) + ',' + f1(y(p))).join(' ')}"/>`);
        S.forEach((p, k) => {
          g.push(`<circle class="dt ${cls}${cur ? ' cur' : ''}" cx="${f1(xs[k])}" cy="${f1(y(p))}" r="6"/>`);
          const anc = k === 0 ? 'start' : k === 2 ? 'end' : 'middle', dx = k === 0 ? -6 : k === 2 ? 6 : 0;
          g.push(`<text class="n ${cls}" x="${f1(xs[k] + dx)}" y="${f1(y(p) + (below ? 24 : -14))}" text-anchor="${anc}">${usd(p)}</text>`);
        });
      };
      if (i === 1) series(S5, 'v', true, true);
      if (i === 2) { series(S5, 'v', true, false); series(S3, '', false, true); }
      if (i >= 1 && i <= 2) {
        const nb = `5% 档：剩下少拿的票息 2 笔 → 1 笔 → 0 笔`, na = `3% 档：剩下多拿的票息 2 笔 → 1 笔 → 0 笔`;
        g.push(`<text class="v" x="${L}" y="${B + 44}">${nb}</text>`);
        if (i === 2) g.push(`<text x="${L}" y="${B + 62}">${na}</text>`);
      }
      if (real) {
        const P = D.CDR.map(c => c.price);
        g.push(`<polyline class="ln" points="${P.map((p, k) => f1(xs[k]) + ',' + f1(y(p))).join(' ')}"/>`);
        P.forEach((p, k) => {
          const c = D.CDR[k], hollow = !c.real;
          g.push(`<circle class="dt${hollow ? ' h' : ''}" cx="${f1(xs[k])}" cy="${f1(y(p))}" r="6.5"/>`);
          const pre = hollow ? '约 ' : '', right = k === 3, up = k === 0 || k === 3;
          const anc = k === 1 ? 'end' : right ? 'end' : 'start';
          const dx = k === 1 ? 8 : k === 2 ? -8 : k === 0 ? -6 : 0;
          const yy = y(p) + (up ? -14 : 24);
          g.push(`<text class="n" x="${f1(xs[k] + dx)}" y="${f1(yy)}" text-anchor="${anc}">${pre}${usd(p, c.k === '2023-12-31' ? 0 : 2)} <tspan class="lb">${c.lab}</tspan></text>`);
        });
      }
      svg.innerHTML = g.join('');
    }
    function after(i) {
      const real = i === 3;
      $('fig2-kind').textContent = real ? '真实数据 · 估算' : '简化例子';
      $('fig2-kind').classList.toggle('model', !real);
      $('fig2-desc').textContent = real ? '真实国债 91282CDR9，每 $100 面值的价格' : '2 年期国债，票面利率 4%，每年付息；收益率一直不变';
      $('fig2-axnote').hidden = !real; $('fig2-key').hidden = !real; $('fig2-src').hidden = !real;
    }
    stepper(fig, {
      steps: STEPS,
      render(i, st) { const k = st ? 3 : i; chart($('fig2-w'), 640, 322, false, k); chart($('fig2-n'), 340, 330, true, k); after(k); }
    });
    tables(fig);
  })();

  window.S0302 = { D };
})();
