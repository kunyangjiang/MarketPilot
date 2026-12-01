/* S11-02 的图。模型在 data.js；不自动播放，只在读者操作后改变。小题与分步控件在 steps.js。
 * 图 1：回测实验室。选股票、规则、方向与两个开关，当场按 data.js 的模型算出前五年（揭开后加上后五年）的成绩；
 *       三个按钮依次可用：在这只股票上试遍 64 条、在 20 只股票上试遍（控件跳到最好的一个）、揭开后五年；「退一步」「重来」
 * 图 2：试得越多，最好的越好看，四步
 * 图 3：一千只基金，十年之后，四步 */
(function () {
  'use strict';
  const D = window.S1102Data;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const f1 = x => (Math.round(x * 10) / 10).toString();
  const NSV = 'http://www.w3.org/2000/svg';

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  /* 「好看」的刻度 */
  function nice(lo, hi, n) {
    const raw = (hi - lo) / n, p = Math.pow(10, Math.floor(Math.log10(raw)));
    const step = [1, 2, 2.5, 5, 10].map(m => m * p).find(s => s >= raw);
    const a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, t = [];
    for (let v = a; v <= b + step / 2; v += step) t.push(Math.round(v / step) * step);
    return { lo: a, hi: b, step, ticks: t };
  }
  const tk = (v, step) => D.neg(v.toFixed(step < 0.1 ? 2 : step < 1 ? 1 : 0));

  /* ---------- 图 1：回测实验室 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const selJ = $('fig1-j'), selK = $('fig1-k'), selP = $('fig1-p');
    const segD = $('fig1-d'), segC = $('fig1-c'), segG = $('fig1-g');
    const px = $('fig1-px'), cv = $('fig1-cv'), stage = fig.querySelector('.f1');
    const runBtns = [...fig.querySelectorAll('[data-ph]')], back = fig.querySelector('[data-a=back]'), again = fig.querySelector('[data-a=again]');
    const DEF = { j: 1, k: 'ma', p: '50', d: 1, c: 0, lag: 1 };
    let S = Object.assign({}, DEF), ph = 0, narrow = false;

    const kindOf = k => D.KINDS.find(K => K.k === k);
    function fillParams(keep) {
      const K = kindOf(S.k);
      selP.innerHTML = K.ps.map(p => `<option value="${p.v}">${p.t}</option>`).join('');
      S.p = K.ps.some(p => p.v === keep) ? keep : K.ps[Math.min(K.ps.length - 1, Math.floor(K.ps.length / 2))].v;
      selP.value = S.p;
    }
    function setSeg(seg, v) { seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); }
    function syncCtl() { selJ.value = String(S.j); selK.value = S.k; fillParams(S.p); setSeg(segD, S.d); setSeg(segC, S.c); setSeg(segG, S.lag); }
    const ruleI = () => D.ruleIndex(S.k, S.p, S.d);

    /* 价格小图：前五年实线，后五年揭开前盖住；下面一条是这条规则持有的日子 */
    function drawPrice(m, pos) {
      const W = narrow ? 340 : 680, H = narrow ? 192 : 196;
      const X0 = narrow ? 36 : 44, X1 = W - 8, Y0 = 24, Y1 = H - 56, SY = Y1 + 14, SH = 9;
      const open = ph >= 3, V = open ? D.DAYS : D.IS_B;
      let lo = Infinity, hi = -Infinity; for (let t = 0; t <= V; t++) { lo = Math.min(lo, m.P[t]); hi = Math.max(hi, m.P[t]); }
      const sc = nice(lo, hi, 3);
      const x = t => X0 + t / D.DAYS * (X1 - X0), y = v => Y1 - (v - sc.lo) / (sc.hi - sc.lo) * (Y1 - Y0);
      const g = [];
      g.push(`<defs><pattern id="f1hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="hb"/><line x1="0" y1="0" x2="0" y2="6" class="hl"/></pattern></defs>`);
      g.push(`<rect class="wu" x="${f1(x(0))}" y="${Y0}" width="${f1(x(250) - x(0))}" height="${Y1 - Y0}"/>`);
      sc.ticks.forEach(v => g.push(`<line class="gl" x1="${X0}" x2="${X1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="tk" x="${X0 - 5}" y="${f1(y(v) + 4)}" text-anchor="end">${tk(v, sc.step)}</text>`));
      const stp = narrow ? 2 : 1; let d = `M${f1(x(0))} ${f1(y(m.P[0]))}`;
      for (let t = stp; t <= V; t += stp) d += `L${f1(x(t))} ${f1(y(m.P[t]))}`;
      if (V % stp) d += `L${f1(x(V))} ${f1(y(m.P[V]))}`;
      g.push(`<path class="pl" d="${d}"/>`);
      for (const t of [250, 1500]) g.push(`<line class="dv" x1="${f1(x(t))}" x2="${f1(x(t))}" y1="${Y0 - 6}" y2="${SY + SH}"/>`);
      if (!open) g.push(`<rect class="mask" x="${f1(x(1500))}" y="${Y0 - 6}" width="${f1(X1 - x(1500))}" height="${SY + SH - Y0 + 6}" fill="url(#f1hatch)"/><text class="mt" x="${f1((x(1500) + X1) / 2)}" y="${f1((Y0 + Y1) / 2 + 5)}" text-anchor="middle">还没发生</text>`);
      g.push(`<text class="rg" x="${f1((x(0) + x(250)) / 2)}" y="${Y0 - 10}" text-anchor="middle">预热</text><text class="rg b" x="${f1((x(250) + x(1500)) / 2)}" y="${Y0 - 10}" text-anchor="middle">前五年</text><text class="rg b" x="${f1((x(1500) + X1) / 2)}" y="${Y0 - 10}" text-anchor="middle">后五年</text>`);
      // 持有的日子
      g.push(`<rect class="sb" x="${f1(x(D.IS_A - 1))}" y="${SY}" width="${f1(x(V) - x(D.IS_A - 1))}" height="${SH}"/>`);
      let a = -1;
      for (let t = D.IS_A; t <= V + 1; t++) {
        const on = t <= V && pos[t] === 1;
        if (on && a < 0) a = t;
        if (!on && a >= 0) { g.push(`<rect class="hd" x="${f1(x(a - 1))}" y="${SY}" width="${f1(Math.max(0.6, x(t - 1) - x(a - 1)))}" height="${SH}"/>`); a = -1; }
      }
      g.push(`<text class="tk" x="${X0 - 5}" y="${SY + 8}" text-anchor="end">持有</text>`);
      g.push(`<text class="tk" x="${f1(x(1500))}" y="${H - 14}" text-anchor="middle">第 5 年末</text><text class="tk" x="${X1}" y="${H - 14}" text-anchor="end">第 10 年末</text><text class="tk" x="${X0}" y="${H - 14}" text-anchor="start">第 0 天</text>`);
      px.setAttribute('viewBox', `0 0 ${W} ${H}`); px.innerHTML = g.join('');
    }

    /* 读数 */
    const cells = (x, hold) => `<td class="n">${D.pc(x.ann)}</td><td class="n">${D.sh(x.sh)}</td><td class="n">${D.pc(x.mdd)}</td><td class="n">${hold ? '—' : x.perYear.toFixed(1)}</td>`;
    const rows = (x, h) => `<tr class="me"><th scope="row"><span class="lg">这条</span>规则</th>${cells(x)}</tr><tr class="ho"><th scope="row"><span class="lg">一直</span>持有</th>${cells(h, true)}</tr>`;
    function readout(x, h) {
      $('fig1-is').innerHTML = `<tr class="sec"><th colspan="5" scope="colgroup">前五年（样本内）</th></tr>${rows(x.IS, h.IS)}`;
      $('fig1-oos').innerHTML = `<tr class="sec"><th colspan="5" scope="colgroup">后五年（样本外）</th></tr>${rows(x.OOS, h.OOS)}`;
      $('fig1-oos').hidden = ph < 3;
    }

    /* 三张小图：64 条的条形图、1,280 个的分布、前后五年的散点 */
    function frame(W, H) { cv.setAttribute('viewBox', `0 0 ${W} ${H}`); }
    function drawBars(list, cur) {
      const W = narrow ? 340 : 680, H = 200, X0 = narrow ? 34 : 44, X1 = W - 8, Y0 = 22, Y1 = H - 26;
      const s = [...list].sort((a, b) => b.IS.sh - a.IS.sh);
      const sc = nice(Math.min(-0.5, s[s.length - 1].IS.sh), Math.max(0.5, s[0].IS.sh), 4);
      const y = v => Y1 - (v - sc.lo) / (sc.hi - sc.lo) * (Y1 - Y0), bw = (X1 - X0) / s.length;
      const g = [];
      sc.ticks.forEach(v => g.push(`<line class="${v === 0 ? 'zero' : 'gl'}" x1="${X0}" x2="${X1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="tk" x="${X0 - 5}" y="${f1(y(v) + 4)}" text-anchor="end">${tk(v, sc.step)}</text>`));
      s.forEach((r, k) => {
        const v = r.IS.sh, top = Math.min(y(v), y(0)), h = Math.max(0.8, Math.abs(y(v) - y(0)));
        g.push(`<rect class="br${k === 0 ? ' best' : ''}${r.i === cur ? ' cur' : ''}" x="${f1(X0 + k * bw + 0.6)}" y="${f1(top)}" width="${f1(Math.max(1, bw - 1.2))}" height="${f1(h)}"/>`);
      });
      const bx = X0 + bw / 2;
      g.push(`<text class="bl" x="${f1(bx + 6)}" y="${f1(y(s[0].IS.sh) + 4)}">最好 ${D.sh(s[0].IS.sh)}</text>`);
      g.push(`<text class="tk" x="${X0}" y="${H - 8}">第 1 名</text><text class="tk" x="${X1}" y="${H - 8}" text-anchor="end">第 64 名</text>`);
      frame(W, H); cv.innerHTML = g.join('');
      return { best: s[0], rank: s.findIndex(r => r.i === cur) + 1 };
    }
    function drawHist(U, best, curK) {
      const W = narrow ? 340 : 680, H = 210, X0 = narrow ? 34 : 44, X1 = W - 10, Y0 = 26, Y1 = H - 30;
      let mn = Infinity, mx = -Infinity; U.forEach(r => { mn = Math.min(mn, r.IS.sh); mx = Math.max(mx, r.IS.sh); });
      const bwv = mx - mn > 4 ? 0.25 : 0.1;
      const lo = Math.floor(mn / bwv) * bwv, nb = Math.floor((mx - lo) / bwv) + 1, hi = lo + nb * bwv;
      const cnt = new Array(nb).fill(0); U.forEach(r => cnt[Math.min(nb - 1, Math.floor((r.IS.sh - lo) / bwv))]++);
      const cy = nice(0, Math.max(...cnt), 3);
      const x = v => X0 + (v - lo) / (hi - lo) * (X1 - X0), y = c => Y1 - c / cy.hi * (Y1 - Y0);
      const g = [];
      cy.ticks.forEach(c => g.push(`<line class="${c === 0 ? 'zero' : 'gl'}" x1="${X0}" x2="${X1}" y1="${f1(y(c))}" y2="${f1(y(c))}"/><text class="tk" x="${X0 - 5}" y="${f1(y(c) + 4)}" text-anchor="end">${c}</text>`));
      const bk = Math.min(nb - 1, Math.floor((best.IS.sh - lo) / bwv));
      cnt.forEach((c, k) => { if (c) g.push(`<rect class="br${k === bk ? ' best' : ''}" x="${f1(x(lo + k * bwv) + 0.5)}" y="${f1(y(c))}" width="${f1(Math.max(1, x(lo + bwv) - x(lo) - 1))}" height="${f1(y(0) - y(c))}"/>`); });
      const xt = nice(lo, hi, narrow ? 4 : 8);
      xt.ticks.filter(v => v >= lo - 1e-9 && v <= hi + 1e-9).forEach(v => g.push(`<text class="tk" x="${f1(x(v))}" y="${Y1 + 16}" text-anchor="middle">${tk(v, xt.step)}</text>`));
      const over = U.filter(r => r.IS.sh > 1).length;
      if (1 > lo && 1 < hi) g.push(`<line class="ref" x1="${f1(x(1))}" x2="${f1(x(1))}" y1="${Y0 - 14}" y2="${Y1}"/><text class="rl" x="${f1(x(1) > X1 - 90 ? x(1) - 5 : x(1) + 5)}" y="${Y0 - 4}" text-anchor="${x(1) > X1 - 90 ? 'end' : 'start'}">超过 1：${over} 个</text>`);
      const bx = x(best.IS.sh);
      g.push(`<path class="bm" d="M${f1(bx)} ${f1(y(cnt[bk]) - 4)}l-5 -8h10z"/><text class="bl" x="${f1(bx)}" y="${f1(y(cnt[bk]) - 16)}" text-anchor="${bx > X1 - 60 ? 'end' : 'middle'}">最好 ${D.sh(best.IS.sh)}</text>`);
      if (curK) g.push(`<path class="cm" d="M${f1(x(curK.IS.sh))} ${Y1 + 1}l-4 7h8z"/>`);
      frame(W, H); cv.innerHTML = g.join('');
    }
    function drawScatter(U, best, curK) {
      const W = narrow ? 340 : 680, H = narrow ? 300 : 300, X0 = narrow ? 34 : 48, X1 = W - 10, Y0 = 24, Y1 = H - 34;
      let a = Infinity, b = -Infinity, c = Infinity, d = -Infinity;
      U.forEach(r => { a = Math.min(a, r.IS.sh); b = Math.max(b, r.IS.sh); c = Math.min(c, r.OOS.sh); d = Math.max(d, r.OOS.sh); });
      const sx = nice(a, b, narrow ? 4 : 6), sy = nice(c, d, 4);
      const x = v => X0 + (v - sx.lo) / (sx.hi - sx.lo) * (X1 - X0), y = v => Y1 - (v - sy.lo) / (sy.hi - sy.lo) * (Y1 - Y0);
      const g = [];
      sy.ticks.forEach((v, k) => g.push(`<line class="${v === 0 ? 'zero' : 'gl'}" x1="${X0}" x2="${X1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/>${k ? `<text class="tk" x="${X0 - 5}" y="${f1(y(v) + 4)}" text-anchor="end">${tk(v, sy.step)}</text>` : ''}`));
      sx.ticks.forEach(v => g.push(`<line class="${v === 0 ? 'zero' : 'gl'}" x1="${f1(x(v))}" x2="${f1(x(v))}" y1="${Y0}" y2="${Y1}"/><text class="tk" x="${f1(x(v))}" y="${Y1 + 15}" text-anchor="middle">${tk(v, sx.step)}</text>`));
      const l = Math.max(sx.lo, sy.lo), h = Math.min(sx.hi, sy.hi);
      if (h > l) g.push(`<line class="dg" x1="${f1(x(l))}" y1="${f1(y(l))}" x2="${f1(x(h))}" y2="${f1(y(h))}"/><text class="dl" x="${f1(x(h) - 4)}" y="${f1(y(h) + 14)}" text-anchor="end">前后一样</text>`);
      U.forEach(r => g.push(`<circle class="sd" cx="${f1(x(r.IS.sh))}" cy="${f1(y(r.OOS.sh))}" r="${narrow ? 1.8 : 2.2}"/>`));
      if (curK && curK !== best) g.push(`<circle class="sc" cx="${f1(x(curK.IS.sh))}" cy="${f1(y(curK.OOS.sh))}" r="6"/>`);
      g.push(`<circle class="sbst" cx="${f1(x(best.IS.sh))}" cy="${f1(y(best.OOS.sh))}" r="6"/>`);
      const bx = x(best.IS.sh), by = y(best.OOS.sh);
      g.push(`<text class="bl" x="${f1(bx > X1 - 90 ? bx - 10 : bx + 10)}" y="${f1(by + 4)}" text-anchor="${bx > X1 - 90 ? 'end' : 'start'}">最好的那个</text>`);
      g.push(`<text class="at" x="${X0 + 2}" y="${Y0 - 9}">后五年 ↑</text><text class="at" x="${X1}" y="${H - 2}" text-anchor="end">前五年 →</text>`);
      frame(W, H); cv.innerHTML = g.join('');
    }

    function chart(x) {
      const box = $('fig1-ch'); box.hidden = ph === 0;
      if (!ph) return '';
      const i = ruleI();
      if (ph === 1) {
        const r = drawBars(D.stock(S.j, S.lag, S.c), i);
        $('fig1-ct').textContent = `${S.j} 号股票上的 64 条规则，前五年夏普比率从高到低`;
        $('fig1-cs').innerHTML = `最好的一条：<b>${D.ruleFull(D.RULES[r.best.i])}</b>，夏普比率 <b>${D.sh(r.best.IS.sh)}</b>。你选的这条排第 ${r.rank} 名（深色）`;
        return `；在这只股票上试遍 64 条，最好的是${D.ruleFull(D.RULES[r.best.i])}，夏普比率 ${D.sh(r.best.IS.sh)}`;
      }
      const U = D.universe(S.lag, S.c), sm = D.summary(U), b = sm.best, cur = U[(S.j - 1) * 64 + i];
      if (ph === 2) {
        drawHist(U, b, cur);
        $('fig1-ct').textContent = `${D.NS} 只股票 × 64 条规则 = ${D.num(U.length)} 个组合，前五年夏普比率的分布`;
        $('fig1-cs').innerHTML = `最好的一个：<b>${b.j} 号股票，${D.ruleFull(D.RULES[b.i])}</b>，夏普比率 <b>${D.sh(b.IS.sh)}</b>；夏普比率超过 1 的有 ${sm.over1} 个。${D.num(U.length)} 个夏普比率散开的幅度（均方根）约 ${sm.rms.toFixed(2)}。底下的小三角是你现在选的组合`;
        return `；${D.num(U.length)} 个组合里最好的是 ${b.j} 号股票，${D.ruleFull(D.RULES[b.i])}，夏普比率 ${D.sh(b.IS.sh)}，超过 1 的有 ${sm.over1} 个`;
      }
      drawScatter(U, b, cur);
      $('fig1-ct').textContent = `${D.num(U.length)} 个组合：横看前五年，竖看后五年的夏普比率`;
      $('fig1-cs').innerHTML = `前五年的夏普比率平均 <b>${D.sh(sm.mI)}</b>，后五年 <b>${D.sh(sm.mO)}</b>；两段的相关系数 <b>${D.sh(sm.corr)}</b>。荧光圈是前五年最好的那个，深色圈是你现在选的组合`;
      return `；揭开后五年，${D.num(U.length)} 个组合前后两段夏普比率的相关系数 ${D.sh(sm.corr)}`;
    }

    function render(announce) {
      const i = ruleI(), R = D.RULES[i], x = D.combo(S.j, i, S.lag, S.c), h = D.hold(S.j);
      $('fig1-rule').textContent = D.ruleSay(R);
      $('fig1-warn').hidden = S.lag !== 0;
      stage.classList.toggle('bad', S.lag === 0);
      drawPrice(D.market(S.j), x.pos);
      readout(x, h);
      const extra = chart(x);
      runBtns.forEach(b => { const p = +b.dataset.ph; b.disabled = p > ph + 1; b.classList.toggle('on', p === ph); b.setAttribute('aria-pressed', String(p === ph)); });
      back.disabled = ph === 0;
      if (announce) {
        let t = `${S.j} 号股票，${D.ruleFull(R)}：前五年平均每年 ${D.pc(x.IS.ann)}，夏普比率 ${D.sh(x.IS.sh)}，最大回撤 ${D.pc(x.IS.mdd)}`;
        if (ph >= 3) t += `；后五年平均每年 ${D.pc(x.OOS.ann)}，夏普比率 ${D.sh(x.OOS.sh)}`;
        if (S.c) t += '（每次买卖成本 0.1%）';
        if (S.lag === 0) t += '。这是错误的回测：信号当天生效';
        $('fig1-say').textContent = t + extra;
      }
    }
    function setPhase(p) {
      ph = p;
      if (p === 2) { const b = D.summary(D.universe(S.lag, S.c)).best, R = D.RULES[b.i]; S.j = b.j; S.k = R.k; S.p = D.pkey(R); S.d = R.d; syncCtl(); }
      render(true);
    }
    selJ.addEventListener('change', () => { S.j = +selJ.value; render(true); });
    selK.addEventListener('change', () => { S.k = selK.value; fillParams(S.p); render(true); });
    selP.addEventListener('change', () => { S.p = selP.value; render(true); });
    const segOn = (seg, f) => seg.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; f(b.dataset.v); setSeg(seg, b.dataset.v); render(true); });
    segOn(segD, v => { S.d = +v; });
    segOn(segC, v => { S.c = +v; });
    segOn(segG, v => { S.lag = +v; });
    runBtns.forEach(b => b.addEventListener('click', () => setPhase(+b.dataset.ph)));
    back.addEventListener('click', () => setPhase(Math.max(0, ph - 1)));
    again.addEventListener('click', () => { S = Object.assign({}, DEF); ph = 0; syncCtl(); render(false); $('fig1-say').textContent = ''; });
    const mode = () => stage.clientWidth < 520;
    window.addEventListener('resize', () => { const n = mode(); if (n !== narrow) { narrow = n; render(false); } });
    narrow = mode();
    syncCtl(); render(false);
    tables(fig);
  })();

  /* ---------- 图 2：试得越多，最好的越好看 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const steps = JSON.parse(fig.dataset.steps), stage = fig.querySelector('.f2');
    stepper(fig, { steps, render: (i, st) => reveal(stage, i + 1, st) });
    tables(fig);
  })();

  /* ---------- 图 3：一千只基金，十年之后 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const steps = JSON.parse(fig.dataset.steps);
    const sq = [...fig.querySelectorAll('.f3-g i[data-d]')].map(e => [e, +e.dataset.d]);
    const w = v => (Math.max(0, v) / 1.5 * 100).toFixed(2) + '%';
    function render(i, st) {
      const s = steps[st ? steps.length - 1 : i];
      sq.forEach(([e, d]) => { e.classList.toggle('z', d <= s.k); e.classList.toggle('nw', d > s.prev && d <= s.k); });
      $('fig3-n').textContent = s.alive;
      $('fig3-y').textContent = `第 ${s.k} 年末`;
      $('fig3-sb').style.width = w(s.surv); $('fig3-sv').textContent = D.sg(s.surv);
      $('fig3-ab').style.width = w(s.all); $('fig3-av').textContent = D.sg(s.all);
    }
    stepper(fig, { steps, render });
    tables(fig);
  })();

  window.S1102 = { D };
})();
