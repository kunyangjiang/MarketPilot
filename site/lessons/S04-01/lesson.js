/* S04-01 的图。数字在 data.js；不自动播放。
 * 图 1：分步图，十一笔钱逐笔折回今天；图 2：两个账户，各自分步；图 3：r 与 g 两排按钮，看终值占比 */
(function () {
  'use strict';
  const D = window.S0401Data, $$ = x => D.money(x);
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹', sup = n => String(n).split('').map(d => SUP[+d]).join('');
  const f2 = x => x.toFixed(2);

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
  /* 分步图里按左右键 = 上一步 / 下一步（焦点在按钮组或输入框上时不接管） */
  function arrows(root) {
    root.addEventListener('keydown', e => {
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.target.closest('.seg,input,textarea,summary')) return;
      const b = root.querySelector('[data-a=' + (e.key === 'ArrowLeft' ? 'prev' : 'next') + ']');
      if (b && !b.disabled) { e.preventDefault(); b.click(); }
    });
  }

  /* ---------- 图 1：一笔一笔折回今天 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const F = D.flows, n = F.length;
    const r2 = F.map(f => f2(f.pv));
    const steps = [{ label: '合同上的一串钱', what: `十笔 $${D.CPN} 票息，加上第 ${D.N} 年末的 $${D.F} 本金，合同上合计 $${D.contract}。`, why: '这些钱到手的时间不同，要各按自己的时间折回今天。', learn: '左边「今天」那一栏还是空的。' }];
    F.forEach((f, i) => {
      if (f.kind === 'prin') {
        steps.push({ label: '本金', what: `第 ${f.t} 年末的 $${f.amt} 本金折回今天是 $${r2[i]}，累计 ${$$(f.cum)}。`, why: `本金只是第 ${f.t} 年末的又一笔钱：$${f.amt} ÷ 1.05${sup(f.t)} ≈ $${r2[i]}。`, learn: `合计 ${$$(D.price)}，正是第 3 阶段第 2 课期限表里 10 年那一行的价格；合同上的 $${D.contract} 比它多出的部分，全是时间造成的。` });
        return;
      }
      const learn = i === 0 ? '只除一次 1.05，缩得最少。'
        : f.t === D.N ? `十笔票息合计 ${$$(f.cum)}；合同上是 $${D.CPN * D.N}。`
        : `每笔都是 $${f.amt}，这一笔比上一笔又少了 $${f2(+r2[i - 1] - +r2[i])}。`;
      steps.push({ label: `第 ${f.t} 年的票息`, what: `第 ${f.t} 年的 $${f.amt} 按 5% 折回今天是 $${r2[i]}，累计 ${$$(f.cum)}。`, why: `到手得越晚，除的次数越多：$${f.amt} ÷ 1.05${sup(f.t)} ≈ $${r2[i]}。`, learn });
    });

    function wide(k) {
      const W = 640, B = 262, T = 36, s = (B - T) / D.F, X0 = 120, cw = (628 - X0) / D.N;
      const g = [`<defs><pattern id="f1h" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" class="hl"/></pattern></defs>`];
      g.push(`<line class="dv" x1="100" x2="100" y1="${T - 10}" y2="${B + 6}"/><line class="ax" x1="12" x2="${W - 8}" y1="${B}" y2="${B}"/>`);
      g.push(`<text class="hd" x="${X0}" y="18">合同上合计 $${D.contract}</text>`);
      F.forEach((f, i) => {
        const x = f.kind === 'prin' ? X0 + (D.N - 1) * cw + 27 : X0 + (f.t - 1) * cw + (f.t === D.N ? 5 : cw / 2 - 9), w = f.kind === 'prin' ? 20 : 18;
        const h = f.amt * s, y = B - h, done = i < k;
        g.push(`<rect class="${done ? 'gh' : 'amt'}${done && i === k - 1 ? ' now' : ''}" x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w}" height="${h.toFixed(1)}"/>`);
        g.push(`<text class="${done ? 'pvl' : 'bv'}" x="${(x + w / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle">${done ? r2[i] : '$' + f.amt}</text>`);
      });
      for (let t = 1; t <= D.N; t++) g.push(`<text class="xl" x="${(X0 + (t - 1) * cw + cw / 2).toFixed(1)}" y="${B + 18}" text-anchor="middle">${t} 年</text>`);
      g.push(`<text class="xl" x="${(X0 + (D.N - 1) * cw + 37).toFixed(1)}" y="${B + 32}" text-anchor="middle">本金</text>`);
      // 今天：累加柱
      let y = B;
      for (let i = 0; i < k; i++) {
        const h = F[i].pv * s; y -= h;
        g.push(`<rect class="sg${i === k - 1 ? ' now' : ''}" x="24" y="${y.toFixed(2)}" width="56" height="${h.toFixed(2)}"/>`);
      }
      g.push(`<text class="cum" x="52" y="${(y - 8).toFixed(1)}" text-anchor="middle">${k ? $$(F[k - 1].cum) : '$0'}</text>`);
      g.push(`<text class="xl td" x="52" y="${B + 18}" text-anchor="middle">今天</text>`);
      return g.join('');
    }
    function narrow(k) {
      const L = 54, s = 1.5, T = 34, rh = 24;
      const g = [`<text class="hd" x="8" y="18">合同上合计 $${D.contract}</text>`];
      g.push(`<line class="ax" x1="${L}" x2="${L}" y1="${T - 6}" y2="${T + n * rh}"/>`);
      F.forEach((f, i) => {
        const y = T + i * rh + 4, w = f.amt * s, done = i < k;
        g.push(`<text class="xl" x="${L - 8}" y="${y + 12}" text-anchor="end">${f.kind === 'prin' ? '本金' : f.t + ' 年'}</text>`);
        g.push(`<rect class="${done ? 'gh' : 'amt'}${done && i === k - 1 ? ' now' : ''}" x="${L}" y="${y}" width="${w}" height="${rh - 8}"/>`);
        g.push(`<text class="bv" x="${L + w + 6}" y="${y + 12}">$${f.amt}${done ? '<tspan class="pvl"> → ' + r2[i] + '</tspan>' : ''}</text>`);
      });
      const yb = T + n * rh + 22;
      g.push(`<text class="xl td" x="${L - 8}" y="${yb + 14}" text-anchor="end">今天</text>`);
      let x = L;
      for (let i = 0; i < k; i++) {
        const w = F[i].pv * s;
        g.push(`<rect class="sg${i === k - 1 ? ' now' : ''}" x="${x.toFixed(2)}" y="${yb}" width="${w.toFixed(2)}" height="20"/>`);
        x += w;
      }
      g.push(`<text class="cum" x="${(x + 6).toFixed(1)}" y="${yb + 15}">${k ? $$(F[k - 1].cum) : '$0'}</text>`);
      return g.join('');
    }
    stepper(fig, {
      steps,
      render(i, st) { const k = st ? n : i; $('fig1-w').innerHTML = wide(k); $('fig1-n').innerHTML = narrow(k); }
    });
    arrows(fig);
    tables(fig);
  })();

  /* ---------- 图 2：永远取不完的账户 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const c0 = D.money, r0 = D.account(D.A0), r1 = D.account(D.A1);
    const S = [
      [{ label: '存进去', what: '在一个按 5% 计息的账户里存进 £50。', why: '要问的是：今天存多少，才能每年取出 £2.50，一直取下去？', learn: '这 £50 就是复制那只永续要花的钱。' }]
        .concat(r0.map(r => ({ label: `第 ${r.y} 年`, what: `${c0(r.start, '£')} 先长出 ${c0(r.int, '£')} 利息，变成 ${c0(r.up, '£')}；取走 ${c0(r.w, '£')}，年末又是 ${c0(r.end, '£')}。`, why: '£50 × 5% = £2.50：取走的正好是全部利息，本金一分不动。',
          learn: r.y === r0.length ? '再过多少年，余额都是 £50：按 5% 折现，这只每年 £2.50 的永续值 £50。' : '账户回到了原样，明年可以照样再取一次。' }))),
      [{ label: '存进去', what: '在一个按 8% 计息的账户里存进 $2,000。', why: '$100 ÷ (8% − 3%) = $2,000：公式说这串会长大的现金值这么多，看账户能不能复制它。', learn: '第 1 年要取 $100，以后每年多取 3%。' }]
        .concat(r1.map((r, j) => ({ label: `第 ${r.y} 年`, what: `年初 ${c0(r.start)}，加上 8% 利息变成 ${c0(r.up)}；取走 ${c0(r.w)}，年末剩 ${c0(r.end)}。`, why: `取走的是年初余额的 ${D.pct(r.rate, 0)}：8% 的利息里取走 5%，留下 3% 让账户长大。`,
          learn: [`年末余额 ${c0(r.end)}，比年初多了 3%。`, `余额和取款按同一个速度增长：${c0(r.start)} → ${c0(r.end)}，取款 $100 → ${c0(r.w)}。`, '账户永远取不完：$2,000 能复制出这串现金，它的现值就是 $2,000。'][j] })))
    ];
    const runs = [...fig.querySelectorAll('.f2-run')].map((el, k) => {
      const tb = el.querySelector('.f2-tb');
      const api = stepper(el, { steps: S[k], render(i, st) { reveal(tb, st ? S[k].length - 1 : i, st); } });
      arrows(el);
      return api;
    });
    seg($('fig2-seg'), k => {
      fig.querySelectorAll('.f2-run').forEach((el, j) => { el.hidden = j !== k && !isStatic(); });
      if (!isStatic()) runs[k].show(0);
    });
    onMode(st => { fig.querySelectorAll('.f2-run').forEach((el, j) => { el.hidden = !st && $('fig2-seg').querySelectorAll('button')[j].getAttribute('aria-pressed') !== 'true'; }); });
    if (isStatic()) fig.querySelectorAll('.f2-run').forEach(el => { el.hidden = false; });
    tables(fig);
  })();

  /* ---------- 图 3：终值占了多少 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    let ri = D.RS.indexOf(D.R0), gi = D.GS.indexOf(D.G0), byAmt = false;
    const live = document.createElement('p'); live.className = 'sr'; live.setAttribute('aria-live', 'polite'); fig.appendChild(live);

    function bars(W, narrow, s) {
      const L = narrow ? 8 : 30, R = W - (narrow ? 8 : 10), B = narrow ? 160 : 170, T = 26, cw = (R - L) / 11, bw = narrow ? 16 : 30;
      const vals = s.pvs.concat([s.ptv]), k = (B - T) / Math.max(...vals);
      const g = [`<line class="ax" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`];
      vals.forEach((v, i) => {
        const cx = L + i * cw + cw / 2, h = v * k, tv = i === 10;
        g.push(`<rect class="${tv ? 'tv' : 'yr'}" x="${(cx - bw / 2).toFixed(1)}" y="${(B - h).toFixed(1)}" width="${bw}" height="${Math.max(h, 0.5).toFixed(1)}"/>`);
        g.push(`<text class="xl" x="${cx.toFixed(1)}" y="${B + 18}" text-anchor="middle">${tv ? '终值' : i + 1}</text>`);
        if (!narrow || i === 0 || tv) {
          const anc = narrow ? (i === 0 ? 'start' : 'end') : 'middle', tx = narrow ? (i === 0 ? cx - bw / 2 : cx + bw / 2) : cx;
          g.push(`<text class="bv${tv ? ' tvl' : ''}" x="${tx.toFixed(1)}" y="${(B - h - 6).toFixed(1)}" text-anchor="${anc}">${narrow || tv ? $$(v) : f2(v)}</text>`);
        }
      });
      return g.join('');
    }
    function draw() {
      const r = D.RS[ri], g = D.GS[gi], s = D.twoStage(r, g), a = 1 - s.share;
      $('fig3-track').style.width = byAmt ? (s.total / D.NMAX * 100).toFixed(2) + '%' : '100%';
      const fill = (el, p) => { el.style.width = (p * 100).toFixed(2) + '%'; el.textContent = (byAmt ? p * s.total / D.NMAX : p) >= 0.13 ? D.pct(p) : ''; };
      fill($('fig3-s1'), a); fill($('fig3-s2'), s.share);
      $('fig3-a').textContent = `${$$(s.first)}（${D.pct(a)}）`;
      $('fig3-b').textContent = `${$$(s.ptv)}（${D.pct(s.share)}）`;
      $('fig3-tot').textContent = $$(s.total);
      $('fig3-st').innerHTML = `<b>终值占 ${D.pct(s.share)}</b>　` + (s.share > 0.5 ? '一半以上的价值来自第 10 年以后' : '前 10 年占得多一些，但第 10 年以后仍有 ' + D.pct(s.share));
      $('fig3-w').innerHTML = bars(640, false, s);
      $('fig3-n').innerHTML = bars(340, true, s);
      live.textContent = `折现率 ${D.rate(r)}，增长率 ${D.rate(g)}：前 10 年 ${$$(s.first)}，占 ${D.pct(a)}；终值的现值 ${$$(s.ptv)}，占 ${D.pct(s.share)}；合计 ${$$(s.total)}`;
    }
    seg($('fig3-r'), k => { ri = k; draw(); });
    seg($('fig3-g'), k => { gi = k; draw(); });
    seg($('fig3-sc'), k => { byAmt = k === 1; draw(); });
    draw();
    tables(fig);
  })();
})();
