/* S10-01 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：被动份额、市场回报、赢家回报三个滑块与两个开关；图 2：一次指数纳入分步（5 步）；图 3：三种情形切换，曲线求交点 */
(function () {
  'use strict';
  const D = window.S1001Data, n1 = D.n1, num = D.num, pct = D.pct;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：把市场切成两块 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const F = D.F1, rp = $('fig1-p'), rr = $('fig1-r'), rw = $('fig1-w'), ex = $('fig1-x'), co = $('fig1-c');
    const yi = v => num(v) + ' 亿';
    const seg = (v, cls, lab) => {
      const w = v / F.MAX * 100;
      return w <= 0 ? '' : `<span class="sg1 ${cls}" style="width:${w.toFixed(2)}%">${w >= 9 ? '<i>' + lab + '</i>' : ''}</span>`;
    };
    function setV(r, txt) { $(r.id + '-v').textContent = txt; r.setAttribute('aria-valuetext', txt); }
    function show() {
      const p = +rp.value, R = +rr.value, d = +rw.value, s = D.split(p, R, d), x = ex.checked, c = co.checked;
      setV(rp, p + '%'); setV(rr, pct(R)); setV(rw, pct(s.w));
      $('fig1-wc').hidden = !x;
      const hasA = s.A > 0, hasP = s.P > 0;
      // 横条：年初与年底，同一把尺子
      $('fig1-b0').innerHTML = seg(s.P, 'ps', '被动') + (x ? seg(s.half, 'aw', '赢') + seg(s.half, 'al', '输') : seg(s.A, 'ac', '主动'));
      $('fig1-b1').innerHTML = seg(s.pEnd, 'ps', '被动') + (x ? seg(s.wEnd, 'aw', '赢') + seg(s.lEnd, 'al', '输') : seg(s.aEnd, 'ac', '主动'));
      $('fig1-t0').textContent = yi(F.M);
      $('fig1-t1').textContent = yi(s.total);
      // 账：扣成本前
      const cols = [{ h: '被动', on: hasP, a: s.P, b: s.pEnd, r: s.rP }];
      if (x) cols.push({ h: '赢的一半', on: hasA, a: s.half, b: s.wEnd, r: s.w }, { h: '输的一半', on: hasA, a: s.half, b: s.lEnd, r: s.l });
      cols.push({ h: x ? '主动合计' : '主动', on: hasA, a: s.A, b: s.aEnd, r: s.rA });
      const cell = (o, f) => `<td class="n">${o.on ? f(o) : '—'}</td>`;
      $('fig1-led').innerHTML = `<caption>扣成本前（亿美元）</caption><thead><tr><th></th>${cols.map(o => `<th>${o.h}</th>`).join('')}</tr></thead><tbody>
        <tr><td>年初</td>${cols.map(o => cell(o, o => yi(o.a))).join('')}</tr>
        <tr><td>年底</td>${cols.map(o => cell(o, o => yi(o.b))).join('')}</tr>
        <tr><td>赚了</td>${cols.map(o => cell(o, o => yi(o.b - o.a))).join('')}</tr>
        <tr class="tot"><td>回报</td>${cols.map(o => cell(o, o => pct(o.r))).join('')}</tr></tbody>`;
      // 结果
      $('fig1-lp').textContent = c ? '被动的回报（扣成本后）' : '被动的回报';
      $('fig1-la').textContent = c ? '主动的平均回报（扣成本后）' : '主动的平均回报';
      $('fig1-op').textContent = pct(c ? s.netP : s.rP);
      $('fig1-oa').textContent = hasA ? pct(c ? s.netA : s.rA) : '没有主动的钱';
      $('fig1-od').textContent = hasA ? n1(c ? s.netP - s.netA : 0) : '—';
      let say;
      if (!hasA) say = '被动的份额是 100%：所有的钱都按市场比例持有，没有主动的钱，也就没有输赢';
      else {
        say = `主动的 ${yi(s.A)}${R >= 0 ? '赚' : '亏'}了 ${yi(Math.abs(s.aEnd - s.A))}，平均 ${pct(s.rA)}，和市场一样`;
        if (!hasP) say += '：这时没有被动的钱，主动的钱就是整个市场';
        if (x) say += `；赢的一半多赚 ${yi(s.shift)}，正是输的一半少赚的 ${yi(s.shift)}`;
        if (c) say += `。扣除成本后，被动 ${pct(s.netP)}，主动平均 ${pct(s.netA)}，差 ${n1(F.cA - F.cP)} 个百分点`;
      }
      $('fig1-say').textContent = say;
    }
    [rp, rr, rw].forEach(r => r.addEventListener('input', show));
    [ex, co].forEach(b => b.addEventListener('change', show));
    show();
    tables(fig);
  })();

  /* ---------- 图 2：一次纳入，两种成交价 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const F = D.F2, px = $('fig2-px');
    const steps = [
      { label: '指数里和指数外', what: `指数的成分股合计 ${num(F.idx)} 亿美元，指数基金持有每只的 ${F.frac}%，共 ${num(F.fund)} 亿。指数外的丙有 ${num(F.shares)} 万股，股价 $${F.p0}，市值 ${num(F.cap0)} 亿美元。`, why: '指数基金只买指数里的股票，丙现在和它无关。', learn: '这时没有人需要为指数去买卖丙。' },
      { label: '公告', what: `指数公司宣布：丙两周后的生效日纳入指数。指数基金一侧，买单已经写好：生效日收盘买 ${num(F.buy)} 万股，价格不限。`, why: `生效那天收盘，基金必须持有丙的 ${F.frac}%，也就是 ${num(F.shares)} 万股 × ${F.frac}%。`, learn: '日期和数量都写在公告里，人人都知道。' },
      { label: '主动投资者先动', what: `有人在宣布后先买进丙，准备在生效日卖给指数基金；原本持有丙的人也不急着按 $${F.p0} 卖。价格一步步升到 $${F.p1}。`, why: '一笔可预见、不看价格的买单，就是别人的机会。', learn: `到生效日收盘，丙涨了 ${n1(F.up)}%，公司本身什么也没变。` },
      { label: '生效日收盘', what: `指数基金在 $${F.p1} 买进 ${num(F.buy)} 万股，付出 ${num(F.paid)} 万美元。同样这些股票，宣布之前只值 ${num(F.worth)} 万。`, why: `多出的 ${num(F.extra)} 万落进了卖给它的人口袋，他们都是夏普意义上的主动投资者。`, learn: `两种人在不同的价格上成交；这一次是基金的 ${D.n2(F.extraPct)}%。` },
      { label: '换算成一年', what: `假设一年里新纳入的公司合计相当于指数市值的 ${F.newShare}%，每一家都这样涨 ${F.rise}%：${F.newShare}% × ${F.rise}% ≈ ${D.n2(F.year)}%。`, why: '指数自己也按生效日的价格换股，基金完美地跟上了指数，成本埋在指数里。', learn: `指数基金一年多付约 ${D.n2(F.year)}%，夏普的等式在这里断开。` }
    ];
    stepper(fig, {
      steps, render(i, st) {
        reveal(fig.querySelector('.pf-stage'), i + 1, st);
        px.textContent = st || i >= 2 ? `$${F.p0} → $${F.p1}` : `$${F.p0}`;
        px.classList.toggle('up', !!(st || i >= 2));
      }
    });
    tables(fig);
  })();

  /* ---------- 图 3：被动的钱从哪里来 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const F = D.F3, seg = $('fig3-seg'), bs = [...seg.querySelectorAll('button')];
    const LAY = { w: { W: 640, H: 300, L: 50, R: 620, T: 26, fs: 1 }, n: { W: 340, H: 300, L: 40, R: 326, T: 26, fs: 0 } };
    let k = F.cases[0].k;
    const f = v => (Math.round(v * 10) / 10).toFixed(1);
    function chart(svg, lay) {
      const c = LAY[lay], B = c.H - 46, cs = F.cases.find(x => x.k === k), base = F.cases[0];
      const x = n => c.L + n / F.XMAX * (c.R - c.L), y = v => B - v / F.YMAX * (B - c.T);
      const curve = pi => {
        const p = [], full = pi / F.b, n0 = pi / (F.YMAX + F.b);
        for (let n = n0; n <= full + 1e-9; n += (full - n0) / 120) p.push(f(x(n)) + ' ' + f(y(Math.max(0, D.perHead(pi, n)))));
        p.push(f(x(Math.min(F.XMAX, full))) + ' ' + f(y(0)));
        return 'M' + p.join(' L');
      };
      const g = [];
      [0, 2, 4, 6, 8].forEach(v => g.push(`<line class="g" x1="${c.L}" x2="${c.R}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${c.L - 7}" y="${f(y(v) + 4)}" text-anchor="end">${v}</text>`));
      for (let n = 0; n <= F.XMAX; n += lay === 'w' ? 10 : 20) g.push(`<line class="tk" x1="${f(x(n))}" x2="${f(x(n))}" y1="${B}" y2="${B + 5}"/><text class="ax" x="${f(x(n))}" y="${B + 19}" text-anchor="middle">${n}</text>`);
      g.push(`<line class="axl" x1="${c.L}" x2="${c.R}" y1="${B}" y2="${B}"/>`);
      g.push(`<text class="axt" x="${c.R}" y="${c.H - 6}" text-anchor="end">知情交易者的人数</text><text class="axt" x="${c.L - 6}" y="${c.T - 10}">每人每年的研究收入（万元）</text>`);
      // 原来的曲线作对照（宽版）
      if (cs.pi !== base.pi && lay === 'w') g.push(`<path class="cv0" d="${curve(base.pi)}"/>`);
      g.push(`<path class="cv" d="${curve(cs.pi)}"/>`);
      const at = (pi, v) => pi / (F.b + v);   // 曲线上收入为 v 的人数
      // 曲线的名字：有上限竖线或窄版时放在曲线下段，否则放在上段左侧
      const low = cs.capped || lay === 'n', lm = low ? cs.pi / F.b * 0.8 : at(cs.pi, 5.5);
      const pos = low ? `x="${f(x(lm))}" y="${f(y(D.perHead(cs.pi, lm)) - 10)}" text-anchor="middle"` : `x="${f(x(lm) - 8)}" y="${f(y(5.5) + 4)}" text-anchor="end"`;
      g.push(`<text class="cvl" ${pos}>（${cs.pi} − ${F.b}n）÷ n</text>`);
      if (cs.pi !== base.pi && lay === 'w') g.push(`<text class="cv0l" x="${f(x(at(base.pi, 3.6)) + 8)}" y="${f(y(3.6) + 4)}">原来（${base.pi} − ${F.b}n）÷ n</text>`);
      // 成本线
      g.push(`<line class="cl" x1="${c.L}" x2="${c.R}" y1="${f(y(F.c))}" y2="${f(y(F.c))}"/><text class="clt" x="${c.R}" y="${f(y(F.c) - 7)}" text-anchor="end">研究成本 ${F.c} 万元</text>`);
      // 上限
      if (cs.capped) {
        g.push(`<line class="cap" x1="${f(x(cs.cap))}" x2="${f(x(cs.cap))}" y1="${c.T}" y2="${B}"/>`);
        g.push(`<text class="capt" x="${f(x(cs.cap) + 6)}" y="${c.T + 12}">${lay === 'w' ? '愿意研究的人到此为止' : '愿意研究的'}</text>`);
        if (lay === 'n') g.push(`<text class="capt" x="${f(x(cs.cap) + 6)}" y="${c.T + 31}">人到此为止</text>`);
        g.push(`<circle class="dot0" cx="${f(x(cs.free))}" cy="${f(y(F.c))}" r="5"/>`);
      }
      // 均衡点
      g.push(`<line class="dl" x1="${f(x(cs.n))}" x2="${f(x(cs.n))}" y1="${f(y(cs.f))}" y2="${B}"/><circle class="dot" cx="${f(x(cs.n))}" cy="${f(y(cs.f))}" r="7"/>`);
      g.push(`<text class="nl" x="${f(x(cs.n) + 10)}" y="${f(y(cs.f) - 10)}">${cs.n} 人${cs.capped ? '，每人 ' + n1(cs.f) + ' 万元' : ''}</text>`);
      svg.innerHTML = g.join('');
    }
    const SAY = {
      base: c => `均衡 ${c.n} 人，利润从 ${c.pi} 万元缩到 ${c.pi - F.b * c.n} 万元，价格吸收一半的信息`,
      noise: c => `只看价格的人走了，可赚的利润变少：研究的人从 ${F.cases[0].n} 位减到 ${c.n} 位，价格吸收的信息仍是 ${F.b * c.n} ÷ ${c.pi}，一半`,
      cap: c => `只剩 ${c.cap} 位愿意研究：每人分到 ${n1(c.f)} 万元，高于成本，却没有第 ${c.cap + 1} 个人进来，价格只吸收约 ${Math.round(c.abs * 100)}% 的信息`
    };
    function show() {
      const cs = F.cases.find(x => x.k === k);
      chart($('fig3-cw'), 'w'); chart($('fig3-cn'), 'n');
      bs.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === k)));
      $('fig3-n').textContent = cs.n + ' 人';
      $('fig3-f').textContent = n1(cs.f) + ' 万元';
      $('fig3-a').textContent = cs.abs === 0.5 ? '一半' : '约 ' + Math.round(cs.abs * 100) + '%';
      $('fig3-say').textContent = SAY[k](cs);
    }
    seg.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (!b) return; k = b.dataset.k; show(); });
    seg.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const i = bs.findIndex(b => b.dataset.k === k), j = (i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length;
      k = bs[j].dataset.k; show(); bs[j].focus();
    });
    show();
    tables(fig);
  })();
})();
