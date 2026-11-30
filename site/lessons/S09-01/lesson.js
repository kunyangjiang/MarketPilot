/* S09-01 的图。数字在 data.js；不自动播放。小题与分步控件在 steps.js。
 * 图 1：点按一段资产，下方说明它怎样变成现金
 * 图 2：选证券市价、贷款急售价和提款比例，读数即时更新；「重来」回到初值
 * 图 3：静态横条，只需在静态模式下展开表格 */
(function () {
  'use strict';
  const D = window.S0901Data, f2 = D.f2;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：变现的阶梯 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const segs = [...fig.querySelectorAll('.f1-seg')], say = $('fig1-say');
    function pick(i) {
      segs.forEach((b, j) => b.setAttribute('aria-pressed', String(j === i)));
      const s = D.ladder[i];
      say.classList.add('on');
      say.innerHTML = `<b>${s.name} · ${s.v.toFixed(1)} 亿</b>${s.say}<small>${s.price}。到这一层为止，累计是存款的 ${s.cumPct}</small>`;
    }
    segs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    tables(fig);
  })();

  /* ---------- 图 2：提款潮计算器 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    let ps = D.BASE.ps, pl = D.BASE.pl, p = D.BASE.p;
    const box = id => $(id).parentElement;
    const tag = t => `<span class="tag">${t}</span>`;
    function render() {
      const r = D.at(p, ps, pl), neg = x => x < -1e-9, short = r.shortfall > 1e-9;
      $('fig2-w').innerHTML = `这一天被提走 <b>${D.amt(p)}</b> 亿，是存款的 ${p}%`;
      const used = { c: [r.cash, D.CASH], s: [r.bookS, D.S], l: [r.bookL, D.L] };
      for (const k in used) {
        const [u, t] = used[k];
        $('fig2-u-' + k).style.width = (u / t * 100).toFixed(2) + '%';
        $('fig2-k-' + k).textContent = '已用 ' + f2(u) + ' / ' + t.toFixed(2);
      }
      $('fig2-bs').textContent = f2(r.bookS);
      $('fig2-bl').textContent = f2(r.bookL);
      $('fig2-loss').textContent = f2(r.loss);
      $('fig2-be').textContent = f2(r.bookEq);
      $('fig2-me').innerHTML = f2(r.mvEq) + (neg(r.mvEq) ? tag('资不抵债') : '');
      $('fig2-sf').innerHTML = f2(r.shortfall) + (short ? tag('付不全') : '');
      box('fig2-be').classList.toggle('neg', neg(r.bookEq));
      box('fig2-me').classList.toggle('neg', neg(r.mvEq));
      box('fig2-sf').classList.toggle('neg', short);
      let head;
      if (short) head = `付不全：把一切卖光只能凑到 ${f2(r.W - r.shortfall)} 亿，还差 ${f2(r.shortfall)} 亿，排在最后的储户拿不到全额`;
      else if (neg(r.mvEq)) head = `付清了，但资不抵债：折价吃光了资本，按市价的权益是 ${f2(r.mvEq)} 亿`;
      else if (r.bookS < 1e-9 && r.bookL < 1e-9) head = '只用现金与准备金就付清了，没有卖出任何东西';
      else if (r.loss < 1e-9) head = '付清了，证券按账面成交，没有损失';
      else if (r.bookL < 1e-9) head = `付清了。卖证券实现了 ${f2(r.loss)} 亿的损失，这笔亏损原本就在纸面上，按市价的权益仍是 ${f2(r.mvEq)} 亿`;
      else head = `付清了。证券卖完，开始急售贷款，新的损失把按市价的权益压到 ${f2(r.mvEq)} 亿`;
      const src = [`现金与准备金 ${f2(r.cash)}`];
      if (r.secProceeds > 1e-9) src.push(`卖证券得 ${f2(r.secProceeds)}`);
      if (r.loanProceeds > 1e-9) src.push(`卖贷款得 ${f2(r.loanProceeds)}`);
      const res = $('fig2-res');
      res.innerHTML = head + `<small>付款来源：${src.join('，')}</small>`;
      res.classList.toggle('bad', short || neg(r.mvEq));
    }
    function sync() {
      fig.querySelectorAll('.f2-ctl .seg').forEach(sg => {
        const v = { ps, pl, p }[sg.dataset.k];
        sg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v)));
      });
    }
    fig.querySelectorAll('.f2-ctl .seg').forEach(sg => sg.addEventListener('click', e => {
      const b = e.target.closest('button[data-v]'); if (!b) return;
      const v = +b.dataset.v, k = sg.dataset.k;
      if (k === 'ps') ps = v; else if (k === 'pl') pl = v; else p = v;
      sync(); render();
    }));
    fig.querySelector('.pf-ctrl [data-a=again]').addEventListener('click', () => {
      ps = D.BASE.ps; pl = D.BASE.pl; p = D.BASE.p; sync(); render();
    });
    render();
    tables(fig);
  })();

  /* ---------- 图 3：提款有多快 ---------- */
  (function () { const fig = $('fig3'); if (fig) tables(fig); })();

  window.S0901 = { D };
})();
