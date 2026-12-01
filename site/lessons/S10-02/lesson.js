/* S10-02 的图。数字在 data.js；不自动播放，只在读者调整后改变。小题与分步控件在 steps.js。
 * 图 1、图 3：静态
 * 图 2：三个滑块与一个开关，按本课的「被抢先」模型当场算出不赚不亏的买价、卖价与两根横条；「重来」回到正文的设定 */
(function () {
  'use strict';
  const D = window.S1002Data;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 2：被抢先的代价 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const LO = +fig.dataset.lo, HI = +fig.dataset.hi;
    const pos = x => ((x - LO) / (HI - LO) * 100).toFixed(2) + '%';
    const w = v => (v / D.MAX * 100).toFixed(2) + '%';
    const S = {
      j: { el: $('fig2-j'), vals: D.JS, fmt: D.J$ },
      n: { el: $('fig2-n'), vals: D.NS, fmt: v => v + ' 家' },
      k: { el: $('fig2-k'), vals: D.KS, fmt: v => v + ' 件' }
    };
    const seg = $('fig2-m');
    let batch = D.BASE.batch;
    const val = k => S[k].vals[+S[k].el.value];
    const frac = (a, b) => a === 0 ? '0' : a === b ? '1' : a + '/' + b;

    /* 买价标签默认在刻度左边、卖价在右边；靠近轴的两端放不下时翻到里侧 */
    function place() {
      const ax = fig.querySelector('.f2-ax'), W = ax.clientWidth, room = 8;
      const st = fig.querySelector('.f2').getBoundingClientRect(), a = ax.getBoundingClientRect();
      const left = a.left - st.left - room, right = st.right - a.right - room;
      for (const [id, side] of [['fig2-bid', -1], ['fig2-ask', 1]]) {
        const q = $(id), lab = q.querySelector('span'); q.classList.remove('in'); if (!lab.offsetWidth) continue;
        const x = parseFloat(q.style.left) / 100 * W, lw = lab.offsetWidth + 4;
        if (side < 0 ? x + left < lw : W - x + right < lw) q.classList.add('in');
      }
    }
    window.addEventListener('resize', () => place());
    function render() {
      for (const k in S) { const v = val(k); $('fig2-' + k + 'v').textContent = S[k].fmt(v); S[k].el.setAttribute('aria-valuetext', S[k].fmt(v)); }
      const J = val('j'), N = val('n'), k = val('k');
      const r = D.calc(J, N, k, batch);
      $('fig2-sp').textContent = D.d4(r.spread);
      $('fig2-p').innerHTML = batch
        ? `每 100 件事：普通投资者 ${r.liq} 件，公开消息 ${k} 件；同一批里按价格比高低，快一步不再有用，被抢先 <b>0</b> 次`
        : `每 100 件事：普通投资者 ${r.liq} 件，公开消息 ${k} 件。做市程序先到的机会 <b>${frac(1, N + 1)}</b>，先撤单 ${D.n2(r.first)} 次，被抢先 ${D.n2(r.sniped)} 次`;
      $('fig2-bid').style.left = pos(r.bid); $('fig2-bidv').textContent = D.d4(r.bid);
      $('fig2-ask').style.left = pos(r.ask); $('fig2-askv').textContent = D.d4(r.ask);
      $('fig2-bidm').textContent = D.d4(r.bid); $('fig2-askm').textContent = D.d4(r.ask);
      place();
      const band = $('fig2-band'); band.style.left = pos(r.bid); band.style.width = (r.spread / (HI - LO) * 100).toFixed(2) + '%';
      $('fig2-lb').style.width = w(r.gain); $('fig2-lv').textContent = D.d2(r.gain);
      $('fig2-lf').textContent = `${r.liq} 人 × ${D.SH} 股 × 半个价差 ${D.d4(r.h)}`;
      $('fig2-sb').style.width = w(r.loss); $('fig2-sv').textContent = D.d2(r.loss);
      $('fig2-sf').textContent = r.sniped ? `${D.n2(r.sniped)} 次 × ${D.SH} 股 × 每股亏 ${D.d4(J - r.h)}` : '没有被抢先';
      let head, tail;
      if (batch) {
        head = `分批竞价：做市程序的新报价和抢单者的订单在同一批里按价格比高低，被抢先的那根横条归零，价差 ${D.d4(0)}`;
        tail = '本模型只含被抢先这一项成本；真实价差还有订单处理与存货成本，报价也要取整到一美分';
      } else if (N === 0) {
        head = `没有人来抢单，做市程序总能先撤掉过时的报价，本模型里价差为 ${D.d4(0)}`;
        tail = '本模型只含被抢先这一项成本；真实价差还有订单处理与存货成本，报价也要取整到一美分';
      } else {
        head = `两根横条一样长时，做市程序不赚不亏：价差 ${D.d4(r.spread)}`;
        tail = `每条消息让价值跳 ${D.J$(J)}，被抢先时每股亏 ${D.J$(J)} − ${D.d4(r.h)} = ${D.d4(J - r.h)}；${r.liq} 位普通投资者每人多付 ${D.d2(r.perGain)}，正好补上这笔亏损`;
      }
      $('fig2-res').innerHTML = head + `<small>${tail}</small>`;
      fig.querySelector('.f2').classList.toggle('flat', r.spread === 0);
    }
    for (const k in S) S[k].el.addEventListener('input', render);
    function setMode(b) { batch = b; seg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String((x.dataset.v === '1') === b))); render(); }
    seg.addEventListener('click', e => { const t = e.target.closest('button[data-v]'); if (!t) return; setMode(t.dataset.v === '1'); });
    fig.querySelector('.pf-ctrl [data-a=again]').addEventListener('click', () => {
      S.j.el.value = D.JS.indexOf(D.BASE.J); S.n.el.value = D.NS.indexOf(D.BASE.N); S.k.el.value = D.KS.indexOf(D.BASE.k);
      setMode(D.BASE.batch);
    });
    render();
    tables(fig);
  })();

  /* ---------- 图 3：静态时间线，只在静态模式下展开表格 ---------- */
  (function () { const fig = $('fig3'); if (fig) tables(fig); })();

  window.S1002 = { D };
})();
