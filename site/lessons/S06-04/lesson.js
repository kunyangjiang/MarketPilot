/* S06-04 的图。数字在 data.js；不自动播放。
 * 图 1、图 3：分步图（各 3 步）；图 2：教学模型，按钮切换相关系数、人数和套利者 */
(function () {
  'use strict';
  const D = window.S0604Data, f3 = D.f3;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：PGR 与 PLR ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const [y, jn, dec] = D.groups;
    const steps = [
      { label: '全年', what: `全年合计：PGR ${f3(y.pgr)}，PLR ${f3(y.plr)}。`, why: '在有机会卖的时候，赚钱的股票被卖掉的比例更高。', learn: `赚钱的股票被卖掉的比例是亏钱股票的约 ${D.ratioYear} 倍。` },
      { label: '1 至 11 月', what: `去掉 12 月：PGR ${f3(jn.pgr)}，PLR ${f3(jn.plr)}。`, why: '一年里大部分月份，差距比全年合计还大。', learn: '平时，投资者更愿意卖掉赚钱的股票。' },
      { label: '12 月', what: `12 月：PGR ${f3(dec.pgr)}，PLR ${f3(dec.plr)}，亏钱的反而卖得多。`, why: '在应税账户里，卖出亏钱的股票，亏损可以抵掉别的盈利；年底是这一年落实亏损的最后期限。', learn: '至少有一部分投资者在意税，只是要等到年底才肯动手。' }
    ];
    stepper(fig, { steps, render(i, st) { reveal(fig.querySelector('.pf-stage'), i + 1, st); } });
    tables(fig);
  })();

  /* ---------- 图 2：错误抵消还是叠加 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    let rho = 0, ni = 1;
    const arb = $('fig2-arb');
    /* 示意用的点：固定种子的正态数，调成均值 0、标准差 1；共同冲击取 1 个标准差，所以点群中心正好落在 20% × √相关系数 */
    function seeded(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    function draws(n, seed) {
      const r = seeded(seed), e = [];
      for (let i = 0; i < n; i++) { let u = 0; while (u === 0) u = r(); e.push(Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r())); }
      const m = e.reduce((a, b) => a + b, 0) / n, sd = Math.sqrt(e.reduce((a, b) => a + (b - m) * (b - m), 0) / n);
      return e.map(v => (v - m) / sd);
    }
    const E = { w: draws(60, 20261120), n: draws(30, 20261121) };
    const AX = 60;   // 横轴 ±60%

    function plot(svg, W, e, narrow) {
      const L = narrow ? 14 : 30, R = W - L, Y0 = 34, x = v => L + (Math.max(-AX, Math.min(AX, v)) + AX) / (2 * AX) * (R - L), f = v => x(v).toFixed(1);
      const r = D.RHOS[rho], dv = arb.checked ? 0 : D.dev(D.NS[ni].n, r);
      const g = [];
      g.push(`<line class="ax" x1="${L}" x2="${R}" y1="${Y0 + 66}" y2="${Y0 + 66}"/>`);
      for (const t of narrow ? [-40, 0, 40] : [-60, -40, -20, 0, 20, 40, 60]) g.push(`<text class="tk" x="${f(t)}" y="${Y0 + 84}" text-anchor="middle">${t > 0 ? '+' : ''}${t}%</text>`);
      g.push(`<line class="tv" x1="${f(0)}" x2="${f(0)}" y1="${Y0 - 14}" y2="${Y0 + 70}"/><text class="tvl" x="${f(0)}" y="${Y0 - 20}" text-anchor="middle">真实价值</text>`);
      e.forEach((z, i) => {
        const v = D.SIG * (Math.sqrt(r) * 1 + Math.sqrt(1 - r) * z);
        g.push(`<circle class="dot" cx="${f(v)}" cy="${Y0 + 8 + (i % 4) * 14}" r="${narrow ? 4.5 : 5}"/>`);
      });
      g.push(`<path class="pm" d="M${f(dv)},${Y0 + 66} l-7,12 h14 z"/><text class="pml" x="${f(dv)}" y="${Y0 + 104}" text-anchor="${dv > 40 ? 'end' : 'middle'}">价格</text>`);
      svg.innerHTML = g.join('');
    }
    function draw() {
      const r = D.RHOS[rho], N = D.NS[ni], v = D.dev(N.n, r), shown = arb.checked ? '接近 0' : D.pct(v);
      fig.querySelectorAll('#fig2-rho button').forEach((b, i) => { const on = i === rho; b.setAttribute('aria-checked', String(on)); b.setAttribute('aria-pressed', String(on)); b.tabIndex = on ? 0 : -1; });
      fig.querySelectorAll('#fig2-n button').forEach((b, i) => { const on = i === ni; b.setAttribute('aria-checked', String(on)); b.setAttribute('aria-pressed', String(on)); b.tabIndex = on ? 0 : -1; });
      plot($('fig2-w'), 640, E.w, false);
      plot($('fig2-nw'), 340, E.n, true);
      $('fig2-fill').style.width = (arb.checked ? 0.6 : Math.max(0.6, v / 15 * 100)) + '%';
      $('fig2-v').textContent = shown;
      $('fig2-an').hidden = !arb.checked;
      const say = /^[约趋]/.test(shown) ? shown : ' ' + shown;
      let t;
      if (arb.checked) t = `<b>相关系数 ${r}，${N.label}，加入不受限制的套利者：价格偏离接近 0</b>　投资者照样犯错，只是错误被套利者纠正了`;
      else if (r === 0) t = `<b>相关系数 ${r}，${N.label}，价格偏离${say}</b>　各错各的，人越多抵消得越干净`;
      else t = `<b>相关系数 ${r}，${N.label}，价格偏离${say}</b>　人再多，也降不到${(fl => /^约/.test(fl) ? fl : ' ' + fl)(D.pct(D.dev(Infinity, r)))} 以下：大家一起错的那部分抵消不掉`;
      $('fig2-st').innerHTML = t;
    }
    function seg(id, set) {
      const g = $(id), bs = [...g.querySelectorAll('button')];
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; set(+b.dataset.v); draw(); });
      g.addEventListener('keydown', e => {
        const k = e.key, i = bs.indexOf(document.activeElement); if (i < 0) return;
        let j = null;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % bs.length;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + bs.length) % bs.length;
        else if (k === 'Home') j = 0; else if (k === 'End') j = bs.length - 1;
        if (j === null) return;
        e.preventDefault(); set(j); draw(); bs[j].focus();
      });
    }
    seg('fig2-rho', v => { rho = v; });
    seg('fig2-n', v => { ni = v; });
    arb.addEventListener('change', draw);
    draw();
    tables(fig);
  })();

  /* ---------- 图 3：发表前后 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const steps = [
      { label: D.bars[0].label, what: `97 个变量的组合，在原论文的样本期内平均每月赚约 ${D.IN}%，记作 100%。`, why: '这是研究者发现这些规律时用的那段数据。', learn: '后面两段都和它比。' },
      { label: D.bars[1].label, what: `离开样本期、论文还没发表：回报降到约 ${D.bars[1].v}%，低约 ${D.dropOut}%。`, why: '如果只是巧合，一离开研究用的数据就该消失；有人在工作稿阶段就开始交易，所以这一段是统计偏差的上限。', learn: `−${D.dropOut}%：统计偏差最多能解释这么多。` },
      { label: D.bars[2].label, what: `论文发表之后：回报只剩约 ${D.bars[2].v}%，比样本期内低约 ${D.dropPub}%。`, why: `比发表之前又多降约 ${D.pubOnly}%，作者把它看作发表本身带来的下降的下限。`, learn: `再 −${D.pubOnly}% 与发表有关；没有降到 0。` }
    ];
    stepper(fig, { steps, render(i, st) { reveal(fig.querySelector('.pf-stage'), i + 1, st); } });
    tables(fig);
  })();

  window.S0604 = { D };
})();
