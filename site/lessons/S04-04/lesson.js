/* S04-04 的图。数字在 data.js；不自动播放。
 * 图 1、图 3 是静态图（在页面里直接写好）；图 2 是分步阶梯图，最后一步之后可以拖两个滑块 */
(function () {
  'use strict';
  const { W, usd, sgn } = window.S0404Data;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 2：从净利润走到经营现金流 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const arR = $('fig2-ar'), invR = $('fig2-inv'), sl = $('fig2-sl');
    const LO = -205000, HI = 130000;   // 两个滑块拉到两端时的最低、最高累计，刻度固定，拖动时柱子不重新缩放
    let cur = 0, stat = false;

    /* 第 n 步之前的柱全部画出；只有最后一步用滑块的值，前几步用课文里的数，和说明文字一致 */
    function bars(step, ar, inv) {
      const ocf = W.ocf(ar, inv), cash = W.cash(ar, inv);
      return [
        { s: 1, t: ['净利润'], a: 0, b: W.NI, k: 'tot', v: usd(W.NI) },
        { s: 2, t: ['加回', '折旧'], a: W.NI, b: W.NI + W.DEP, k: 'up', v: sgn(W.DEP) },
        { s: 3, t: ['应收账款', '增加'], a: W.NI + W.DEP, b: W.NI + W.DEP - ar, k: 'dn', v: sgn(-ar) },
        { s: 4, t: ['存货', '增加'], a: W.NI + W.DEP - ar, b: ocf, k: 'dn', v: sgn(-inv) },
        { s: 4, t: ['经营', '现金流'], a: 0, b: ocf, k: 'tot', v: usd(ocf), sum: 1 },
        { s: 5, t: ['资本开支', '（买车）'], a: ocf, b: ocf - W.VAN, k: 'dn', v: sgn(-W.VAN) },
        { s: 5, t: ['老板', '投入'], a: ocf - W.VAN, b: cash, k: 'up', v: sgn(W.OWNER) },
        { s: 5, t: ['年末', '现金'], a: 0, b: cash, k: cash < 0 ? 'tot neg' : 'tot', v: usd(cash), sum: 1 }
      ];
    }
    function wide(B, step) {
      const L = 34, R = 636, T = 26, Bt = 318, cw = (R - L) / 8, bw = 48;
      const y = v => T + (HI - v) / (HI - LO) * (Bt - T);
      const g = [`<line class="zero" x1="${L}" x2="${R}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/><text class="zl" x="${L}" y="${(y(0) - 5).toFixed(1)}">$0</text>`];
      B.forEach((d, i) => {
        const x = L + i * cw + (cw - bw) / 2, cx = (x + bw / 2).toFixed(1);
        const on = stat || d.s <= step, now = !stat && d.s === step;
        d.t.forEach((t, j) => g.push(`<text class="cat${on ? '' : ' off'}${d.sum ? ' b' : ''}" x="${cx}" y="${Bt + 32 + j * 15}" text-anchor="middle">${t}</text>`));
        if (!on) return;
        const top = y(Math.max(d.a, d.b)), bot = y(Math.min(d.a, d.b)), h = Math.max(1.5, bot - top);
        if (now) g.push(`<rect class="hl" x="${(x - 6).toFixed(1)}" y="${(top - 22).toFixed(1)}" width="${bw + 12}" height="${(h + 44).toFixed(1)}" rx="6"/>`);
        g.push(`<rect class="bar ${d.k}" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw}" height="${h.toFixed(1)}" rx="2"/>`);
        const up = d.b >= d.a;   // 加项和正的合计，数字写在柱顶；减项和负的合计写在柱底
        g.push(`<text class="bv" x="${cx}" y="${(up ? top - 6 : bot + 15).toFixed(1)}" text-anchor="middle">${d.v}</text>`);
        const nx = B[i + 1];
        if (nx && (stat || nx.s <= step)) g.push(`<line class="cn" x1="${(x + bw).toFixed(1)}" x2="${(x + cw).toFixed(1)}" y1="${y(d.b).toFixed(1)}" y2="${y(d.b).toFixed(1)}"/>`);
      });
      $('fig2-w').innerHTML = g.join('');
    }
    function narrow(B, step) {
      const L = 6, R = 334, T = 22, rh = 44;
      const x = v => L + (v - LO) / (HI - LO) * (R - L);
      const g = [`<line class="zero" x1="${x(0).toFixed(1)}" x2="${x(0).toFixed(1)}" y1="${T - 12}" y2="${T + rh * 8}"/><text class="zl" x="${(x(0) + 4).toFixed(1)}" y="${T - 6}">$0</text>`];
      B.forEach((d, i) => {
        const yy = T + i * rh, on = stat || d.s <= step, now = !stat && d.s === step;
        if (now) g.push(`<rect class="hl" x="2" y="${yy - 2}" width="336" height="${rh - 2}" rx="6"/>`);
        g.push(`<text class="cat${on ? '' : ' off'}${d.sum ? ' b' : ''}" x="${L + 4}" y="${yy + 14}">${d.t.join('')}</text>`);
        if (!on) return;
        g.push(`<text class="bv" x="${R - 4}" y="${yy + 14}" text-anchor="end">${d.v}</text>`);
        const a = x(Math.min(d.a, d.b)), b = x(Math.max(d.a, d.b));
        g.push(`<rect class="bar ${d.k}" x="${a.toFixed(1)}" y="${yy + 21}" width="${Math.max(1.5, b - a).toFixed(1)}" height="15" rx="2"/>`);
      });
      $('fig2-n').innerHTML = g.join('');
    }
    function outs() {
      const ar = +arR.value, inv = +invR.value, ocf = W.ocf(ar, inv), cash = W.cash(ar, inv);
      $('fig2-arv').textContent = usd(ar);
      $('fig2-invv').textContent = usd(inv);
      arR.setAttribute('aria-valuetext', usd(ar)); invR.setAttribute('aria-valuetext', usd(inv));
      $('fig2-ni').textContent = usd(W.NI);
      $('fig2-ocf').textContent = usd(ocf);
      $('fig2-cash').textContent = usd(cash);
      const st = $('fig2-st');
      st.dataset.state = cash < 0 ? 'neg' : 'ok';
      st.innerHTML = cash < 0
        ? `<b>现金不够：这一年要么借钱，要么付不出账</b>　经营现金流 ${usd(ocf)}，年末现金 ${usd(cash)}，净利润仍是 ${usd(W.NI)}`
        : `<b>净利润仍是 ${usd(W.NI)}</b>　经营现金流 ${usd(ocf)}，年末现金 ${usd(cash)}`;
      fig.dataset.cash = String(cash);
    }
    function draw() {
      const last = stat || cur === 5;
      const ar = last ? +arR.value : W.AR, inv = last ? +invR.value : W.INV;
      const B = bars(stat ? 5 : cur, ar, inv);
      wide(B, stat ? 5 : cur); narrow(B, stat ? 5 : cur);
      sl.hidden = !last;
      if (last) outs();
    }
    const STEPS = [
      { label: '净利润', what: `起点是利润表的最后一行：${usd(W.NI)}。`, why: '收入在交货时记，成本在发生时记，不管钱是哪天进出的。', learn: '起点是利润，不是现金。' },
      { label: '加回折旧', what: `加回折旧 ${usd(W.DEP)}，累计 ${usd(W.NI + W.DEP)}。`, why: '利润表扣了这笔，但这一年并没有为它付现金。', learn: '加回折旧只是撤销一笔没付现金的扣减，它不是现金的来源。' },
      { label: '减去应收账款增加', what: `减去应收账款增加 ${usd(W.AR)}，累计 ${usd(W.NI + W.DEP - W.AR)}。`, why: '这部分收入记进了利润，钱还在商店手里。', learn: '经营性资产变多了，就是现金被压在了里面。' },
      { label: '减去存货增加', what: `减去存货增加 ${usd(W.INV)}，累计 ${usd(W.ocf(W.AR, W.INV))}，这就是经营现金流。`, why: '这部分货付了现金，成本还没进利润表。', learn: `和直接数出来的一样：收回 ${usd(W.COLLECT)}，付出 ${usd(W.PURCH)} 和 ${usd(W.OPEX)}。` },
      { label: '经营以外', what: `再接上资本开支 −${usd(W.VAN)} 和老板投入 +${usd(W.OWNER)}，年末现金 ${usd(W.CASH)}。`, why: '买车的钱是资本开支，记在投资活动里，不在经营现金流里；老板投入是融资活动。', learn: '拖动下面两个滑块：利润始终不变，变的是现金。' }
    ];
    const S = stepper(fig, {
      steps: STEPS,
      render(i, st) { cur = i + 1; stat = st; draw(); },
      reset() { arR.value = W.AR; invR.value = W.INV; }
    });
    arR.addEventListener('input', draw);
    invR.addEventListener('input', draw);
    tables(fig);
    window.S0404Fig2 = S;
  })();

  if ($('fig1')) tables($('fig1'));
  if ($('fig3')) tables($('fig3'));
})();
