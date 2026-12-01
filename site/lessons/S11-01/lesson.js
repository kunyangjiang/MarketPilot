/* S11-01 的图。数字与画图函数在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：给基金乙加杠杆（杠杆滑块 × 借钱的利率）；图 2：换一个起点（分步表，5 步） */
(function () {
  'use strict';
  const D = window.S1101Data;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：给基金乙加杠杆 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const rg = $('fig1-l'), reset = fig.querySelector('[data-a=reset]');
    const rates = [...fig.querySelectorAll('#fig1-r button')];
    const rate = () => +rates.find(b => b.getAttribute('aria-pressed') === 'true').dataset.v;
    function draw() {
      const L = +rg.value, r = rate(), o = D.out1(L, r), t = o.t;
      $('fig1-lv').textContent = D.lx(L); rg.setAttribute('aria-valuetext', D.lx(L));
      $('fig1-svg').innerHTML = D.svg1(L, r, false) + D.svg1(L, r, true);
      $('fig1-y').textContent = t.yrs;
      $('fig1-m').textContent = t.m;
      $('fig1-v').textContent = t.v;
      $('fig1-s').textContent = t.s;
      $('fig1-d').textContent = t.d;
      $('fig1-w').textContent = t.w;
      $('fig1-say').textContent = o.say;
      reset.disabled = L === D.L0 && r === D.RATE0;
    }
    rg.addEventListener('input', draw);
    rates.forEach(b => b.addEventListener('click', () => {
      rates.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    }));
    reset.addEventListener('click', () => {
      rg.value = String(D.L0);
      rates.forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.v === D.RATE0)));
      draw(); rg.focus();
    });
    draw();
    tables(fig);
  })();

  /* ---------- 图 2：换一个起点 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const stage = fig.querySelector('.pf-stage');
    const cells = [...fig.querySelectorAll('.f2-yr')];
    const W = D.WIN, f1 = D.f1, J = D.J, I = D.I, sp = D.spct;
    const row = k => W[k - 1];
    const steps = [
      { label: '只看去年', what: `最后一年基金甲 ${sp(J[4])}，大盘 ${sp(I[4])}。`,
        why: `这就是宣传里那句「跑赢大盘 ${D.n1(row(1).d)} 个百分点」。`, learn: '窗口只有一年，之前发生过什么都看不到。' },
      { label: '往前算 2 年', what: `加上第 4 年：基金甲 ${sp(J[3])}，大盘 ${sp(I[3])}。`,
        why: `两年下来，基金甲每年 ${f1(row(2).a)}%，大盘 ${f1(row(2).b)}%。`, learn: `仍然跑赢，幅度缩小到 ${row(2).dt} 个百分点。` },
      { label: '往前算 3 年', what: `加上第 3 年：基金甲 ${sp(J[2])}，大盘 ${sp(I[2])}。`,
        why: `大涨的一年进来，基金甲每年 ${f1(row(3).a)}%，大盘 ${f1(row(3).b)}%。`, learn: `差距反而扩大到 ${row(3).dt} 个百分点，五行里这一行最好看。` },
      { label: '往前算 4 年', what: `第 2 年进入窗口：基金甲 ${sp(J[1])}，大盘 ${sp(I[1])}。`,
        why: `大跌的一年算进来，基金甲每年只剩 ${f1(row(4).a)}%，大盘 ${f1(row(4).b)}%。`, learn: `「大幅跑赢」变成了 ${row(4).dt} 个百分点，输了。` },
      { label: '全部五年', what: `五年都算上：基金甲每年 ${f1(row(5).a)}%，大盘 ${f1(row(5).b)}%，相差 ${row(5).dt} 个百分点。`,
        why: `这是一直拿着的人每年实际的复利增长，低于 ${D.pct(D.mean(J))} 的算术平均。`, learn: '五行都是真的，写宣传的人可以从中挑一行。' }
    ];
    function render(i, st) {
      const k = st ? 5 : i + 1;
      reveal(stage, k, st);
      cells.forEach((c, j) => {
        const inWin = j >= 5 - k;
        c.classList.toggle('in', inWin);
        c.classList.toggle('hit', !st && k === 4 && j === 1);
      });
      $('fig2-win').textContent = '往前算 ' + k + ' 年';
      $('fig2-hitn').hidden = st || k !== 4;
    }
    const sp2 = stepper(fig, { steps, render });
    fig.addEventListener('keydown', e => {
      if (isStatic() || e.target.closest('details')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); sp2.show(sp2.step + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); sp2.show(sp2.step - 1); }
    });
  })();
})();
