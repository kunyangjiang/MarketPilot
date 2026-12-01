/* S10-07 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：第二天的汇率 × 基金自己出的本钱；图 2：一条美元互换线分步（5 步） */
(function () {
  'use strict';
  const D = window.S1007Data, A = D.A, n1 = D.n1;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  // 单选按钮组：点按或方向键切换
  function radios(fig, k, on) {
    const g = fig.querySelector('[aria-labelledby="' + k + '-l"]');
    const bs = [...g.querySelectorAll('button')];
    const pick = (b, focus) => {
      bs.forEach(x => { const s = x === b; x.setAttribute('aria-checked', String(s)); x.tabIndex = s ? 0 : -1; });
      if (focus) b.focus();
      on();
    };
    bs.forEach((b, i) => {
      b.addEventListener('click', () => pick(b));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        pick(bs[(i + d + bs.length) % bs.length], true);
      });
    });
    return () => bs.find(b => b.getAttribute('aria-checked') === 'true').dataset.v;
  }

  /* ---------- 图 1：利差交易的一本账 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    let readS, readK;
    const pc = v => n1(v * 100) + '%';
    function show() {
      const S = +readS(), K = +readK(), r = D.row(S, K);
      [['fig1-w', false], ['fig1-n', true]].forEach(([id, nar]) => { const s = D.svg1(S, K, nar), el = $(id); el.setAttribute('viewBox', s.vb); el.innerHTML = s.inner; });
      $('fig1-l').textContent = n1(r.loss) + ' 万美元';
      $('fig1-p').textContent = pc(r.share);
      $('fig1-m').textContent = n1(r.months) + ' 个月';
      $('fig1-o').textContent = r.short ? '本钱不够' : '够';
      ['fig1-p', 'fig1-o'].forEach(id => $(id).classList.toggle('bad', r.short));
      let s;
      if (r.loss <= 0) s = '汇率没动：没有亏损，账上照样每月多出约 ' + n1(A.monthly / 1e4) + ' 万美元的利差';
      else {
        s = '跳到 ' + S + '：欠的 15 亿日元折合 ' + D.num(n1(r.owe)) + ' 万美元，手里只有约 ' + n1(A.B / 1e4) + ' 万，一天亏 ' + n1(r.loss) + ' 万，是本钱 ' + K + ' 万的 ' + pc(r.share) + '，相当于 ' + n1(r.months) + ' 个月的利差';
        if (r.short) s += '。本钱不够：汇率到约 ' + n1(D.wipe(K)) + '，' + K + ' 万本钱就已经亏光';
      }
      $('fig1-say').textContent = s;
    }
    readS = radios(fig, 'fig1-s', show);
    readK = radios(fig, 'fig1-k', show);
    show();
    tables(fig);
  })();

  /* ---------- 图 2：一条美元互换线怎样走 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const stage = fig.querySelector('.pf-stage');
    const steps = [
      { label: '换入美元', what: '外国央行按当时的市场汇率把本币卖给联储，换入美元，并约定日后按同一汇率换回。', why: '外国央行印不出美元，联储可以。', learn: '联储的交易对手只有外国央行。' },
      { label: '借给本地银行', what: '外国央行把美元借给辖区内的一家银行，银行交上抵押品。', why: '离借款人最近的是外国央行，抵押品好不好由它来看。', learn: '外国央行承担信用风险；联储不是这笔贷款的一方。' },
      { label: '银行还款', what: '到期，银行把美元还给外国央行。', why: '这一段只在外国央行和本地银行之间。', learn: '银行要是还不上，损失落在外国央行身上。' },
      { label: '换回', what: '外国央行按第 1 步的同一汇率把美元换回给联储，取回本币，另付按市场定的利息。', why: '换回的汇率在第 1 步就定好了。', learn: '这期间汇率怎么变，联储收回的美元都不变。' },
      { label: '两件事', what: '汇率风险：没有，换回用的是同一个汇率。借款银行的信用风险：外国央行承担。', why: '联储只和外国央行做交易。', learn: '抵押品好不好这道筛选，交给了离借款人最近的那家央行。' }
    ];
    stepper(fig, {
      steps, render(i, st) {
        const now = i + 1;
        stage.querySelectorAll('[data-s]').forEach(e => {
          const s = +e.dataset.s;
          e.classList.toggle('off', !st && s > now);
          e.classList.toggle('cur', !st && s === now && now < 5);
          e.classList.toggle('old', !st && s < now && now < 5);
        });
        stage.classList.toggle('sum', !!st || now === 5);
      }
    });
    tables(fig);
  })();
})();
