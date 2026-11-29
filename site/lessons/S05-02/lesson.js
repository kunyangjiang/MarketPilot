/* S05-02 的四张图。数字在 data.js；图 1、图 4 是分步图，图 2、图 3 是按钮选择。不自动播放 */
(function () {
  'use strict';
  const D = window.S0502Data;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const p2 = x => x.toFixed(2) + '%';
  const neg = r => (r < 0 ? '−' : '') + Math.abs(r);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  /* 单选按钮组：点按或左右键切换 */
  function radios(group, pick) {
    const bs = [...group.querySelectorAll('button[data-k]')];
    const set = b => { bs.forEach(x => { const on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; }); pick(b.dataset.k); };
    bs.forEach(b => { b.tabIndex = b.getAttribute('aria-checked') === 'true' ? 0 : -1; });
    group.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) set(b); });
    group.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const i = bs.indexOf(document.activeElement); if (i < 0) return;
      const j = (i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length;
      e.preventDefault(); bs[j].focus(); set(bs[j]);
    });
    return set;
  }

  /* ---------- 图 1：四张年景表 ---------- */
  (function () {
    const el = $('fig1'); if (!el) return;
    const stage = el.querySelector('.pf-stage'), panels = [...el.querySelectorAll('.f1-panel')], tabs = [...el.querySelectorAll('[role=tab]')];
    const api = stepper(el, {
      steps: [
        { label: '年景与两只股票', what: '表里每一行是一种年景：北岭电池和超市股各涨 40% 或跌 20%。', why: '每种年景同样可能；实心圆点是涨，空心圆点是跌。', learn: '先看两只股票是怎样一起动的。' },
        { label: '组合的回报', what: '一半的钱买北岭电池，一半买超市股，组合的回报是两者的平均。', why: '例如一涨 40%、一跌 20%，组合是（40% − 20%）÷ 2 = +10%。', learn: '同步时组合的回报和单只一样大；反向时两只相互抵消。' },
        { label: '组合的平均回报', what: '把各种年景按可能性平均，组合的平均回报是 10%。', why: '两只股票的平均回报都是 10%，组合是它们的加权平均。', learn: '四页都是 10%：分散没有改变平均回报。' },
        { label: '组合的波动率', what: '最后一行是组合的波动率，两只股票单独的波动率都是 30%。', why: '波动率是组合回报离平均值的距离，平方、取平均、开平方。', learn: '同样的平均回报，晃动的幅度取决于两只股票有多同步。' }
      ],
      render(i, s) { reveal(stage, i + 1, s); }
    });
    function pick(k) {
      tabs.forEach(t => { const on = t.dataset.k === k; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      panels.forEach(p => p.classList.toggle('idle', p.dataset.k !== k));
      api.show(0);
    }
    tabs.forEach(t => t.addEventListener('click', () => pick(t.dataset.k)));
    $('fig1-tabs').addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const i = tabs.indexOf(document.activeElement); if (i < 0) return;
      const t = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      e.preventDefault(); t.focus(); pick(t.dataset.k);
    });
    tables(el);
  })();

  /* ---------- 图 2：相关系数旋钮 ---------- */
  (function () {
    const el = $('fig2'); if (!el) return;
    const SC = 36;                                     // 横条的满刻度：36%，30% 的参考线在 83.3% 处
    el.querySelector('.f2-ref').style.left = (D.SD / SC * 100).toFixed(2) + '%';
    function draw(i) {
      const r = D.RHO[i], v = D.vol2(r);
      $('fig2-v').textContent = p2(v);
      $('fig2-bar').style.width = (v / SC * 100).toFixed(2) + '%';
      $('fig2-n').textContent = r === 1 ? '相关系数 1：横条和参考线重合，分散白做' : r === -1 ? '相关系数 −1：完全抵消，波动率为 0。真实的股票很少见' : '相关系数 ' + neg(r) + '：组合 ' + p2(v) + '，' + (v < D.SD ? '比单只股票的 30% 低' : '');
    }
    radios($('fig2-seg'), draw)($('fig2-seg').querySelector('[aria-checked=true]'));
    tables(el);
  })();

  /* ---------- 图 3：越买越多 ---------- */
  (function () {
    const el = $('fig3'); if (!el) return;
    let n = 1, r = 0.2;
    const V = D.SD * D.SD;
    function draw() {
      const co = D.common(r), ow = D.own(n, r), tot = D.v3(n, r), vol = D.vol3(n, r), fl = D.floor(r);
      $('fig3-co').style.width = (co / V * 100).toFixed(2) + '%';
      $('fig3-ow').style.width = (ow / V * 100).toFixed(2) + '%';
      $('fig3-line').style.left = (co / V * 100).toFixed(2) + '%';
      $('fig3-v').textContent = p2(vol);
      $('fig3-fl').textContent = '下限 ' + p2(fl) + ' = 30% × √' + r;
      $('fig3-dc').textContent = +co.toFixed(1);
      $('fig3-do').textContent = +ow.toFixed(1);
      $('fig3-dt').textContent = +tot.toFixed(1);
      $('fig3-out').textContent = '持有 ' + n + ' 只、相关系数 ' + r + '：组合波动率 ' + p2(vol) + '，方差 ' + +tot.toFixed(1) + ' = 共同的部分 ' + +co.toFixed(1) + ' + 自己的部分 ' + +ow.toFixed(1) + '；下限 ' + p2(fl);
    }
    radios($('fig3-r'), k => { r = +k; draw(); });
    radios($('fig3-n'), k => { n = +k; draw(); });
    draw();
    tables(el);
  })();

  /* ---------- 图 4：挑出来的相关系数 ---------- */
  (function () {
    const el = $('fig4'); if (!el) return;
    const stage = el.querySelector('.pf-stage');
    stepper(el, {
      steps: [
        { label: '真实的关系没有变', what: '假设两种资产的真实相关系数始终是 0.5。把资产甲涨跌最大的 10% 的日子挑出来：两端各 5%。', why: '横轴是资产甲每天的涨跌，深色是最动荡的 10%。', learn: '接下来只换一种分日子的办法，真实的关系不动。' },
        { label: '分成两堆', what: `最动荡的 10% 的日子，算出的相关系数是 ${D.cT.toFixed(3)}；其余 90% 的日子是 ${D.cM.toFixed(3)}；全部日子仍是 ${D.RHO4}。`, why: '挑出资产甲动得特别大的日子，就挑出了乙「跟着甲走」那部分特别大的日子，而乙自己的那部分并没有变大。', learn: '真实的相关系数没变，是挑日子的方法让它一高一低。' }
      ],
      render(i, s) { reveal(stage, i + 1, s); }
    });
    tables(el);
  })();
})();
