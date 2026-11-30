/* S06-02 的图。数字在 data.js；不自动播放。
 * 图 1：三层信息分步（4 步）；图 2：两把尺子切换；图 3：研究成本与噪声，曲线求交点；图 4：三种期限分步（3 步） */
(function () {
  'use strict';
  const D = window.S0602Data, n1 = D.n1;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + n1(Math.abs(v)) + '%';

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：三层信息 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const steps = [
      { label: '弱式：过去的价格', what: '只亮最内圈：过去的价格和回报。', why: '光看走势图，能不能赚到超出正常的回报？', learn: '弱式说，赚不到。' },
      { label: '半强式：所有明显公开的信息', what: '再亮一圈：盈利公告、股票分拆、新股发行……', why: '过去的价格也是公开信息的一部分，所以这一圈把内圈装了进去。', learn: '半强式说，读公开的消息，也赚不到超出正常的回报。' },
      { label: '强式：全部信息', what: '最外圈：全部信息，包括只有个别人独占的信息。', why: '公开信息又是全部信息的一部分。', learn: '强式成立，半强式和弱式一定成立；反过来推不出。' },
      { label: '法玛 1970 年的判断', what: '弱式：证据最多，大体支持。半强式：大体支持。强式：找到两个例外，交易所专营商和公司内部人。', why: '对共同基金经理的研究，没有找到这样的优势。', learn: '分三层的用处，是找出这个极端假设从哪一层开始不成立。' }
    ];
    stepper(fig, { steps, render(i, st) { reveal(fig.querySelector('.pf-stage'), i + 1, st); } });
    tables(fig);
  })();

  /* ---------- 图 2：两把尺子 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const F = D.F2, seg = $('fig2-seg');
    const OUT = { capm: `正常回报 ${n1(F.capm)}%，异常回报 ${sg(F.aCapm)}，看上去战胜了市场`, two: `正常回报 ${n1(F.two)}%，异常回报 ${sg(F.aTwo)}，扣掉价值暴露后没有` };
    let mode = null;
    function draw() {
      const all = isStatic();
      fig.querySelectorAll('.f2-sc').forEach(s => { s.hidden = !(all || s.dataset.m === mode); });
      $('fig2-hint').hidden = all || !!mode;
      seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === mode)));
      $('fig2-out').textContent = mode ? OUT[mode] : '';
    }
    seg.addEventListener('click', e => { const b = e.target.closest('button[data-m]'); if (!b) return; mode = b.dataset.m; draw(); });
    seg.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      mode = (e.key === 'ArrowRight') === (mode !== 'two') ? 'two' : 'capm';
      draw(); seg.querySelector('[data-m=' + mode + ']').focus();
    });
    draw(); onMode(draw);
    tables(fig);
  })();

  /* ---------- 图 3：研究值不值得做 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const F = D.F3, svg = $('fig3-svg'), noise = $('fig3-noise'), seg = $('fig3-seg');
    let cost = 2;
    const W = 400, H = 270, L = 46, R = 388, T = 22, B = 214, YMAX = 12;
    function draw() {
      const A = noise.checked ? F.A2 : F.A, XMAX = A / F.b;
      const x = n => L + n / XMAX * (R - L), y = v => B - v / YMAX * (B - T), f = v => v.toFixed(1);
      const ns = D.nStar(A, cost), ab = D.absorb(cost);
      const g = [];
      [0, 4, 8, 12].forEach(v => g.push(`<line class="g" x1="${L}" x2="${R}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${L - 7}" y="${f(y(v) + 4)}" text-anchor="end">${v}</text>`));
      const step = noise.checked ? 30 : 20;
      for (let n = 0; n <= XMAX + 1e-9; n += step) g.push(`<line class="tk" x1="${f(x(n))}" x2="${f(x(n))}" y1="${B}" y2="${B + 5}"/><text class="ax" x="${f(x(n))}" y="${B + 19}" text-anchor="middle">${n}</text>`);
      g.push(`<line class="axl" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`);
      g.push(`<text class="axt" x="${f((L + R) / 2)}" y="${H - 8}" text-anchor="middle">知情交易者的人数</text><text class="axt" x="${L}" y="${T - 8}">每人每年的研究收入（万元）</text>`);
      // 曲线：从 y = 12 处画起
      const n0 = A / (YMAX + F.b), pts = [];
      for (let n = n0; n <= XMAX + 1e-9; n += XMAX / 120) pts.push(f(x(n)) + ' ' + f(y(Math.max(0, D.perHead(A, n)))));
      g.push(`<path class="cv" d="M${pts.join(' L')}"/>`);
      g.push(`<text class="cvl" x="${f(x(XMAX * 0.3))}" y="${f(y(10))}">每人分到（${A} − ${F.b}n）÷ n</text>`);
      // 成本线、交点
      g.push(`<line class="cl" x1="${L}" x2="${R}" y1="${f(y(cost))}" y2="${f(y(cost))}"/><text class="clt" x="${R}" y="${f(y(cost) + (cost >= 4 ? 16 : -6))}" text-anchor="end">研究成本 ${cost} 万元</text>`);
      g.push(`<line class="dl" x1="${f(x(ns))}" x2="${f(x(ns))}" y1="${f(y(cost))}" y2="${B}"/><circle class="dot" cx="${f(x(ns))}" cy="${f(y(cost))}" r="7"/>`);
      g.push(`<text class="nl" x="${f(x(ns))}" y="${B - 8}" text-anchor="${ns > XMAX * 0.8 ? 'end' : 'middle'}" dx="${ns > XMAX * 0.8 ? -6 : 0}">${ns} 人</text>`);
      svg.innerHTML = g.join('');
      $('fig3-A').textContent = A;
      $('fig3-n').textContent = ns + ' 人';
      $('fig3-a').textContent = D.frac(cost) + '（' + Math.round(ab * 100) + '%）';
      $('fig3-p').textContent = cost + ' 万元';
      seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.c === cost)));
      $('fig3-v').innerHTML = `<b>成本 ${cost} 万元，均衡 ${ns} 人，价格吸收${D.frac(cost)}的信息</b>　每人分到的钱刚好抵掉成本` +
        (noise.checked ? '　噪声变多：人数变多，价格所含的信息比例不变' : cost === 1 ? '　成本越低，价格越接近完全反映，可每位研究者的收入也越少' : '');
    }
    seg.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if (!b) return; cost = +b.dataset.c; draw(); });
    noise.addEventListener('change', draw);
    draw();
    tables(fig);
  })();

  /* ---------- 图 4：价格错了 20% ---------- */
  (function () {
    const fig = $('fig4'); if (!fig) return;
    const R = D.F4.rows, f = (v, i) => (i ? '约 ' : '') + D.f4(v);
    const steps = [
      { label: '1 个月', what: `下个月，偏离消退能带来的修正只有 ${D.F4.gap}% × 2% = ${n1(R[0].fix)} 个百分点；同一个月里，随机的上下波动约 ${R[0].rnd} 个百分点。`, why: '可以预测的那一小部分，几乎被淹没了。', learn: '随机波动是它的 12 倍多：价格错了 20%，下个月照样猜不出。' },
      { label: '1 年', what: `一年里，预期的修正累积到 ${f(R[1].fix, 1)} 个百分点；随机的波动累积到 ${f(R[1].rnd, 1)} 个百分点。`, why: '随机的波动按月数的平方根累积，比修正累积得慢，但起点高得多。', learn: '可以预测的部分在变大，仍然小于随机的部分。' },
      { label: '5 年', what: `五年里，预期的修正${f(R[2].fix, 1)} 个百分点；随机的波动${f(R[2].rnd, 1)} 个百分点。`, why: '即使看得出价格偏高，押注它回落，也要承担很大的风险，等待很久。', learn: '看得越远，可以预测的部分越大，但随机的部分也在累积。' }
    ];
    stepper(fig, { steps, render(i, st) { reveal(fig.querySelector('.pf-stage'), i + 1, st); } });
    tables(fig);
  })();

  window.S0602 = { D };
})();
