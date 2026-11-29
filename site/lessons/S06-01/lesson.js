/* S06-01 的图。数字在 data.js；不自动播放。
 * 图 1：两张日期卡逐行亮出（6 步，从 0 起）；图 2：示意折线分步（4 步）；图 3：教学模型的分步柱（4 步，从 0 起） */
(function () {
  'use strict';
  const D = window.S0601Data, usd = D.usd, pct = D.pct;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：两次降息的那一天 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const [a, b] = D.days;
    const steps = [
      { label: '两个日子', what: `2001 年，FOMC 两次把联邦基金利率的目标下调 ${D.CUT} 个百分点。`, why: '对股票来说，降息通常被看作好消息。', learn: '先猜一猜：这两天股市会朝同一个方向走吗？' },
      { label: 'FOMC 的决定', what: `${a.date}在两次例会之间宣布，降到 ${a.to}%；${b.date}在例会上，降到 ${b.to}%。`, why: '声明给出的理由都是经济走弱。', learn: `动作完全一样：都是 ${D.CUT} 个百分点。` },
      { label: '市场事先料到了吗', what: `1 月 3 日${a.exp}；3 月 20 日${b.exp}。`, why: '联邦基金期货的价格，可以读出市场事先猜的利率。', learn: '两天真正的差别，在这一行。' },
      { label: '3 个月期国债', what: `1 月 3 日${D.chg(a.b3)}；3 月 20 日只${D.chg(b.b3)}。`, why: '3 个月期收益率大致等于对未来几个月隔夜利率的平均预期，再加一点溢价。', learn: '早已料到的降息，短端利率几乎不动。' },
      { label: '10 年期国债', what: `1 月 3 日${D.chg(a.y10)}；3 月 20 日${D.chg(b.y10)}。`, why: '长期利率由对未来很多年短期利率的预期和期限溢价决定，联储只能影响，不能指定。', learn: '同一条消息，在不同期限上可以朝不同方向走。' },
      { label: '股市', what: `1 月 3 日${a.stock}；3 月 20 日${b.stock}。`, why: `3 月 20 日，不少股票投资者原本盼着降 0.75 个百分点。`, learn: '同样的降息，差别在于有没有料到。' }
    ];
    stepper(fig, {
      steps, first: 0,
      render(i, st) { reveal(fig.querySelector('.pf-stage'), i, st); }
    });
    tables(fig);
  })();

  /* ---------- 图 2：年报公布之前一年 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const B = D.BB, Y0 = 0.88, Y1 = 1.11;
    function chart(svg, W, H, narrow, upto, isLast) {
      const L = narrow ? 40 : 58, R = W - (narrow ? 8 : 18), T = 18, Bt = H - (narrow ? 44 : 48);
      const M1 = narrow ? B.AX1 + 1 : B.AX1;
      const x = m => L + (m - B.M0) / (M1 - B.M0) * (R - L), y = v => Bt - (v - Y0) / (Y1 - Y0) * (Bt - T);
      const f = v => v.toFixed(1), g = [];
      const ticks = narrow ? [0.90, 1.00, 1.10] : [0.90, 0.95, 1.00, 1.05, 1.10];
      ticks.forEach(v => g.push(`<line class="g${v === 1 ? ' one' : ''}" x1="${L}" x2="${R}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${L - 6}" y="${f(y(v) + 4)}" text-anchor="end">${v.toFixed(2)}</text>`));
      // 第 0 个月：公布月
      if (upto >= 0) g.push(`<rect class="m0" x="${f(x(-0.5))}" y="${T}" width="${f(x(0.5) - x(-0.5))}" height="${f(Bt - T)}"/>`);
      g.push(`<line class="axl" x1="${L}" x2="${R}" y1="${Bt}" y2="${Bt}"/>`);
      [-12, -9, -6, -3, 0].forEach(m => g.push(`<line class="tk" x1="${f(x(m))}" x2="${f(x(m))}" y1="${Bt}" y2="${Bt + 5}"/><text class="ax" x="${f(x(m))}" y="${Bt + 18}" text-anchor="middle">${m === 0 ? '0' : '−' + (-m)}</text>`));
      g.push(`<text class="axt" x="${f((L + R) / 2)}" y="${H - 6}" text-anchor="middle">相对于年报公布月的月份</text>`);
      if (!narrow) g.push(`<text class="axt" x="${L}" y="${T - 6}" text-anchor="start">扣掉大盘之后的累计表现</text>`);
      if (upto >= 0) g.push(`<text class="m0t" x="${f(x(0))}" y="${T + 12}" text-anchor="middle">公布月</text>`);
      // 两条线
      if (upto > B.M0) {
        const ms = []; for (let m = B.M0; m <= upto; m++) ms.push(m);
        const path = end => ms.map((m, k) => (k ? 'L' : 'M') + f(x(m)) + ' ' + f(y(D.bbPath(end, m)))).join(' ');
        g.push(`<path class="ln good" d="${path(B.good)}"/><path class="ln bad" d="${path(B.bad)}"/>`);
        const eg = D.bbPath(B.good, upto), eb = D.bbPath(B.bad, upto), ex = x(upto) + 8;
        if (upto === 0) {
          g.push(`<circle class="dt good" cx="${f(x(0))}" cy="${f(y(eg))}" r="4.5"/><circle class="dt bad" cx="${f(x(0))}" cy="${f(y(eb))}" r="4.5"/>`);
          g.push(`<text class="lb good" x="${f(ex)}" y="${f(y(eg) - 4)}">好消息组</text><text class="lv good" x="${f(ex)}" y="${f(y(eg) + 13)}">约 ${B.good.toFixed(3)}</text>`);
          g.push(`<text class="lb bad" x="${f(ex)}" y="${f(y(eb) - 4)}">坏消息组</text><text class="lv bad" x="${f(ex)}" y="${f(y(eb) + 13)}">约 ${B.bad.toFixed(3)}</text>`);
        } else {
          g.push(`<text class="lb good" x="${f(ex)}" y="${f(y(eg) + 4)}">好消息组</text><text class="lb bad" x="${f(ex)}" y="${f(y(eb) + 4)}">坏消息组</text>`);
        }
      }
      g.push(`<circle class="st" cx="${f(x(B.M0))}" cy="${f(y(1))}" r="5"/>`);
      g.push(`<text class="stt" x="${f(x(B.M0) + 8)}" y="${f(y(1) - 8)}">起点 1</text>`);
      svg.innerHTML = g.join('');
    }
    const UPTO = [B.M0, -1, 0, 0];
    const steps = [
      { label: '起点', what: '横轴是相对于年报公布月的月份，第 0 个月就是公布的那个月；从公布前第 12 个月末起，两组公司的累计表现都记为 1。', why: '把很多公司、很多年的同一类事件按公布日期对齐，才能看出共同的规律。', learn: '纵轴是扣掉大盘之后的表现，大盘带来的涨跌已经去掉了。' },
      { label: '公布之前的 11 个月', what: '好消息组几乎每个月都比大盘多涨一点，坏消息组几乎每个月都少涨一点。', why: '一年里，比年报更及时的消息一点一点到来，价格一点一点更新。', learn: '年报还没公布，两组已经分开了。' },
      { label: '公布的那个月', what: `到第 0 个月，好消息组约 ${B.good.toFixed(3)}，坏消息组约 ${B.bad.toFixed(3)}。`, why: '利润的意外和股价的方向对得上：利润这个数是有意义的。', learn: '公布这个月，两条线都没有异常的跳动。' },
      { label: '公布之前已经算进去了', what: `按两人的估算，年度利润所含的信息，${B.share}在公布月之前已经反映在价格里。`, why: '年报不是一个及时的渠道，它的大部分内容早被季度报告等更快的渠道抢先传递。', learn: '到年报公布那天，剩下能让价格动的只是最后一小截意外。' }
    ];
    stepper(fig, {
      steps,
      render(i, st) {
        const k = st ? steps.length - 1 : i;
        chart($('fig2-w'), 640, 320, false, UPTO[k]);
        chart($('fig2-n'), 340, 280, true, UPTO[k]);
        reveal(fig.querySelector('.pf-stage'), i + 1, st);
      }
    });
    tables(fig);
  })();

  /* ---------- 图 3：同一家公司，三种消息 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const C = D.cases, MAX = 120;
    const KIND = ['起点', '现金流消息', '现金流消息', '折现率消息'];
    /* 每一步两根柱：左「公司的公告」、右「要求的回报」；null 表示这一根还没出现 */
    const BARS = [[C[0].P, null], [C[1].P, null], [C[2].P, null], [C[0].P, C[3].P]];
    const NAMES = ['公司的公告', '要求的回报'];
    function chart(svg, narrow, k) {
      const g = [], f = v => v.toFixed(1), [b0, b1] = BARS[k];
      const lab = v => (Math.abs(v - Math.round(v)) < 1e-9 ? '' : '约 ') + usd(v);
      const cls = j => j === 0 ? (k === 0 || k === 3 ? 'base' : 'cf') : 'dr';
      const sub = j => (j === 0 ? (k === 3 ? '回到起点' : k === 0 ? '起点' : D.rel(b0)) : '约 ' + D.rel(b1));
      if (!narrow) {
        const L = 46, R = 350, T = 16, Bt = 250, y = v => Bt - v / MAX * (Bt - T), slot = (R - L) / 2, w = 110;
        [0, 50, 100].forEach(v => g.push(`<line class="g" x1="${L}" x2="${R}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${L - 8}" y="${f(y(v) + 4)}" text-anchor="end">$${v}</text>`));
        [b0, b1].forEach((v, j) => {
          const cx = L + slot * (j + 0.5);
          g.push(`<text class="bn" x="${f(cx)}" y="${Bt + 20}" text-anchor="middle">${NAMES[j]}</text>`);
          if (v == null) { g.push(`<rect class="ghost" x="${f(cx - w / 2)}" y="${T}" width="${w}" height="${Bt - T}" rx="4"/>`); return; }
          g.push(`<rect class="bar ${cls(j)}" x="${f(cx - w / 2)}" y="${f(y(v))}" width="${w}" height="${f(Bt - y(v))}" rx="4"/>`);
          g.push(`<text class="bv in" x="${f(cx)}" y="${f(y(v) + 28)}" text-anchor="middle">${lab(v)}</text><text class="bs2 in" x="${f(cx)}" y="${f(y(v) + 48)}" text-anchor="middle">${sub(j)}</text>`);
        });
        g.push(`<line class="ref" x1="${L}" x2="${R}" y1="${f(y(D.P0))}" y2="${f(y(D.P0))}"/>`);
        g.push(`<line class="axl" x1="${L}" x2="${R}" y1="${Bt}" y2="${Bt}"/>`);
        g.push(`<text class="reft" x="${R}" y="${Bt + 40}" text-anchor="end">${k === 2 ? `虚线：回报率降到 ${pct(D.roiStar, 1)} 时回到 ${usd(D.P0)}` : `虚线：起点 ${usd(D.P0)}`}</text>`);
      } else {
        const L = 8, R = 272, T = 8, rh = 50, x = v => L + v / MAX * (R - L);
        [b0, b1].forEach((v, j) => {
          const yy = T + j * (rh + 8);
          g.push(`<text class="bn" x="${L}" y="${yy + 12}">${NAMES[j]}</text>`);
          if (v == null) { g.push(`<rect class="ghost" x="${L}" y="${yy + 18}" width="${R - L}" height="26" rx="4"/>`); return; }
          g.push(`<rect class="bar ${cls(j)}" x="${L}" y="${yy + 18}" width="${f(x(v) - L)}" height="26" rx="4"/>`);
          g.push(`<text class="bv in" x="${f(x(v) - 8)}" y="${yy + 36}" text-anchor="end">${lab(v)}<tspan class="bs2" dx="8">${sub(j)}</tspan></text>`);
        });
        g.push(`<line class="ref" x1="${f(x(D.P0))}" x2="${f(x(D.P0))}" y1="${T + 14}" y2="${T + 2 * rh + 16}"/>`);
        g.push(`<text class="reft" x="${L}" y="${T + 2 * rh + 34}">${k === 2 ? `虚线：回报率降到 ${pct(D.roiStar, 1)} 时回到 ${usd(D.P0)}` : `虚线：起点 ${usd(D.P0)}`}</text>`);
      }
      svg.innerHTML = g.join('');
    }
    /* 三个输入：变化的那一项写出旧值 → 新值 */
    function inputs(k) {
      const c = C[k], o = C[0];
      const row = (t, v, chg) => `<div class="${chg ? 'chg' : ''}"><dt>${t}</dt><dd>${v}</dd></div>`;
      const eps = c.E1 !== o.E1, roi = c.roi !== o.roi, r = c.r !== o.r;
      $('fig3-in').innerHTML =
        row('明年每股收益', eps ? `$${o.E1.toFixed(2)} → $${c.E1.toFixed(2)}` : `$${c.E1.toFixed(2)}`, eps) +
        row('增长率', roi ? `${pct(o.g)} → ${pct(c.g, 1)}<small>再投资率 50% × 回报率 ${pct(o.roi)} → ${pct(c.roi)}</small>` : `${pct(c.g)}<small>再投资率 50% × 回报率 ${pct(c.roi)}</small>`, roi) +
        row('折现率', r ? `${pct(o.r)} → ${pct(c.r, 1)}` : pct(c.r), r);
      $('fig3-tag').textContent = KIND[k];
      $('fig3-tag').dataset.k = k === 3 ? 'dr' : k ? 'cf' : 'base';
      $('fig3-p').innerHTML = `股价 = $${c.fcf.toFixed(2)} ÷（${pct(c.r, 1)} − ${pct(c.g, 1)}）= <b>${k === 3 ? '约 ' : ''}${usd(c.P)}</b>`;
    }
    const steps = [
      { label: '起点', what: `明年每股收益 $6.00，一半拿去再投资，新投资回报率 14%，增长率 7%；折现率 10%。`, why: `明年的自由现金流是 $3.00，股价 = $3.00 ÷（10% − 7%）= ${usd(C[0].P)}。`, learn: '任何消息要改变价格，都只能改变这三个输入中的某一项。' },
      { label: '利润超出预期', what: `明年每股收益的预期从 $6.00 上调到 $6.30，多了 5%。`, why: `自由现金流变成 $3.15，股价 = $3.15 ÷ 3% = ${usd(C[1].P)}。`, learn: '这是一条现金流消息：以后能分给股东的钱变多了。' },
      { label: '新产线的回报率下调', what: `同一份公告说新产线利润率偏低，新投资回报率从 14% 下调到 13%，增长率变成 ${pct(C[2].g, 1)}。`, why: `股价 = $3.15 ÷（10% − 6.5%）= ${usd(C[2].P)}。回报率只要降到 ${pct(D.roiStar, 1)}，就抵掉了第一步的 5%。`, learn: '利润超出预期 5%，股价却跌了 10%：价格算的是整份公告带来的全部意外。' },
      { label: '折现率升到 10.5%', what: '回到起点，公司什么也没公布，只是投资者要求的折现率从 10% 升到 10.5%。', why: `未来的现金一分没变，股价 = $3.00 ÷（10.5% − 7%）≈ ${usd(C[3].P)}。`, learn: '这是一条折现率消息：钱没变，打的折扣变大了。' }
    ];
    stepper(fig, {
      steps, first: 0,
      render(i, st) {
        const k = st ? steps.length - 1 : i;
        chart($('fig3-w'), false, k); chart($('fig3-n'), true, k); inputs(k);
      }
    });
    tables(fig);
  })();

  window.S0601 = { D };
})();
