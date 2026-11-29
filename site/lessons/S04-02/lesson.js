/* S04-02 的图。数字在 data.js；不自动播放。
 * 图 1：两个价格推出两个即期利率（5 步）；图 2：三天的收益率曲线（4 步，每条线可单独开关）；
 * 图 3：同一个 10 年的两种分法（4 步）；图 4：倒挂与后来的波峰（5 步，逐段高亮，表格同步） */
(function () {
  'use strict';
  const D = window.S0402Data, f2 = D.f2, f2s = D.f2s;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    fig.querySelectorAll('details.tbl').forEach(d => {
      const st = s => { if (s) d.open = true; };
      st(isStatic()); onMode(st);
    });
  }
  /* 分步图里按左右键 = 上一步 / 下一步（焦点在输入框或按钮组上时不接管） */
  function arrows(root) {
    root.addEventListener('keydown', e => {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.target.closest('input,textarea,summary')) return;
      const b = root.querySelector('[data-a=' + (e.key === 'ArrowLeft' ? 'prev' : 'next') + ']');
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    });
  }

  /* ---------- 图 1：从两个价格推出两个即期利率 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const pc = x => (x * 100).toFixed(x === D.ytm ? 2 : 0) + '%';
    const steps = [
      { label: '两样证券', what: `上行是 1 年期零息国债，价格 $${D.zeroPx.toFixed(2)}，1 年后付 $${D.face}；下行是 2 年期国债，票面利率 5%，价格 $${D.bondPx.toFixed(2)}，1 年后付 $${D.cpn}，2 年后付 $${D.bondFace}。`, why: '这是假设的两样东西，没有哪一天的真实报价。', learn: '要从这两个价格推出每个期限自己的利率。' },
      { label: '1 年期即期利率', what: `零息国债只付一笔钱：$${D.face} ÷ $${D.zeroPx.toFixed(2)} − 1 ≈ 4%。`, why: '没有票息，没有再投资的问题，价格直接给出这一年的利率。', learn: '1 年期的即期利率 ≈ 4%。' },
      { label: '折回第一笔票息', what: `2 年期国债 1 年后的 $${D.cpn}，和 1 年期零息国债是同一种钱，按 4% 折现：$${D.cpn} ÷ 1.04 ≈ $${D.cpnPV.toFixed(2)}。`, why: '同一天、同一种钱，只能有一个价格。', learn: `价格 $${D.bondPx.toFixed(2)} 里有 $${D.cpnPV.toFixed(2)} 是为第一笔票息付的。` },
      { label: '2 年期即期利率', what: `$${D.bondPx.toFixed(2)} − $${D.cpnPV.toFixed(2)} = $${D.rest.toFixed(2)}，就是 2 年后那笔 $${D.bondFace} 今天的价值；($${D.bondFace} ÷ $${D.rest.toFixed(2)}) 开平方再减 1 ≈ 5%。`, why: '从最短的期限推起，一个期限一个期限往长里推，行话叫自举。', learn: '2 年期的即期利率 ≈ 5%。' },
      { label: '到期收益率是混合', what: `让 $${D.cpn} 和 $${D.bondFace} 都按同一个利率折回今天、加起来等于 $${D.bondPx.toFixed(2)}，这个利率约是 ${(D.ytm * 100).toFixed(2)}%。`, why: '这张债券的钱绝大部分在第 2 年才到手，所以混合的结果靠近 5%。', learn: '到期收益率落在 4% 和 5% 之间：它是各期即期利率的混合。' }
    ];
    /* 竖向小刻度：4%、4.97%、5%，标签错开 */
    const sc = $('fig1-sc');
    (function () {
      const W = 300, H = 118, y = v => 100 - (v - 0.04) / 0.01 * 84;
      const marks = [[0.04, '4% 1 年期即期利率', 'm1'], [D.ytm, `${(D.ytm * 100).toFixed(2)}% 到期收益率`, 'my'], [D.spot2, '5% 2 年期即期利率', 'm2']];
      let ly = [];
      marks.forEach((m, i) => { const yy = y(m[0]); ly.push(i === 0 ? yy : Math.min(yy, ly[i - 1] - 17)); });
      // 标签从上到下：5%、4.97%、4%
      const lab = [ly[0], 0, 0];
      lab[2] = y(D.spot2); lab[1] = Math.max(y(D.ytm), lab[2] + 17); lab[0] = Math.max(y(0.04), lab[1] + 17);
      let g = `<line class="sx" x1="22" x2="22" y1="10" y2="${H - 6}"/>`;
      marks.forEach((m, i) => {
        const yy = y(m[0]);
        g += `<line class="mk ${m[2]}" x1="14" x2="34" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}"/><line class="ld ${m[2]}" x1="34" x2="52" y1="${yy.toFixed(1)}" y2="${lab[i].toFixed(1)}"/><text class="mt ${m[2]}" x="58" y="${(lab[i] + 4).toFixed(1)}">${m[1]}</text>`;
      });
      sc.innerHTML = g;
      sc.setAttribute('viewBox', `0 0 ${W} ${H}`);
    })();
    stepper(fig, {
      steps,
      render(i, st) { reveal(fig.querySelector('.f1-g'), st ? 5 : i + 1, st); reveal(fig.querySelector('.f1-sc'), st ? 5 : i + 1, st); }
    });
    arrows(fig);
    tables(fig);
  })();

  /* ---------- 图 2：三天的收益率曲线 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const YMIN = -0.5, YMAX = 6, CL = ['solid', 'dashed', 'dotted'];
    const on = [true, true, true];
    const boxes = [...fig.querySelectorAll('input[data-d]')];
    let cur = 0, stat = false;
    const steps = [
      { label: '2021 年 12 月 31 日', what: `3 个月期 ${f2(D.days[0].y[0])}%，10 年期 ${f2(D.days[0].y[7])}%：曲线从贴着零的短端，陡峭地向上走。`, why: '按远期利率的道理，市场预计利率会从很低的位置升上去。', learn: '后来的确如此：2022 年 3 月 16 日，联储把目标区间上调到 0.25%–0.50%；到 2023 年 7 月 26 日加到 5.25%–5.50%。' },
      { label: '2023 年 5 月 4 日', what: `3 个月期 ${f2(D.days[1].y[0])}%，10 年期 ${f2(D.days[1].y[7])}%：短的比长的高出 ${f2(D.days[1].y[0] - D.days[1].y[7])} 个百分点，曲线倒挂。`, why: '短端跟着联储升到 5% 以上，长端低得多：市场预计利率迟早要降下来。', learn: '降息后来也来了：2024 年 9 月 18 日，联储把目标区间下调 0.50 个百分点，到 4.75%–5.00%。' },
      { label: '2026 年 11 月 12 日', what: `3 个月期 ${f2(D.days[2].y[0])}%，10 年期 ${f2(D.days[2].y[7])}%：曲线又回到平缓向上。`, why: '这一天就是第 1 阶段第 5、6 课那张利率表的日子。', learn: '三天的形状各不相同，同一个道理在读：长端 = 对未来短期利率的预期 + 补偿。' },
      { label: '谁升了多少', what: `从 2021 年底到 2023 年 5 月，3 个月期升了 ${f2(D.days[1].y[0] - D.days[0].y[0])} 个百分点，10 年期只升了 ${f2(D.days[1].y[7] - D.days[0].y[7])} 个百分点。`, why: '利率上升，可以是整条曲线一起升，也可以主要是其中一段在升。', learn: '这一点本阶段下一课还会用到。' }
    ];
    function chart(svg, W, narrow, step) {
      const L = 40, R = W - 12, T = 14, B = narrow ? 246 : 252, x = t => L + (Math.log(1) + (t - 0.25) / (30 - 0.25) * (R - L)), y = v => B - (v - YMIN) / (YMAX - YMIN) * (B - T);
      const g = [];
      for (let v = 0; v <= 6; v++) g.push(`<line class="${v === 0 ? 'z' : 'gd'}" x1="${L}" x2="${R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="ay" x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v}%</text>`);
      g.push(`<line class="ax" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`);
      const lab = narrow ? [0, 5, 7, 9] : [0, 3, 5, 6, 7, 8, 9];
      D.tenors.forEach((t, i) => {
        g.push(`<line class="tk" x1="${x(t[1]).toFixed(1)}" x2="${x(t[1]).toFixed(1)}" y1="${B}" y2="${B + 4}"/>`);
        if (lab.includes(i)) g.push(`<text class="ax2" x="${x(t[1]).toFixed(1)}" y="${B + 18}" text-anchor="${i === 0 ? 'start' : 'middle'}">${t[0].replace(' 个月', ' 月').replace(' ', '')}</text>`);
      });
      const vis = k => on[k] && (stat || k <= step);
      const dim = k => !stat && step < 3 && k < step;
      D.days.forEach((d, k) => {
        if (!vis(k)) return;
        const pts = d.y.map((v, i) => x(D.tenors[i][1]).toFixed(1) + ',' + y(v).toFixed(1)).join(' ');
        g.push(`<g class="ln ${CL[k]}${dim(k) ? ' dim' : ''}"><polyline points="${pts}"/>${d.y.map((v, i) => `<circle cx="${x(D.tenors[i][1]).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${narrow ? 2.5 : 3}"/>`).join('')}</g>`);
        const px = x(7), py = y(d.y[6]);
        g.push(`<text class="tag${dim(k) ? ' dim' : ''}" x="${px.toFixed(1)}" y="${(py - 10).toFixed(1)}" text-anchor="middle">${d.tag}</text>`);
      });
      if ((stat || step === 3) && vis(0) && vis(1)) {
        [[0, 0.25], [7, 10]].forEach(([i, t]) => {
          const a = D.days[0].y[i], b = D.days[1].y[i], xx = x(t) + (i === 0 ? 14 : 0);
          g.push(`<line class="ar" x1="${xx.toFixed(1)}" x2="${xx.toFixed(1)}" y1="${(y(a) - 6).toFixed(1)}" y2="${(y(b) + 7).toFixed(1)}"/><path class="ah" d="M${(xx - 5).toFixed(1)} ${(y(b) + 14).toFixed(1)} L${xx.toFixed(1)} ${(y(b) + 5).toFixed(1)} L${(xx + 5).toFixed(1)} ${(y(b) + 14).toFixed(1)}"/>`);
          g.push(`<text class="al" x="${(xx + 8).toFixed(1)}" y="${((y(a) + y(b)) / 2 + 4).toFixed(1)}">${f2s(b - a)}</text>`);
        });
      }
      svg.innerHTML = g.join('');
    }
    function draw(step, st) {
      stat = st; cur = step;
      chart($('fig2-w'), 640, false, step);
      chart($('fig2-n'), 340, true, step);
      boxes.forEach((b, k) => { b.disabled = !st && k > step; b.closest('label').classList.toggle('na', b.disabled); });
    }
    const api = stepper(fig, { steps, render(i, st) { draw(i, st); } });
    boxes.forEach((b, k) => b.addEventListener('change', () => { on[k] = b.checked; draw(cur, stat); }));
    arrows(fig);
    tables(fig);
  })();

  /* ---------- 图 3：同一个 10 年，三天、两种分法 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const G = D.tp;
    const steps = [
      { label: '2021 年 12 月 31 日', what: `两个模型算出的未来 10 年平均短期利率是 ${G[0].acm[1].toFixed(2)}%（ACM）和 ${G[0].kw[1].toFixed(2)}%（Kim–Wright），当天 3 个月期只有 ${G[0].short3m.toFixed(2)}%。`, why: '两个模型都认为：未来 10 年的平均短期利率远高于今天。', learn: '曲线陡，主要是因为预期利率会升；期限溢价在两个模型里都是负的，大小差了十倍。' },
      { label: '2023 年 5 月 4 日', what: `预期平均短期利率 ${G[1].acm[1].toFixed(2)}%（ACM）和 ${G[1].kw[1].toFixed(2)}%（Kim–Wright），当天 3 个月期 ${G[1].short3m.toFixed(2)}%。`, why: '两个模型都认为：未来会降息。', learn: '曲线倒挂，主要是因为预期利率会降；两根柱的期限溢价都在零线以下，长短不同。' },
      { label: '2026 年 11 月 12 日', what: `预期平均短期利率 ${G[2].acm[1].toFixed(2)}%（ACM）和 ${G[2].kw[1].toFixed(2)}%（Kim–Wright），当天 3 个月期 ${G[2].short3m.toFixed(2)}%。`, why: '这一天就是第 1 阶段第 5 课图 1 的那一天。', learn: '期限溢价转为正值，Kim–Wright 的更大。' },
      { label: '倒挂开始的那一天', what: '2022 年 10 月 25 日，ACM 估计 10 年期期限溢价约 −0.35%，Kim–Wright 约 +0.54%。', why: '期限溢价看不见，只能用模型估计；两个模型可以给出方向相反的数。', learn: '下结论，要依靠两个模型都一致的部分：方向。' }
    ];
    const dayN = i => D.days[i].date;
    function wide(k) {
      const W = 640, L = 40, R = 632, T = 22, B = 252, vmin = -1.2, vmax = 6, y = v => B - (v - vmin) / (vmax - vmin) * (B - T), gw = (R - L) / 3, bw = 46;
      const g = [];
      for (let v = 0; v <= 6; v += 2) g.push(`<line class="gd" x1="${L}" x2="${R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="ay" x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v}%</text>`);
      g.push(`<line class="z" x1="${L}" x2="${R}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>`);
      G.forEach((e, gi) => {
        if (gi > k && k < 3) return;
        const gx = L + gi * gw, ms = [['ACM', e.acm], ['Kim–Wright', e.kw]];
        ms.forEach(([nm, v], mi) => {
          const bx = gx + 10 + mi * (bw + 14), exp = v[1], tp = v[2];
          g.push(`<rect class="be" x="${bx}" y="${y(exp).toFixed(1)}" width="${bw}" height="${(y(0) - y(exp)).toFixed(1)}"/>`);
          g.push(`<text class="bl" x="${bx + bw / 2}" y="${(y(exp / 2) + 4).toFixed(1)}" text-anchor="middle">${exp.toFixed(2)}</text>`);
          if (tp < 0) { g.push(`<rect class="bt neg" x="${bx}" y="${y(0).toFixed(1)}" width="${bw}" height="${(y(tp) - y(0)).toFixed(1)}"/>`); g.push(`<text class="bl tpl" x="${bx + bw / 2}" y="${(y(tp) + 14).toFixed(1)}" text-anchor="middle">${f2(tp)}</text>`); }
          else { g.push(`<rect class="bt pos" x="${bx}" y="${y(exp + tp).toFixed(1)}" width="${bw}" height="${(y(exp) - y(exp + tp)).toFixed(1)}"/>`); g.push(`<text class="bl tpl pl" x="${bx + bw / 2}" y="${(y(exp + tp * 0.7) + 4).toFixed(1)}" text-anchor="middle">${f2s(tp)}</text>`); }
          g.push(`<text class="bn" x="${bx + bw / 2}" y="${(y(Math.max(exp, exp + tp)) - 18).toFixed(1)}" text-anchor="middle">${nm}</text><text class="bf" x="${bx + bw / 2}" y="${(y(Math.max(exp, exp + tp)) - 6).toFixed(1)}" text-anchor="middle">拟合 ${v[0].toFixed(2)}</text>`);
        });
        g.push(`<line class="s3" x1="${gx + 4}" x2="${gx + gw - 4}" y1="${y(e.short3m).toFixed(1)}" y2="${y(e.short3m).toFixed(1)}"/>`);
        g.push(`<text class="s3t" x="${gx + 122}" y="${(y(e.short3m) - 16).toFixed(1)}">3 个月期</text><text class="s3t" x="${gx + 122}" y="${(y(e.short3m) - 4).toFixed(1)}">${e.short3m.toFixed(2)}</text>`);
        g.push(`<text class="gl" x="${gx + gw / 2}" y="${B + 20}" text-anchor="middle">${D.days[gi].short}</text>`);
      });
      return g.join('');
    }
    function narrow(k) {
      const W = 340, L = 8, R = 326, vmin = -1.6, vmax = 6.2, x = v => L + (v - vmin) / (vmax - vmin) * (R - L), gh = 128, T = 6, bh = 22;
      const g = [];
      G.forEach((e, gi) => {
        if (gi > k && k < 3) return;
        const gy = T + gi * gh;
        g.push(`<text class="gl" x="4" y="${gy + 12}">${dayN(gi)}</text>`);
        g.push(`<text class="s3t" x="${W - 6}" y="${gy + 12}" text-anchor="end">虚线：3 个月期 ${e.short3m.toFixed(2)}</text>`);
        [['ACM', e.acm], ['Kim–Wright', e.kw]].forEach(([nm, v], mi) => {
          const by = gy + 34 + mi * (bh + 22), exp = v[1], tp = v[2];
          g.push(`<text class="bn" x="${(x(0) + 8).toFixed(1)}" y="${by - 5}">${nm} · 拟合 ${v[0].toFixed(2)}</text>`);
          g.push(`<rect class="be" x="${x(0).toFixed(1)}" y="${by}" width="${(x(exp) - x(0)).toFixed(1)}" height="${bh}"/><text class="bl" x="${((x(0) + x(exp)) / 2).toFixed(1)}" y="${by + 15}" text-anchor="middle">${exp.toFixed(2)}</text>`);
          if (tp < 0) { g.push(`<rect class="bt neg" x="${x(tp).toFixed(1)}" y="${by}" width="${(x(0) - x(tp)).toFixed(1)}" height="${bh}"/>`); g.push(`<text class="bl tpl" x="${(x(tp) - 3).toFixed(1)}" y="${by + 15}" text-anchor="end">${f2(tp)}</text>`); }
          else { g.push(`<rect class="bt pos" x="${x(exp).toFixed(1)}" y="${by}" width="${(x(exp + tp) - x(exp)).toFixed(1)}" height="${bh}"/><text class="bl tpl" x="${(x(exp + tp) + 4).toFixed(1)}" y="${by + 15}">${f2s(tp)}</text>`); }
        });
        g.push(`<line class="s3" x1="${x(e.short3m).toFixed(1)}" x2="${x(e.short3m).toFixed(1)}" y1="${gy + 18}" y2="${gy + 34 + 2 * bh + 22}"/>`);
      });
      g.unshift(`<line class="z" x1="${x(0).toFixed(1)}" x2="${x(0).toFixed(1)}" y1="${T}" y2="${T + 3 * gh - 14}"/>`);
      return g.join('');
    }
    stepper(fig, {
      steps,
      render(i, st) { const k = st ? 3 : i; $('fig3-w').innerHTML = wide(k); $('fig3-n').innerHTML = narrow(k); fig.classList.toggle('last', st || i === 3); }
    });
    arrows(fig);
    tables(fig);
  })();

  /* ---------- 图 4：倒挂，和后来的波峰 ---------- */
  (function () {
    const fig = $('fig4'); if (!fig) return;
    const N = D.spread.length;
    const R = D.runs, MS = (i, nm) => D.label(i);
    const steps = R.map((r, k) => ({
      label: `${D.label(r.a)}至 ${D.label(r.b)}`,
      what: `月平均利差连续 ${r.n} 个月为负，最深 ${f2(D.spread[r.min])}（${D.label(r.min)}）。` + (r.peak != null ? ` NBER 认定的下一个波峰是 ${D.label(r.peak)}，从倒挂开始算起相隔 ${r.lead} 个月。` : ' 截至 2026 年 11 月 20 日，NBER 没有认定新的波峰。'),
      why: r.peak != null ? '前三次，倒挂之后 8 到 16 个月，NBER 认定的波峰就到了。' : '这是这几十年里最深、最长的一次；图上的虚线标尺标出前三次「8 到 16 个月」的区间。',
      learn: r.peak != null ? (k === 0 ? '倒挂先出现，波峰后到。' : k === 1 ? '这一次相隔最长，16 个月。' : '2020 年 2 月的波峰来自新冠疫情，不是利差「预测」出来的。') : 'NBER 的认定是回溯性的，通常在波峰之后几个月才公布；「没有认定」不能排除最近几个月刚刚开始的衰退。'
    }));
    steps.push({ label: '三处很浅的负值', what: `2020 年 2 月（${f2(D.spread[D.mi(2020, 2)])}，正是波峰所在的月份）、2025 年 3 至 4 月和 6 至 8 月（最低约 −0.06）。`, why: '都不到 0.1 个百分点，在图上几乎贴着零线。', learn: '不单列：它们算不算「倒挂」，取决于取哪一天、怎么平均。' });

    function build(svg, W, narrow, step, st) {
      const L = 34, Rr = W - 10, T = 14, B = narrow ? 214 : 222, vmin = -2, vmax = 4;
      const x = i => L + (i + 0.5) / N * (Rr - L), y = v => B - (v - vmin) / (vmax - vmin) * (B - T), xe = i => L + i / N * (Rr - L);
      const g = [];
      D.nber.forEach(b => { const a = D.mi(b[0], b[1]), c = D.mi(b[2], b[3]) + 1; g.push(`<rect class="rc" x="${xe(a).toFixed(1)}" y="${T}" width="${(xe(c) - xe(a)).toFixed(1)}" height="${B - T}"/>`); });
      const hi = st ? R.map((_, k) => k) : (step < R.length ? [step] : []);
      hi.forEach(k => { const r = R[k]; g.push(`<rect class="hb" x="${xe(r.a - 1).toFixed(1)}" y="${T}" width="${(xe(r.b + 2) - xe(r.a - 1)).toFixed(1)}" height="${B - T}"/>`); });
      for (const v of [-2, 2, 4]) g.push(`<line class="gd" x1="${L}" x2="${Rr}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/>`);
      for (const v of [-2, 0, 2, 4]) g.push(`<text class="ay" x="${L - 5}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${v}</text>`);
      g.push(`<line class="z" x1="${L}" x2="${Rr}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>`);
      g.push(`<text class="zl" x="${L + 4}" y="${(y(0) + 14).toFixed(1)}">低于零 = 倒挂</text>`);
      g.push(`<polyline class="sl" points="${D.spread.map((v, i) => x(i).toFixed(1) + ',' + y(v).toFixed(1)).join(' ')}"/>`);
      hi.forEach(k => {
        const r = R[k], pts = []; for (let i = r.a; i <= r.b; i++) pts.push(x(i).toFixed(1) + ',' + y(D.spread[i]).toFixed(1));
        g.push(`<polyline class="sh" points="${pts.join(' ')}"/>`);
        g.push(`<circle class="sd" cx="${x(r.min).toFixed(1)}" cy="${y(D.spread[r.min]).toFixed(1)}" r="4"/>`);
        g.push(`<text class="sv" x="${(x(r.min) + (k === 3 ? 8 : 0)).toFixed(1)}" y="${(y(D.spread[r.min]) + (k === 3 ? 4 : 16)).toFixed(1)}" text-anchor="${k === 3 ? 'start' : 'middle'}">${f2(D.spread[r.min])}</text>`);
        if (r.peak != null) { g.push(`<line class="pk" x1="${xe(r.peak).toFixed(1)}" x2="${xe(r.peak).toFixed(1)}" y1="${y(3.1).toFixed(1)}" y2="${(y(0) + 2).toFixed(1)}"/><text class="pt" x="${xe(r.peak).toFixed(1)}" y="${(y(3.1) - 4).toFixed(1)}" text-anchor="${k === 2 ? 'end' : 'middle'}">波峰</text>`); }
      });
      if (st || step === 3) {
        const a = R[3].a, s = xe(a), e8 = xe(a + 8), e16 = xe(a + 16), yy = y(3.2);
        g.push(`<line class="rl" x1="${s.toFixed(1)}" x2="${e16.toFixed(1)}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}"/><line class="rt" x1="${s.toFixed(1)}" x2="${s.toFixed(1)}" y1="${(yy - 5).toFixed(1)}" y2="${(yy + 5).toFixed(1)}"/><line class="rt" x1="${e8.toFixed(1)}" x2="${e8.toFixed(1)}" y1="${(yy - 5).toFixed(1)}" y2="${(yy + 5).toFixed(1)}"/><line class="rt" x1="${e16.toFixed(1)}" x2="${e16.toFixed(1)}" y1="${(yy - 5).toFixed(1)}" y2="${(yy + 5).toFixed(1)}"/>`);
        g.push(`<text class="rtx" x="${(e16 + 4).toFixed(1)}" y="${(yy - 9).toFixed(1)}" text-anchor="end">前三次：8 到 16 个月</text>`);
      }
      for (let yr = 1990; yr <= 2020; yr += 10) g.push(`<text class="ax2" x="${xe(D.mi(yr, 1)).toFixed(1)}" y="${B + 16}" text-anchor="middle">${yr}</text>`);
      g.push(`<text class="ax2" x="${xe(D.mi(2026, 1)).toFixed(1)}" y="${B + 16}" text-anchor="middle">2026</text>`);
      g.push(`<line class="ax" x1="${L}" x2="${Rr}" y1="${B}" y2="${B}"/>`);
      svg.innerHTML = g.join('');
    }
    const sc = fig.querySelector('.f4sc');
    stepper(fig, {
      steps,
      render(i, st) {
        build($('fig4-w'), 640, false, i, st); build($('fig4-n'), 900, true, i, st);
        fig.querySelectorAll('tbody tr[data-r]').forEach(tr => { tr.classList.toggle('cur', !st && +tr.dataset.r === i); });
      }
    });
    if (sc) sc.scrollLeft = sc.scrollWidth;
    arrows(fig);
    tables(fig);
  })();
})();
