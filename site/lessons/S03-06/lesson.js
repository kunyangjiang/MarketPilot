/* S03-06 的图。数字在 data.js；不自动播放。
 * 图 1：两组按钮，只有四种组合；图 2：分步图，六步；图 3、图 4：静态图（在页面里直接写好） */
(function () {
  'use strict';
  const D = window.S0306Data, usd = D.usd, px = D.px;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const f1 = v => v.toFixed(1);

  /* 按钮组：点按或用左右键切换，aria-pressed 标出当前选中 */
  function seg(group, pick) {
    const bs = [...group.querySelectorAll('button[data-k]')];
    const set = k => { bs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k))); pick(k); };
    group.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) set(b.dataset.k); });
    group.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const i = bs.indexOf(document.activeElement); if (i < 0) return;
      const j = (i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length;
      e.preventDefault(); bs[j].focus(); set(bs[j].dataset.k);
    });
    return set;
  }
  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：农户的两个秋天 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    let sc = 'down', hg = true;
    const all = ['down', 'up'].flatMap(s => [true, false].map(h => D.hedge(s, h)));
    const MIN = Math.min(0, ...all.map(r => r.futPL)), MAX = Math.max(...all.map(r => r.tot), ...all.map(r => r.sale));
    const pct = v => (v - MIN) / (MAX - MIN) * 100;
    function bar(row, v, hl) {
      const b = row.querySelector('.b'), z = row.querySelector('.z');
      z.style.left = pct(0) + '%';
      b.style.left = pct(Math.min(0, v)) + '%';
      b.style.width = (pct(Math.abs(v)) - pct(0)) + '%';
      b.classList.toggle('neg', v < 0);
      b.classList.toggle('hl', !!hl);
      row.querySelector('.bv').textContent = v === 0 ? '$0' : usd(v, row.dataset.r === 'fut');
      row.classList.toggle('nil', v === 0);
    }
    function draw() {
      const r = D.hedge(sc, hg);
      $('fig1-px').innerHTML = '秋天：12 月期货 <b>' + px(r.fut) + '</b>　本地收购价 <b>' + px(r.cash) + '</b>';
      const rows = fig.querySelectorAll('.br');
      bar(rows[0], r.sale); bar(rows[1], r.futPL); bar(rows[2], r.tot, hg);
      $('fig1-per').innerHTML = (hg ? '套保：' : '不套保：') + '相当于每蒲式耳 <b' + (hg ? ' class="hl"' : '') + '>' + px(r.per) + '</b>' + (hg ? '，涨跌都一样' : '，随价格摆动');
      $('fig1-out').textContent = (sc === 'down' ? '价格跌了' : '价格涨了') + '，' + (hg ? '套保' : '不套保') + '：卖粮 ' + usd(r.sale) + '，期货 ' + usd(r.futPL, true) + '，合计 ' + usd(r.tot) + '，每蒲式耳 ' + px(r.per);
    }
    seg($('fig1-sc'), k => { sc = k; draw(); });
    seg($('fig1-hg'), k => { hg = k === '1'; draw(); });
    draw();
    tables(fig);
  })();

  /* ---------- 图 2：一个期货账户的五天 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const days = D.days, n = days.length;
    const dn = i => i === 0 ? '买入' : '第 ' + i + ' 天';

    /* 结算价折线 */
    function price(svg, upto, cur) {
      const L = 44, R = 270, T = 26, B = 160, LO = 57.5, HI = 61.5;
      const x = i => L + i * (R - L) / (n - 1), y = v => B - (v - LO) / (HI - LO) * (B - T);
      const g = [];
      for (const v of [58, 59, 60, 61]) g.push(`<line class="g" x1="${L - 12}" x2="${R + 10}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="ax" x="${L - 16}" y="${f1(y(v) + 4)}" text-anchor="end">$${v}</text>`);
      g.push(`<polyline class="pl" points="${days.slice(0, upto + 1).map((r, i) => f1(x(i)) + ',' + f1(y(r.p))).join(' ')}"/>`);
      days.forEach((r, i) => {
        g.push(`<text class="xl${i === cur ? ' on' : ''}" x="${f1(x(i))}" y="${B + 30}" text-anchor="middle">${dn(i)}</text>`);
        if (i > upto) return;
        const up = i === 0 || r.p > days[i - 1].p;
        g.push(`<circle class="pt${i === cur ? ' cur' : ''}" cx="${f1(x(i))}" cy="${f1(y(r.p))}" r="${i === cur ? 6.5 : 4.5}"/>`);
        g.push(`<text class="pv${i === cur ? ' on' : ''}" x="${f1(x(i) - (i === 0 ? 8 : 0))}" y="${f1(up ? y(r.p) - 12 : y(r.p) + 22)}" text-anchor="${i === 0 ? 'start' : 'middle'}">${px(r.p)}</text>`);
      });
      svg.innerHTML = g.join('');
    }
    /* 账户余额柱子 + 维持线、初始线 + 每天的变动保证金 */
    function balance(svg, upto, cur) {
      const L = 6, R = 310, T = 34, B = 196, MAX = 8000;
      const cw = (R - L) / n, bw = cw - 12, y = v => B - v / MAX * (B - T);
      const g = [];
      g.push(`<line class="base" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`);
      days.forEach((r, i) => {
        const x0 = L + i * cw + 6, cx = x0 + bw / 2;
        g.push(`<text class="xl${i === cur ? ' on' : ''}" x="${f1(cx)}" y="${B + 18}" text-anchor="middle">${i === 0 ? '买入' : i}</text>`);
        if (i > upto) return;
        if (i === cur) g.push(`<rect class="curbg" x="${f1(x0 - 4)}" y="${T - 22}" width="${f1(bw + 8)}" height="${B - T + 22}" rx="6"/>`);
        g.push(`<rect class="bb" x="${f1(x0)}" y="${f1(y(r.pre))}" width="${f1(bw)}" height="${f1(B - y(r.pre))}" rx="2"/>`);
        if (r.call) g.push(`<rect class="topup" x="${f1(x0)}" y="${f1(y(r.bal))}" width="${f1(bw)}" height="${f1(y(r.pre) - y(r.bal))}" rx="2"/>`);
        g.push(`<text class="bvl" x="${f1(cx)}" y="${f1(y(r.bal) - 7)}" text-anchor="middle">${usd(r.bal).replace('$', '')}</text>`);
        if (r.vm !== null) g.push(`<text class="vm${r.vm < 0 ? ' out' : ''}" x="${f1(cx)}" y="${B + 38}" text-anchor="middle">${(r.vm < 0 ? '−' : '+') + Math.abs(r.vm).toLocaleString('en-US')}</text>`);
        if (r.call) g.push(`<text class="call" x="${f1(cx)}" y="${B + 58}" text-anchor="middle">补 ${Math.abs(r.call).toLocaleString('en-US')}</text>`);
      });
      // 两条线画在柱子上面
      g.push(`<line class="im" x1="${L}" x2="${R}" y1="${f1(y(D.IM))}" y2="${f1(y(D.IM))}"/><text class="lnl" x="${R + 6}" y="${f1(y(D.IM) - 2)}">初始 ${D.IM.toLocaleString('en-US')}</text>`);
      g.push(`<line class="mm" x1="${L}" x2="${R}" y1="${f1(y(D.MM))}" y2="${f1(y(D.MM))}"/><text class="lnl mmt" x="${R + 6}" y="${f1(y(D.MM) + 12)}">维持 ${D.MM.toLocaleString('en-US')}</text>`);
      g.push(`<text class="rowk" x="${R + 6}" y="${B + 38}">变动</text>`);
      svg.innerHTML = g.join('');
    }

    const steps = days.map((r, i) => {
      if (i === 0) return { label: '买入', what: `炼油厂买入 1 份原油期货，${D.SIZE.toLocaleString('en-US')} 桶，${px(r.p)}，合约价值 ${usd(r.p * D.SIZE)}；账户里放进初始保证金 ${usd(D.IM)}。`, why: '买入的那一刻没有货物换手，也没有人付货款，这笔钱是履约的押金。', learn: `柱子落在实线（初始 ${usd(D.IM)}）上；虚线是维持保证金 ${usd(D.MM)}。` };
      const dir = r.vm > 0 ? '涨' : '跌', calc = `× ${D.SIZE.toLocaleString('en-US')} 桶 = ${usd(r.vm, true)}`;
      const base = { label: dn(i), what: `结算价 ${px(r.p)}，比前一天${dir} ${px(Math.abs(r.d))}，${calc}，余额 ${usd(r.pre)}。` };
      if (r.call) return Object.assign(base, { what: base.what.replace(/。$/, '') + `，低于 ${usd(D.MM)}，补 ${usd(r.call)}，回到 ${usd(r.bal)}。`, why: '余额跌破维持保证金，经纪商发出保证金追缴；补的标准是回到初始水平，不是只回到维持线。', learn: `到这一天，一共放进去 ${usd(r.dep)}。` });
      if (i === n - 1) return Object.assign(base, { why: `五天的变动保证金加起来是 ${usd(D.vmSum)}，正好等于（${px(r.p)} − ${px(D.P0)}）× ${D.SIZE.toLocaleString('en-US')} 桶。`, learn: `放进 ${usd(r.dep)}，剩下 ${usd(r.bal)}，差额也是 ${usd(r.dep - r.bal)}：逐日盯市不改变最后的盈亏，只是把它拆成每天一小笔。` });
      if (r.vm > 0) return Object.assign(base, { why: `赚的 ${usd(r.vm)} 经过清算所，当天从卖方的账户转进来。`, learn: '盈亏不等到期，每个交易日都结清一次。' });
      return Object.assign(base, { why: `亏的 ${usd(-r.vm)} 当天从账户里扣走，经过清算所转给卖方。`, learn: `余额仍高于维持保证金 ${usd(D.MM)}，不用补钱。` });
    });

    const sum = $('fig2-sum');
    stepper(fig, {
      first: 1,
      steps,
      render(i, st) {
        const k = st ? n - 1 : i, cur = st ? -1 : i;
        price($('fig2-p'), k, cur);
        balance($('fig2-b'), k, cur);
        sum.hidden = k !== n - 1;
      }
    });
    tables(fig);
  })();

  /* ---------- 图 3、图 4：静态图，只需在减少动态效果或打印时展开表格 ---------- */
  ['fig3', 'fig4'].forEach(id => { if ($(id)) tables($(id)); });

  window.S0306 = { D };
})();
