/* S03-05 的图。数字在 data.js；不自动播放。
 * 图 1 是静态图（在 config 里生成）；图 2：分步图，四步；图 3：三种持有方式、五个预设情景的分段条 */
(function () {
  'use strict';
  const D = window.S0305Data, pct = D.pct;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 2：一桶原油去了哪里 ---------- */
  (function () {
    const el = $('fig2'); if (!el) return;
    const O0 = '$' + D.OIL0, O1 = '$' + D.OIL1, G = '$' + D.oilGain;
    const steps = [
      { label: '投资者持有一桶原油', what: `投资者持有一桶原油，价格 ${O0}。`, why: '这桶油存在油罐里，价格牌上写着 $60。', learn: '手里只有这桶油，没有任何现金流。',
        oil: '一桶原油，存在油罐里', bill: '', ref: '还没有买油', oth: '', price: O0, on: ['inv'], off: ['oth'], flows: [] },
      { label: '炼油厂把油炼成产品', what: `炼油厂付 ${O0} 买走这桶油，炼成汽油、柴油等产品，产品卖出的总价高于 ${O0}，差额归炼油厂。`, why: '炼油厂把原油变成汽油，创造了价值；这份价值归炼油厂，也归开车加油的人。', learn: `投资者这边只剩一张 ${O0} 的付款单。`,
        oil: '油已经卖给炼油厂', bill: '付款单 ' + O0, ref: `产品卖出的总价高于 ${O0}，差额归炼油厂`, oth: '', price: O0, on: ['inv', 'ref'], off: ['oth'],
        flows: [['stock', '投资者', '炼油厂', '一桶原油', ''], ['money', '炼油厂', '投资者', O0, '付款']] },
      { label: '想买油的人多了', what: `几家炼油厂都想买油，价格牌从 ${O0} 变成 ${O1}。`, why: '想买油的人多了，价格被抬高。消费需求就是这样作用到油价上的。', learn: '消费需求先变成价格。',
        oil: '一桶原油', bill: '付款单 ' + O0, ref: `差额仍归炼油厂`, oth: '几家炼油厂也想买油，都盯着这桶油', price: O1, on: ['oth'], off: [],
        flows: [['money', '其他炼油厂', '油价', '愿意多出钱', '想买油的人多了']] },
      { label: '持有者的回报只来自价格', what: `投资者的付款单变成 ${O1}，回报是 ${O1} − ${O0} = ${G}。`, why: '炼油厂的差额仍然留在炼油厂，没有分给持有者。', learn: `持有者的回报只来自价格的变化：${G}。`,
        oil: '一桶原油', bill: '付款单 ' + O1, hl: true, ref: '差额仍留在炼油厂', oth: '几家炼油厂也想买油', price: O1, on: ['inv'], off: [],
        flows: [['money', '炼油厂', '投资者', O1, `比原来多 ${G}，这就是持有者的回报`]] }
    ];
    const stage = el.querySelector('.pf-stage'), q = s => stage.querySelector(s);
    const FK = { money: '钱', stock: '' };
    function draw(i) {
      const s = steps[i];
      q('.f2-oil').textContent = s.oil;
      const b = q('.f2-bill'); b.textContent = s.bill; b.classList.toggle('hl', !!s.hl);
      q('.ref .bx-t').textContent = s.ref;
      q('.oth .bx-t').textContent = s.oth;
      q('.f2-tag b').textContent = s.price;
      ['inv', 'ref', 'oth'].forEach(k => {
        const e = q('[data-b=' + k + ']');
        e.classList.toggle('cur', s.on.includes(k));
        e.classList.toggle('off', s.off.includes(k));
      });
      q('.f2-flows').innerHTML = s.flows.length ? s.flows.map(f =>
        '<li class="fl ' + f[0] + '"><span class="fr">' + f[1] + '</span><span class="ar"><em>' + (FK[f[0]] ? FK[f[0]] + ' ' : '') + f[3] + '</em></span><span class="to">' + f[2] + '</span>' + (f[4] ? '<small>' + f[4] + '</small>' : '') + '</li>').join('')
        : '<li class="fl none">这一步还没有东西移动</li>';
    }
    stepper(el, { steps, render(i, st) { draw(st ? steps.length - 1 : i); } });
    tables(el);
  })();

  /* ---------- 图 3：同一笔 $4,000，走哪几条路 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    let mode = 'rent', k = 0;
    const MAX = 7;   // 横轴 −7% 到 +7%
    /* 分段条：正值从零线向右堆，负值向左堆；宽屏画五个刻度，窄屏三个 */
    function bar(svg, W, narrow, s) {
      const L = narrow ? 12 : 30, R = W - L, Y = 30, H = 30, x = v => L + (v + MAX) / (2 * MAX) * (R - L), f = v => x(v).toFixed(1);
      const g = [];
      (narrow ? [-6, 0, 6] : [-6, -3, 0, 3, 6]).forEach(v => {
        g.push(`<line class="g" x1="${f(v)}" x2="${f(v)}" y1="${Y - 8}" y2="${Y + H + 8}"/><text x="${f(v)}" y="${Y + H + 26}" text-anchor="middle">${v === 0 ? '0' : (v > 0 ? '+' : '−') + Math.abs(v) + '%'}</text>`);
      });
      let pos = 0, neg = 0;
      D.SEG.forEach(([key]) => {
        const v = s[key]; if (v === null || v === 0) return;
        if (v > 0) { g.push(`<rect class="s-${key}" x="${f(pos)}" y="${Y}" width="${(x(pos + v) - x(pos)).toFixed(1)}" height="${H}"/>`); pos += v; }
        else { g.push(`<rect class="s-${key}" x="${f(neg + v)}" y="${Y}" width="${(x(neg) - x(neg + v)).toFixed(1)}" height="${H}"/>`); neg += v; }
      });
      g.push(`<line class="z" x1="${f(0)}" x2="${f(0)}" y1="${Y - 12}" y2="${Y + H + 12}"/>`);
      svg.innerHTML = g.join('');
    }
    function drawScen() {
      const m = D.modes[mode];
      $('fig3-scen').innerHTML = m.scen.length > 1 ? m.scen.map((s, i) => `<button type="button" data-i="${i}" aria-pressed="${i === k}">${s.name}</button>`).join('') : '';
      $('fig3-scen').hidden = m.scen.length < 2;
    }
    function draw() {
      const m = D.modes[mode], sc = m.scen[k], s = sc.seg, tot = D.total(s);
      $('fig3-mode').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === mode)));
      $('fig3-scen').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === k)));
      $('fig3-note').textContent = m.name + '：' + sc.name + '；' + sc.note;
      $('fig3-segs').innerHTML = D.SEG.map(([key, name]) => {
        const v = s[key];
        // 期货持有原油：现金流一栏不显示（课文另述国库券利息，不属于原油）
        if (mode === 'oil' && key === 'cf') return '<div class="none"><i class="s-cf"></i><dt>' + name + '</dt><dd>不显示</dd></div>';
        return v === null ? '<div class="none"><i class="s-' + key + '"></i><dt>' + name + '</dt><dd>没有这一项</dd></div>'
          : '<div><i class="s-' + key + '"></i><dt>' + name + (key === 'price' && mode === 'oil' ? '（现货）' : '') + '</dt><dd>' + pct(v) + '</dd></div>';
      }).join('');
      const t = $('fig3-tot'); t.textContent = pct(tot, false); t.classList.toggle('neg', tot < 0);
      $('fig3-out').textContent = m.name + '，' + sc.name + '：' + D.SEG.filter(([key]) => s[key] !== null && !(mode === 'oil' && key === 'cf')).map(([key, name]) => name + ' ' + pct(s[key])).join('，') + '，合计 ' + pct(tot, false);
      bar($('fig3-w'), 640, false, s);
      bar($('fig3-n'), 340, true, s);
    }
    $('fig3-mode').addEventListener('click', e => {
      const b = e.target.closest('button[data-m]'); if (!b) return;
      mode = b.dataset.m; k = 0; drawScen(); draw();
    });
    $('fig3-scen').addEventListener('click', e => {
      const b = e.target.closest('button[data-i]'); if (!b) return;
      k = +b.dataset.i; draw();
    });
    drawScen(); draw();
    tables(fig);
  })();

  window.S0305 = { D };
})();
