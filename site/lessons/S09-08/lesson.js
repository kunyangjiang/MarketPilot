/* S09-08 的图。数字在 data.js；不自动播放，只在读者选择后改变。小题与分步控件在 steps.js。
 * 图 1：选缓冲 b 与出借人的预期，两根横条显示两个方案对老板值多少，下面是坏年景的连锁结果；「重来」回到初值
 * 图 2：选存款构成，四根横条在同一刻度上比较高质量流动性资产与三种情景的流出；「重来」回到初值 */
(function () {
  'use strict';
  const D = window.S0908Data, f = D.f;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  function sync(sg, v) { sg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === String(v)))); }

  /* ---------- 图 1：缓冲多厚，老板怎么选 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const MAX = +fig.dataset.max;
    let b = D.BASE.b, priced = D.BASE.priced;
    const sgB = fig.querySelector('.seg[data-k="fig1-b"]'), sgP = fig.querySelector('.seg[data-k="fig1-p"]');
    function render() {
      const s = D.ALL[b + '-' + priced];
      $('fig1-w').innerHTML = `缓冲 <b>${b}</b>：外部债务 ${s.v}，同业欠出、被欠各 ${D.Y}`;
      for (const k of ['safe', 'risky']) {
        const v = s[k];
        $('fig1-b-' + k).style.width = (v / MAX * 100).toFixed(2) + '%';
        $('fig1-v-' + k).textContent = f(v);
        const on = s.pick === k || s.pick === 'tie';
        const pk = $('fig1-pk-' + k);
        pk.hidden = !on; pk.textContent = s.pick === 'tie' ? '一样' : '老板会选';
        fig.querySelector('.f1-row.' + k).classList.toggle('on', on);
      }
      $('fig1-f-safe').textContent = `每年都是 ${f(s.safe)}`;
      const good = s.prem ? `好年景 ${f(s.goodRaw)} − 多付 ${f(s.prem)} = ${f(s.good)}` : `好年景 ${f(s.good)}`;
      $('fig1-f-risky').textContent = `${good}，坏年景 ${f(s.badOwn)}，平均 ${f(s.risky)}`;
      s.def.forEach((d, i) => $('fig1-dot-' + i).classList.toggle('def', d));
      $('fig1-dn').innerHTML = s.defaults ? s.defaults + '<small> 家</small>' : '<small>没有</small>';
      $('fig1-o').textContent = f(s.others);
      const parts = [];
      if (s.lossB) parts.push('乙 ' + f(s.lossB));
      if (s.lossC) parts.push('丙 ' + f(s.lossC));
      if (s.ext) parts.push('甲的外部债权人 ' + f(s.ext));
      $('fig1-os').textContent = parts.length ? parts.join('、') : `窟窿 ${s.hole} 全由甲自己的缓冲吞下`;

      const d = f(Math.abs(s.risky - s.safe));
      let head = s.pick === 'risky' ? `险的方案对老板多值 ${d}，他会选险的` : s.pick === 'tie' ? `两个方案对老板一样，都值 ${f(s.safe)}` : `稳的方案对老板多值 ${d}，他会选稳的`;
      let why;
      if (!s.others) why = `缓冲 ${b} 吞得下坏年景整个窟窿 ${s.hole}，没有人少拿，要不要价都一样`;
      else if (priced) why = `出借人在坏年景合计要少拿 ${f(s.others)}，按各一半的机会，要求好年景多付 ${f(s.prem)}`;
      else why = `出借人相信坏年景有人送钱，好年景不多收；坏年景那 ${f(s.others)} 落到送钱的人身上`;
      const res = $('fig1-res');
      res.innerHTML = head + `<small>${why}</small>`;
      res.classList.toggle('bad', s.pick === 'risky');
    }
    sgB.addEventListener('click', e => { const t = e.target.closest('button[data-v]'); if (!t) return; b = +t.dataset.v; sync(sgB, b); render(); });
    sgP.addEventListener('click', e => { const t = e.target.closest('button[data-v]'); if (!t) return; priced = t.dataset.v === '1'; sync(sgP, priced ? '1' : '0'); render(); });
    fig.querySelector('.pf-ctrl [data-a=again]').addEventListener('click', () => {
      b = D.BASE.b; priced = D.BASE.priced; sync(sgB, b); sync(sgP, priced ? '1' : '0'); render();
    });
    render();
    tables(fig);
  })();

  /* ---------- 图 2：规则里的一个月，硅谷银行的两天 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const sg = fig.querySelector('.seg[data-k="fig2-c"]');
    let k = D.COMPS[0].k;
    const w = v => (v / D.MAX * 100).toFixed(2) + '%';
    function setBar(id, v) {
      $('fig2-v-' + id).textContent = f(v);
      $('fig2-b-' + id).style.width = w(Math.min(v, D.HQLA));
      const x = $('fig2-x-' + id), g = D.gap(v);
      x.hidden = !g;
      if (g) { x.style.left = w(D.HQLA); x.style.width = w(g); x.querySelector('span').textContent = '差 ' + f(g); }
      fig.querySelector('.f2-row.' + id).classList.toggle('short', !!g);
    }
    function render() {
      const c = D.COMPS.find(x => x.k === k);
      $('fig2-mix').innerHTML = `存款 ${D.f1(D.DEP)}：` + c.parts.map(p => `${p.n} ${D.f1(p.v)} × ${p.r}%`).join('，') + `，30 天流出 <b>${f(c.out)}</b>`;
      setBar('rule', c.out); setBar('day', D.DAY); setBar('two', D.TWO);
      $('fig2-n-rule').textContent = D.gap(c.out) ? '' : '够，覆盖率约 ' + c.lcr + '%';
      $('fig2-n-day').textContent = D.gap(D.DAY) ? '' : '够';
      $('fig2-n-two').textContent = '';
      const head = c.k === 'svb'
        ? `覆盖率约 ${c.lcr}%，达标。规则假设这类存款一个月流走四成`
        : `覆盖率约 ${c.lcr}%，规则设定的那个坏月份绰绰有余`;
      const tail = `一天被提走四分之一也付得出；可若像硅谷银行那样，当天实际流出加次日预计合计 85%，要付 ${f(D.TWO)}，比高质量流动性资产多 ${f(D.gap(D.TWO))}`;
      $('fig2-res').innerHTML = head + `<small>${tail}</small>`;
    }
    sg.addEventListener('click', e => { const t = e.target.closest('button[data-v]'); if (!t) return; k = t.dataset.v; sync(sg, k); render(); });
    fig.querySelector('.pf-ctrl [data-a=again]').addEventListener('click', () => { k = D.COMPS[0].k; sync(sg, k); render(); });
    render();
    tables(fig);
  })();

  window.S0908 = { D };
})();
