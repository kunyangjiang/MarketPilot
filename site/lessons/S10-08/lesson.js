/* S10-08 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：一百万美元的回程（分步，5 步）；图 2：两个国家，两本账（滑块）；图 3 是静态图，只管表格视图 */
(function () {
  'use strict';
  const D = window.S1008Data;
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

  /* ---------- 图 1：一百万美元的回程 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const stage = fig.querySelector('.pf-stage');
    const steps = [
      { label: '货款到账', what: '海晏电器把一批电水壶卖给美国的连锁超市，超市付来 100 万美元，打进海晏在国内银行开的美元账户。', why: '买卖用的是美元，货往东走，钱往西来。', learn: '到这里，中国多了一笔出口，美国多了一笔进口。' },
      { label: '换成人民币', what: '海晏要发工资、付房租，把 100 万美元卖给银行，换回人民币。', why: '海晏在国内花钱，用的是人民币。', learn: '海晏的事办完了，可那 100 万美元还在，只是换了主人。' },
      { label: '美元转手', what: '银行可能把美元卖给要进口芯片的公司，可能自己留着，也可能一路卖到人民银行，成为外汇储备。', why: '在国内，美元总要落到某个人手里。', learn: '不管落在谁手里，没人会把一大笔美元现钞锁进保险柜。' },
      { label: '回到美国', what: '美元被存进美国的银行，或者买成美国的国债、公司股票和债券。', why: '拿着美元，最方便的去处就是美国的资产。', learn: '美元回到了美国，这次买的不是电水壶，而是美国的欠条和产权。' },
      { label: '一来一回', what: '货物走了一趟，从中国到美国；美元转了一圈，回到美国，变成美国欠别人的债和美国的产权。', why: '同一笔生意，记在两本账上。', learn: '中国多了出口，也多了美国资产；美国多了进口，也多欠了外国人。' }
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
      }
    });
  })();

  /* ---------- 图 2：两个国家，两本账 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const ins = [...fig.querySelectorAll('.f2-in')];
    const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);
    const MAX = D.SL.max;
    let mode;
    function bar(el, v) {
      const i = el.querySelector('i'), w = Math.abs(v) / MAX * 50;
      i.style.width = w + '%';
      i.style.left = (v >= 0 ? 50 : 50 - w) + '%';
      i.classList.toggle('neg', v < 0);
    }
    function put(k, ca, fa, say) {
      $(k + '-ca').textContent = sg(ca); bar($(k + '-ca').parentNode.querySelector('.bar'), ca);
      $(k + '-fa').textContent = sg(fa); bar($(k + '-fa').parentNode.querySelector('.bar'), fa);
      $(k + '-say').textContent = say;
    }
    const side = (ca, me, other) => ca > 0 ? `顺差 ${ca} 亿：这一年净借给${other} ${ca} 亿，手里多了对${other}的资产`
      : ca < 0 ? `逆差 ${-ca} 亿：这一年向${other}净借了 ${-ca} 亿，或者把自己的资产卖给了${other}`
      : '两边扯平，谁也不欠谁';
    function show() {
      mode = read();
      ins.forEach(d => { d.hidden = d.dataset.m !== mode; });
      const [a, b] = mode === 'trade' ? ['f2-x', 'f2-m'] : ['f2-s', 'f2-i'];
      const va = +$(a).value, vb = +$(b).value;
      $(a + '-o').textContent = va; $(b + '-o').textContent = vb;
      const L = D.ledger(va, vb);
      put('a', L.ca, L.fa, side(L.ca, '甲国', '乙国'));
      put('b', L.caB, L.faB, side(L.caB, '乙国', '甲国'));
      let s;
      if (mode === 'trade') s = L.ca === 0 ? '甲国卖多少就买多少，两国的两本账都是 0' : `甲国卖 ${va}、买 ${vb}，经常账户 ${sg(L.ca)}；金融账户跟着是 ${sg(L.fa)}。乙国正好反过来，两国加起来都是 0`;
      else s = L.ca === 0 ? '甲国存下的钱正好全投在国内，不借给外国，也不向外国借' : L.ca > 0 ? `甲国存了 ${va}，国内只投了 ${vb}，多出的 ${L.ca} 只能借给乙国，所以经常账户是顺差 ${L.ca}` : `甲国存了 ${va}，国内要投 ${vb}，差的 ${-L.ca} 只能向乙国借，所以经常账户是逆差 ${-L.ca}`;
      $('fig2-say').textContent = s;
    }
    const read = radios(fig, 'fig2-m', show);
    ['f2-x', 'f2-m', 'f2-s', 'f2-i'].forEach(id => $(id).addEventListener('input', show));
    show();
  })();

  /* ---------- 图 3：静态图，只管表格视图 ---------- */
  (function () { const fig = $('fig3'); if (fig) tables(fig); })();
})();
