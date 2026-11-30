/* S08-03 的图。数字在 data.js；不自动播放。
 * 图 1：一股 3Com 拆成两格，五步；图 2：假设的卖空例子，选高点和本钱，另算借券费；图 3：静态柱状图（页面里已经画好） */
(function () {
  'use strict';
  const D = window.S0803Data, P = D.P, usd = D.usd, usd0 = D.usd0;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig && fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const stage = fig.querySelector('.f1');
    const steps = [
      { label: '一股 3Com 是个盒子', what: '买 1 股 3Com，等于同时拿到两样东西：年内能分到的约 1.5 股 Palm，和 3Com 自己的全部业务与现金。',
        why: '3Com 只卖出了约 5% 的 Palm，其余约 95% 打算在年内分给自己的股东。', learn: '盒子的价格，至少要装得下第一格。' },
      { label: '第一格值多少', what: `Palm 上市首日收在 ${usd(P.palm)}，按比例 ${P.ratio} 计算，第一格值约 ${usd0(P.implied)}。`,
        why: `1 股 3Com 年内能分到约 ${P.ratio} 股 Palm，它们的市值由市场上 Palm 自己的价格给出。`, learn: '这一格的价值，不用估值，乘法就够了。' },
      { label: '整个盒子的价格', what: `同一天 3Com 收在 ${usd(P.com)}，比前一天的 ${usd(P.comPrev)} 还跌了。`,
        why: '3Com 在市场上整体买卖，价格由买卖双方决定。', learn: '整个盒子比里面的第一格还便宜。' },
      { label: '第二格成了负数', what: `${usd(P.com)} − ${usd0(P.implied)} ≈ ${usd0(P.stub)}：市场仿佛在说，3Com 其余的一切加起来是个很大的负数。`,
        why: '股票是有限责任的，价值最低是零，这一格不该是负数。', learn: '一个数是另一个数的一部分，部分却比整体贵。' },
      { label: '套利卡在哪里', what: '套利的做法是买 1 股 3Com，卖空约 1.5 股 Palm；等 Palm 分到手，拿它还掉借来的股票。',
        why: '卖空要先借到 Palm，借来要付借券费，出借方还能随时召回。', learn: '这笔交易的第一步不在判断，而在能不能借到、借得起、借得住。' }
    ];
    function render(i, st) {
      const s1 = st ? steps.length : i + 1;
      reveal(stage, s1, st);
      stage.querySelectorAll('[data-q]').forEach(e => { e.hidden = st || s1 >= +e.dataset.q; });
    }
    stepper(fig, { steps, render });
    tables(fig);
  })();

  /* ---------- 图 2 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const M = D.M, st = { h: 140, m: 5000, r: 0.35, t: 18 };
    const f = n => n.toFixed(1);
    const callTxt = m => '约 ' + usd(Math.round(D.call(m) * 100) / 100);

    function chart(svg, W, narrow, r) {
      const L = narrow ? 42 : 58, R = W - (narrow ? 12 : 24), T = 30, B = 222, LO = 40, HI = 165;
      const y = p => B - (p - LO) / (HI - LO) * (B - T);
      const x0 = L + (R - L) * 0.08, xh = L + (R - L) * 0.5, x1 = R - (R - L) * 0.08;
      const c = D.call(r.M), g = [];
      for (const p of [50, 100, 150]) g.push(`<line class="g" x1="${L}" x2="${R}" y1="${f(y(p))}" y2="${f(y(p))}"/><text class="ax" x="${L - 8}" y="${f(y(p) + 4)}" text-anchor="end">$${p}</text>`);
      // 追缴价
      g.push(`<line class="cl" x1="${L}" x2="${R}" y1="${f(y(c))}" y2="${f(y(c))}"/><text class="clt" x="${R}" y="${f(y(c) + (c > 140 && r.H >= 140 ? 16 : -7))}" text-anchor="end">追缴价 ${callTxt(r.M)}</text>`);
      // 价格路径
      g.push(`<polyline class="pl" points="${f(x0)},${f(y(M.S0))} ${f(xh)},${f(y(r.H))} ${f(x1)},${f(y(M.END))}"/>`);
      if (r.H > c) {
        const a = (c - M.S0) / (r.H - M.S0), b = (r.H - c) / (r.H - M.END);
        g.push(`<polyline class="hot" points="${f(x0 + a * (xh - x0))},${f(y(c))} ${f(xh)},${f(y(r.H))} ${f(xh + b * (x1 - xh))},${f(y(c))}"/>`);
      }
      [[x0, M.S0, '卖空 $' + M.S0, 'start'], [xh, r.H, '高点 $' + r.H, 'middle'], [x1, M.END, '终点 $' + M.END, 'end']].forEach(([px, p, t, an], k) => {
        g.push(`<circle class="pt${k === 1 ? ' hi' : ''}" cx="${f(px)}" cy="${f(y(p))}" r="${k === 1 ? 6.5 : 5}"/>`);
        const ty = k === 1 ? y(p) - 12 : y(p) + 22;
        g.push(`<text class="pv" x="${f(k === 0 ? px - 4 : k === 2 ? px + 4 : narrow ? px : px - 10)}" y="${f(ty)}" text-anchor="${k === 1 && !narrow ? 'end' : an}">${t}</text>`);
      });
      const note = r.k ? `被迫买回 ${r.k} 股` : '没被追缴';
      if (!narrow) g.push(`<text class="${r.k ? 'kt' : 'kt ok'}" x="${f(xh + 12)}" y="${f(y(r.H) - 12)}">${note}</text>`);
      svg.innerHTML = g.join('');
    }

    function say(r) {
      const head = `高点 $${r.H}，自己交 ${usd0(r.M)}：`;
      if (r.k === 0 && r.M === M.CAPS[1]) return head + `追缴价抬到${callTxt(r.M)}，四条路径都撑得过去，都赚 ${usd0(D.GROSS)}。代价是回报率从 100% 降到 50%`;
      if (r.k === 0) return head + `高点没碰到追缴价${callTxt(r.M)}，仓位一直留到 $${M.END}，赚 ${usd0(r.pnl)}，赚了一倍`;
      if (r.k === M.N) return head + `仓位在 $${r.H} 全部被买回，账户归零，自己交的 ${usd0(r.M)} 赔光了`;
      return head + `被迫买回 ${r.k} 股，等价格跌到 $${M.END}，手里只剩 ${r.left} 股。最后账户 ${usd0(r.final)}，` + (r.pnl < 0 ? `亏 ${usd0(-r.pnl)}：看对了方向，也看对了终点，还是亏了钱` : `只赚 ${usd0(r.pnl)}`);
    }

    function draw() {
      const r = D.run(st.m, st.h);
      chart($('fig2-w'), 600, false, r);
      chart($('fig2-n'), 340, true, r);
      $('fig2-k').textContent = r.k + ' 股';
      $('fig2-left').textContent = r.left + ' 股';
      $('fig2-fin').textContent = usd0(r.final);
      $('fig2-pnl').textContent = D.sgn(r.pnl);
      $('fig2-say').textContent = say(r);
      const fee = D.fee(st.r, st.t), max = D.fee(M.RATES[1], M.MONTHS[2]);
      $('fig2-bar').style.width = (fee / max * 100).toFixed(2) + '%';
      $('fig2-bar').classList.toggle('over', fee > D.GROSS);
      const pct = Math.round(st.r * 100) + '%';
      $('fig2-fee').textContent = `年费率 ${pct}，等 ${st.t} 个月：借券费 ${usd0(fee)}` +
        (fee > D.GROSS ? `，比全部毛利 ${usd0(D.GROSS)} 还多。大约等到 17 个月，费用就把利润吃光了` : st.r === M.RATES[0] && st.t === 18 ? '，不伤筋骨' : '');
    }

    [['fig2-h', 'h'], ['fig2-m', 'm'], ['fig2-rate', 'r'], ['fig2-mon', 't']].forEach(([id, k]) => {
      const box = $(id);
      box.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        st[k] = +b.dataset.v;
        box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        draw();
      });
    });
    draw();
    tables(fig);
  })();

  /* ---------- 图 3：静态 ---------- */
  tables($('fig3'));

  window.S0803 = { D };
})();
