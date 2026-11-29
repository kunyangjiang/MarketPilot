/* S04-03 的图。数字在 data.js；不自动播放。
 * 图 1：时间轴上的天平（三个标签页，各 4 步）；图 2：2022 年的收益率变动与价格变动（4 步）；图 3：同样 $100，价值落在哪些年（4 步） */
(function () {
  'use strict';
  const D = window.S0403Data, f2 = D.f2, pct = D.pct, usd = D.usd;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    fig.querySelectorAll('details.tbl').forEach(d => {
      const st = s => { if (s) d.open = true; };
      st(isStatic()); onMode(st);
    });
  }
  /* 按钮组：点按或用左右键切换，aria-pressed 标出当前选中 */
  function seg(group, pick) {
    const bs = [...group.querySelectorAll('button[data-k]')];
    const set = k => { bs.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.k === k))); pick(k); };
    group.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) set(+b.dataset.k); });
    group.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const i = bs.indexOf(document.activeElement); if (i < 0) return;
      const j = (i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length;
      e.preventDefault(); bs[j].focus(); set(j);
    });
    return set;
  }
  function arrows(root) {
    root.addEventListener('keydown', e => {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.target.closest('.seg,input,textarea,summary')) return;
      const b = root.querySelector('[data-a=' + (e.key === 'ArrowLeft' ? 'prev' : 'next') + ']:not([hidden])');
      if (b && !b.disabled && b.offsetParent) { e.preventDefault(); b.click(); }
    });
  }

  /* ---------- 图 1：时间轴上的天平 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    function steps(t) {
      const n = t.n, zero = t.price < 99, last = t.pv[n - 1];
      const dur = f2(t.dur);
      const mid = t.pv.slice(0, n - 1);
      const wsum = '1 × ' + pct(t.w[0]) + ' + 2 × ' + pct(t.w[1]) + ' + …… + ' + n + ' × ' + pct(t.w[n - 1]);
      return [
        { label: '时间轴和横梁', what: `横轴是第 1 年到第 ${n} 年，横梁平放，还没有放支点。`, why: '每根竖条的高度，是那一年的现金流折回今天的现值。', learn: '先看每一年有多少分量，再找让横梁平衡的那个点。' },
        zero
          ? { label: '中间没有付款', what: `这是一张零息债券：第 1 年到第 ${n - 1} 年什么也不付，时间轴上是空的。`, why: '没有票息，所有的重量只能落在最后一天。', learn: '横梁上现在没有任何砝码。' }
          : { label: '立起票息', what: `第 1 年到第 ${n - 1} 年各立一根竖条：每年 $4 票息，折回今天是 ${usd(mid[0])}、${usd(mid[1])}……直到第 ${n - 1} 年的 ${usd(mid[n - 2])}。`, why: '越往后，同样的 $4 折得越狠，竖条越矮。', learn: `前 ${n - 1} 年合计 ${usd(mid.reduce((s, x) => s + x, 0))}，占价格的 ${pct(mid.reduce((s, x) => s + x, 0) / t.price)}。` },
        zero
          ? { label: '立起最后一笔', what: `第 ${n} 年的 $100 折回今天是 ${usd(last)}，占价格的 100%。`, why: '价格就是这一笔钱的现值。', learn: '全部的重量压在第 30 年这一根竖条上。' }
          : { label: '立起最后一笔', what: `第 ${n} 年的 $104（最后一次票息加本金）折回今天是 ${usd(last)}，占价格的 ${pct(t.w[n - 1])}。`, why: n === 10 ? '这一根太高，图上画了断轴，数字写在顶端。' : '期限长了，最后一笔被折得很轻：只占价格的三分之一。', learn: n === 10 ? '重量大部分压在最后一年。' : '前面二十九年的票息合起来，比最后一笔还重。' },
        { label: '放上支点', what: `支点放在 ${dur} 年，横梁正好平衡：麦考利久期 ${dur} 年。`, why: zero ? '零息债券的久期就等于到期时间。' : `每一年的位置按现值占价格的比例加权：${wsum} ≈ ${dur} 年。`, learn: zero ? '重量压在最后一天，支点就在最后一天。' : n === 10 ? '10 年期的支点在 8.44 年。' : '30 年期付息债券的支点只在 17.98 年，不到 30 年的六成。' }
      ];
    }
    function draw(el, t, k, narrow) {
      const svg = el.querySelector(narrow ? '.f1n' : '.f1w');
      const W = narrow ? 340 : 640, H = narrow ? 230 : 250, L = narrow ? 14 : 30, R = W - (narrow ? 14 : 20), B = narrow ? 168 : 182, T = 26, n = t.n;
      const x = tt => L + (tt - 0.5) / n * (R - L), bw = (R - L) / n * (n <= 10 ? 0.62 : 0.66), hh = v => Math.min(v, D.F1MAX * 0.94) / D.F1MAX * (B - T);
      const g = [];
      g.push(`<rect class="beam" x="${L - 6}" y="${B}" width="${R - L + 12}" height="6" rx="3"/>`);
      const tick = n <= 10 ? [...Array(n)].map((_, i) => i + 1) : narrow ? [1, 10, 20, 30] : [1, 5, 10, 15, 20, 25, 30];
      tick.forEach(tt => g.push(`<line class="tk" x1="${x(tt).toFixed(1)}" x2="${x(tt).toFixed(1)}" y1="${B + 6}" y2="${B + 10}"/><text class="xl" x="${x(tt).toFixed(1)}" y="${B + 22}" text-anchor="middle">${tt}</text>`));
      g.push(`<text class="xl" x="${R}" y="${B + 36}" text-anchor="end">年</text>`);
      const lab = tt => n <= 10 || [1, 10, 20, n].includes(tt);
      t.pv.forEach((v, i) => {
        const tt = i + 1, isLast = tt === n; if (v === 0) return;
        if ((isLast && k < 3) || (!isLast && k < 2)) return;
        const h = hh(v), broken = v > D.F1MAX, cx = x(tt);
        g.push(`<rect class="bar${isLast ? ' last' : ''}" x="${(cx - bw / 2).toFixed(1)}" y="${(B - h).toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}"/>`);
        if (broken) g.push(`<path class="brk" d="M${(cx - bw / 2 - 2).toFixed(1)} ${(B - h * 0.55 + 4).toFixed(1)} l${(bw + 4).toFixed(1)} -8 M${(cx - bw / 2 - 2).toFixed(1)} ${(B - h * 0.55 + 10).toFixed(1)} l${(bw + 4).toFixed(1)} -8"/>`);
        if (lab(tt)) g.push(`<text class="bv${isLast ? ' lv' : ''}" x="${Math.min(cx, R - 8).toFixed(1)}" y="${(B - h - 6).toFixed(1)}" text-anchor="middle">${f2(v)}</text>`);
      });
      if (k >= 4) {
        const px = x(t.dur);
        g.push(`<path class="fu" d="M${px.toFixed(1)} ${B + 6} l-12 22 h24 z"/>`);
        g.push(`<text class="fl" x="${Math.min(Math.max(px, L + 70), R - 70).toFixed(1)}" y="${B + (narrow ? 52 : 50)}" text-anchor="middle">麦考利久期 ${f2(t.dur)} 年</text>`);
      }
      svg.innerHTML = g.join('');
    }
    const apis = [];
    fig.querySelectorAll('.f1-run').forEach((el, i) => {
      const t = D.tabs[i], ST = steps(t);
      apis.push(stepper(el, { steps: ST, render(s, st) { const k = st ? 4 : s + 1; draw(el, t, k, false); draw(el, t, k, true); } }));
      arrows(el);
    });
    const show = k => { fig.querySelectorAll('.f1-run').forEach((el, j) => { el.hidden = j !== k && !isStatic(); }); };
    const set = seg($('fig1-seg'), k => { show(k); if (!isStatic()) apis[k].show(0); });
    onMode(st => { const cur = +$('fig1-seg').querySelector('[aria-pressed=true]').dataset.k; show(cur); });
    show(0);
    tables(fig);
  })();

  /* ---------- 图 2：2022 年 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const R = D.rows;
    const steps = [
      { label: '收益率升了多少', what: `2021 年 12 月 31 日到 2022 年 12 月 30 日：2 年期 ${f2(R[0].a)}% → ${f2(R[0].b)}%，升 ${f2(R[0].dy)} 个百分点；10 年期 ${f2(R[1].a)}% → ${f2(R[1].b)}%，升 ${f2(R[1].dy)}；30 年期 ${f2(R[2].a)}% → ${f2(R[2].b)}%，升 ${f2(R[2].dy)}。`, why: '三张教学债券按面值发行，票面利率等于当天同期限的收益率，每半年付息；收益率一夜之间跳到年底的水平。', learn: '升得最多的是 2 年期。' },
      { label: '各自的久期', what: `麦考利久期：2 年期 ${f2(R[0].dur)} 年，10 年期 ${f2(R[1].dur)} 年，30 年期 ${f2(R[2].dur)} 年。`, why: '30 年期的票面利率只有 1.90%，早到手的钱很少，支点被推到 23 年。', learn: '决定跌幅的是「收益率变动 × 修正久期」。' },
      { label: '重算的跌幅', what: `价格重算后：2 年期跌 ${f2(R[0].drop)}%（${usd(R[0].price)}），10 年期跌 ${f2(R[1].drop)}%（${usd(R[1].price)}），30 年期跌 ${f2(R[2].drop)}%（${usd(R[2].price)}）。`, why: '2 年期变动大，但久期只有 2 年左右；30 年期变动小一些，久期却有 23 年。', learn: '利率升得最多的，不是跌得最多的。' },
      { label: '久期估计的空隙', what: `虚线是用久期估计的跌幅：${f2(R[0].est)}%、${f2(R[1].est)}%、${f2(R[2].est)}%。`, why: '变动越大，估计和重算之间的空隙越大，这个空隙就是凸性。', learn: `30 年期的估计跌 ${f2(R[2].est)}%，重算只跌 ${f2(R[2].drop)}%，差了约 11 个百分点。` }
    ];
    const rows = fig.querySelector('.f2-rows');
    stepper(fig, { steps, render(i, st) { reveal(rows, st ? 4 : i + 1, st); } });
    arrows(fig);
    tables(fig);
  })();

  /* ---------- 图 3：同样 $100，价值落在哪些年 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const [A, B] = D.stocks;
    const steps = [
      { label: '两条累计曲线', what: '横轴是年份，纵轴是「到这一年为止已经兑现的价值占今天价格的比例」。', why: '两只股票今天的价格都是 $100，折现率都是 8%。', learn: '股票甲的曲线很快爬升，股票乙爬得很慢。' },
      { label: '第 10 年', what: `头 10 年：股票甲已经兑现 ${pct(A.cum(10))}，股票乙只有 ${pct(B.cum(10))}。`, why: '甲每年的现金多（明年 $7，每年增长 1%），乙少（明年 $2，每年增长 6%）。', learn: '乙的价值大部分还没有兑现。' },
      { label: '第 30 年', what: `头 30 年：股票甲 ${pct(A.cum(30))}，股票乙 ${pct(B.cum(30))}。`, why: '乙的价值有一半以上，要等 30 年以后才兑现。', learn: '价值落得越远，折现率一变，受伤越重。' },
      { label: '折现率升到 9%', what: `未来的现金一分不变：股票甲从 $100 降到 ${usd(A.p9)}，跌 ${pct(A.fall)}；股票乙降到 ${usd(B.p9)}，跌 ${pct(B.fall)}。`, why: '乙的跌幅是甲的 2.7 倍左右。', learn: '这里「成长股」的唯一含义，是现金流更多落在远期。' }
    ];
    const MAXT = 100, YT = 14, YB = 196;
    function chart(svg, W, narrow, k) {
      const L = narrow ? 34 : 40, R = W - (narrow ? 50 : 62), x = t => L + t / MAXT * (R - L), y = v => YB - v * (YB - YT);
      const g = [];
      for (const v of [0, 0.25, 0.5, 0.75, 1]) g.push(`<line class="${v === 0 ? 'ax' : 'gd'}" x1="${L}" x2="${R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="ay" x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v * 100}%</text>`);
      (narrow ? [0, 10, 30, 50, 100] : [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]).forEach(t => g.push(`<line class="tk" x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="${YB}" y2="${YB + 4}"/><text class="xl" x="${x(t).toFixed(1)}" y="${YB + 17}" text-anchor="middle">${t}</text>`));
      g.push(`<text class="xl" x="${R}" y="${YB + 31}" text-anchor="end">年</text>`);
      [10, 30].forEach((t, j) => {
        if (k < j + 2) return;
        g.push(`<line class="vl" x1="${x(t).toFixed(1)}" x2="${x(t).toFixed(1)}" y1="${YT}" y2="${YB}"/>`);
        D.stocks.forEach((s, si) => {
          const v = s.cum(t), cy = y(v);
          g.push(`<circle class="dt${si ? ' b' : ''}" cx="${x(t).toFixed(1)}" cy="${cy.toFixed(1)}" r="4"/>`);
          g.push(`<text class="rd${si ? ' b' : ''}" x="${(x(t) + 7).toFixed(1)}" y="${(cy + (si ? 15 : -7)).toFixed(1)}">${si ? '乙' : '甲'} ${pct(v)}</text>`);
        });
      });
      D.stocks.forEach((s, si) => {
        const pts = []; for (let t = 0; t <= MAXT; t++) pts.push(x(t).toFixed(1) + ',' + y(s.cum(t)).toFixed(1));
        g.push(`<polyline class="cv${si ? ' b' : ''}" points="${pts.join(' ')}"/>`);
        g.push(`<text class="nm${si ? ' b' : ''}" x="${(R + 6).toFixed(1)}" y="${(y(s.cum(MAXT)) + 4).toFixed(1)}">${s.name}</text>`);
      });
      svg.innerHTML = g.join('');
    }
    stepper(fig, {
      steps,
      render(i, st) {
        const k = st ? 4 : i + 1;
        chart($('fig3-w'), 640, false, k); chart($('fig3-n'), 340, true, k);
        reveal(fig.querySelector('.f3bw'), k, st);
      }
    });
    arrows(fig);
    tables(fig);
  })();
})();
