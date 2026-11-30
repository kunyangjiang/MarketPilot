/* S08-02 的图。数字在 data.js；不自动播放。
 * 图 1：四种解释，点按钮切换；图 2：理性泡沫，一年一步，两种延续概率；图 3：静态双联图（由配置生成） */
(function () {
  'use strict';
  const D = window.S0802Data, usd = D.usd;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig && fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：同一个 $300，四种解释 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const btns = [...fig.querySelectorAll('.seg button')];
    function pick(key) {
      const m = D.F1.find(x => x.key === key);
      btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === key)));
      const w = m.v / D.PRICE * 100, gap = D.PRICE - m.v;
      $('fig1-bar').style.width = w + '%';
      $('fig1-gap').hidden = gap <= 0;
      $('fig1-gap').style.width = (gap / D.PRICE * 100) + '%';
      $('fig1-gl').hidden = gap <= 0;
      $('fig1-v').textContent = '$' + m.v;
      $('fig1-f').textContent = m.fs; $('fig1-r').textContent = m.rs; $('fig1-g').textContent = m.gs; $('fig1-rg').textContent = m.rgs;
      $('fig1-eq').innerHTML = '价值 = ' + m.fs + ' ÷ ' + m.rgs + ' = <b>$' + m.v + '</b>';
      $('fig1-why').innerHTML = '<b>' + m.lab + '</b>' + m.why + (gap > 0 ? '。价格还是 $' + D.PRICE : '');
    }
    btns.forEach(b => b.addEventListener('click', () => pick(b.dataset.m)));
    pick(D.F1[0].key);
    tables(fig);
  })();

  /* ---------- 图 2：理性泡沫 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const SETS = { 90: D.P90, 80: D.P80 };
    const RB = D.RB;
    const kTxt = P => (1 + RB.r).toFixed(2) + ' ÷ ' + P.p.toFixed(1);
    function steps(P) {
      const pc = Math.round(P.p * 100), brk = 100 - pc;
      return P.rows.map((r, y) => {
        if (y === 0) return { label: '起点', what: `价格 $${RB.F + RB.B0}：基本价值 $${RB.F}，加上泡沫部分 $${RB.B0}。`,
          why: `要让人愿意花 $${RB.F + RB.B0} 买，期望回报得和利率一样是 5%；每年的 $${RB.d} 只相当于约 ${(RB.d / r.price * 100).toFixed(2)}%。`,
          learn: '差的那一块，得靠泡沫部分长大来补。' };
        const prev = P.rows[y - 1];
        if (y === 1) {
          const up = (r.price + RB.d) / prev.price - 1, down = (RB.F + RB.d) / prev.price - 1;
          const upS = (up * 100).toFixed(pc === 90 ? 2 : 3).replace(/0+$/, '').replace(/\.$/, '');
          return { label: '第 1 年', what: `泡沫没破：泡沫部分 $${RB.B0} ${pc === 90 ? '×（' + kTxt(P) + '）≈' : '× ' + P.k + ' ='} ${usd(r.bubble)}，价格 ${usd(r.price)}。`,
            why: `没破，加上收到的 $${RB.d}，回报约 ${upS}%；破了，价格回到 $${RB.F}，回报 −${Math.abs(down * 100).toFixed(1)}%。按 ${pc}% 和 ${brk}% 加权，正好是 5%。`,
            learn: `要补偿每年 ${brk}% 的破裂风险，没破时必须涨得比 5% 快得多。` };
        }
        if (y === RB.YEARS) return { label: `第 ${y} 年`, what: `连续 ${y} 年没破：泡沫部分约 ${usd(r.bubble)}，价格约 ${usd(r.price)}。`,
          why: `能连续活过 ${y} 年的概率是 ${P.p.toFixed(1)} 的 ${y} 次方，约 ${D.alive(r.alive, y)}。`,
          learn: '价格高于基本价值，迟早会破，可哪一年破无从预测。' };
        return { label: `第 ${y} 年`, what: `又一年没破：泡沫部分 ${usd(r.bubble)}，价格 ${usd(r.price)}。`,
          why: `泡沫部分每年乘以 ${kTxt(P)}；活到这一年的概率是 ${D.alive(r.alive, y)}。`,
          learn: y === 2 ? '价格涨得越来越快。' : `价格越涨越高，下一年破裂的机会仍是 ${brk}%。` };
      });
    }
    const ST = { 90: steps(D.P90), 80: steps(D.P80) };

    function chart(svg, W, narrow, show) {
      // show: [{P, upto}]；只有一条时标当前年和「若这一年破」
      const H = narrow ? 300 : 290, L = narrow ? 46 : 56, R = W - (narrow ? 12 : 22), T = 22, B = H - 50;
      const x = y => L + y / RB.YEARS * (R - L), yv = v => B - v / RB.YMAX * (B - T);
      const f = n => n.toFixed(1), g = [];
      for (const v of [0, 100, 200, 300, 400]) if (v !== RB.F) g.push(`<line class="g" x1="${L}" x2="${R}" y1="${f(yv(v))}" y2="${f(yv(v))}"/><text class="ax" x="${L - 8}" y="${f(yv(v) + 4)}" text-anchor="end">$${v}</text>`);
      g.push(`<line class="fv" x1="${L}" x2="${R}" y1="${f(yv(RB.F))}" y2="${f(yv(RB.F))}"/><text class="ax fl" x="${L - 8}" y="${f(yv(RB.F) + 4)}" text-anchor="end">$${RB.F}</text>`);
      for (let y = 0; y <= RB.YEARS; y += (narrow ? 2 : 1)) g.push(`<text class="ax" x="${f(x(y))}" y="${B + 20}" text-anchor="middle">${y}</text>`);
      g.push(`<text class="xt" x="${f((L + R) / 2)}" y="${B + 40}" text-anchor="middle">第几年</text>`);
      const one = show.length === 1;
      show.forEach(({ P, upto }) => {
        const pts = P.rows.slice(0, upto + 1).map(r => [x(r.y), yv(r.price)]);
        g.push(`<polyline class="pl${one ? '' : ' p' + Math.round(P.p * 100)}" points="${pts.map(([a, b]) => f(a) + ',' + f(b)).join(' ')}"/>`);
        pts.forEach(([a, b], i) => { const cur = one && i === upto; g.push(`<circle class="pt${cur ? ' cur' : ''}${one ? '' : ' p' + Math.round(P.p * 100)}" cx="${f(a)}" cy="${f(b)}" r="${cur ? 7 : (narrow ? 3.5 : 4.5)}"/>`); });
        const [lx, ly] = pts[pts.length - 1], r = P.rows[upto];
        const end = lx > (L + R) / 2;
        const lab = one ? usd(r.price) : `${Math.round(P.p * 100)}%：${usd(r.price)}`;
        g.push(`<text class="pv" x="${f(lx + (end ? -10 : 10))}" y="${f(ly - 10)}" text-anchor="${end ? 'end' : 'start'}">${lab}</text>`);
        if (one && upto > 0) {
          const y100 = yv(RB.F);
          if (y100 - ly > 24) g.push(`<line class="ar" x1="${f(lx)}" x2="${f(lx)}" y1="${f(ly + 9)}" y2="${f(y100 - 8)}"/><path class="ah" d="M${f(lx - 5)} ${f(y100 - 10)}l5 8 5-8z"/>`);
          g.push(`<text class="at" x="${f(lx + (end ? -8 : 8))}" y="${f(y100 + 18)}" text-anchor="${end ? 'end' : 'start'}">若这一年破：回到 $${RB.F}</text>`);
        }
      });
      svg.innerHTML = g.join('');
    }
    let cur = '90';
    function draw(y, st) {
      const show = st ? [{ P: D.P90, upto: RB.YEARS }, { P: D.P80, upto: RB.YEARS }] : [{ P: SETS[cur], upto: y }];
      chart($('fig2-w'), 640, false, show);
      chart($('fig2-n'), 340, true, show);
      const P = SETS[cur], r = P.rows[st ? RB.YEARS : y];
      $('fig2-y').textContent = r.y;
      $('fig2-p').textContent = usd(r.price);
      $('fig2-b').textContent = usd(r.bubble);
      $('fig2-a').textContent = D.alive(r.alive, r.y);
      fig.querySelector('.f2-card').hidden = st;
      fig.querySelectorAll('.f2-key .ka, .f2-key .kn').forEach(e => { e.hidden = st; });
      fig.querySelectorAll('.f2-key .kb').forEach(e => { e.hidden = !st; });
    }
    const runs = {};
    Object.keys(SETS).forEach(m => {
      const box = fig.querySelector('.f2-run[data-m="' + m + '"]');
      runs[m] = stepper(box, { steps: ST[m], render(i, st) { if (m === cur || st) draw(i, st); } });
    });
    function pick(m) {
      cur = m;
      fig.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      fig.querySelectorAll('.f2-run').forEach(b => b.classList.toggle('idle', b.dataset.m !== m));
      runs[m].apply();
    }
    fig.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => pick(b.dataset.m)));
    pick(cur);
    tables(fig);
  })();

  /* ---------- 图 3：静态，只需在打印 / 减少动态效果时展开表格 ---------- */
  tables($('fig3'));

  window.S0802 = { D };
})();
