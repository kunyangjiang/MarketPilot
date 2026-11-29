/* S05-03 的图。数字在 data.js；不自动播放。
 * 图 1：分步图（3 步），两根方差柱；图 2：按钮切换 beta，证券市场线；图 3：分步图（2 步），论文报告的预测与实际。
 * 每张图画宽、窄两份 SVG，CSS 按屏幕宽度只显示一份 */
(function () {
  'use strict';
  const D = window.S0503Data, num = D.num, pct = D.pct;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const t = (x, y, s, cls, anc) => '<text x="' + (+x).toFixed(1) + '" y="' + (+y).toFixed(1) + '"' + (cls ? ' class="' + cls + '"' : '') + (anc ? ' text-anchor="' + anc + '"' : '') + '>' + s + '</text>';
  const rect = (x, y, w, h, cls) => '<rect class="' + cls + '" x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '"/>';
  const line = (x1, y1, x2, y2, cls) => '<line class="' + cls + '" x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>';

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：同样 30%，拆开不一样 ---------- */
  (function () {
    const el = $('fig1'); if (!el) return;
    const [NL, CS] = D.STOCKS;
    const steps = [
      { label: '拆开方差', what: `北岭电池的 ${D.V} 里，跟着市场的部分是 ${num(NL.sys)}，自己的部分是 ${num(NL.own)}；超市股反过来，跟着市场的只有 ${num(CS.sys)}，自己的有 ${num(CS.own)}。`,
        why: `跟着市场的部分 = beta² × 市场的方差 ${D.VM}。自己的部分换成波动率，约 ${NL.ownVol.toFixed(2)}% 和约 ${CS.ownVol.toFixed(2)}%。`, learn: '两只股票晃得一样厉害，晃的来源却很不一样。' },
      { label: '持有很多只股票之后', what: '把两只股票放进一个几百只股票的组合：浅色段缩到几乎为零，深色段不动。',
        why: '各家公司自己的涨跌，在组合里互相抵消（上一课）。', learn: `在持有市场组合的人眼里，还算风险的只有深色段：北岭电池 ${num(NL.sys)}，超市股 ${num(CS.sys)}。` },
      { label: '标出 beta', what: `北岭电池 β = ${num(NL.b)}，与市场的相关系数约 ${NL.rho.toFixed(2)}；超市股 β = ${num(CS.b)}，约 ${CS.rho.toFixed(2)}。`,
        why: `深色段就是 beta² × ${D.VM}：beta 越大，深色段越高。`, learn: '按 CAPM，北岭电池的风险比超市股大得多，尽管两只股票的波动率一样。' }
    ];
    const TTL = ['总方差 ' + D.V + '，拆成两段', '持有很多只股票之后', '持有很多只股票之后 · 各自的 beta'];

    function draw(svg, W, narrow, s) {
      const H = 340, T = 40, B = 250, k = (B - T) / D.V;
      const bw = narrow ? 104 : 130, cx = narrow ? [92, 248] : [W * 0.3, W * 0.7];
      const fs = narrow ? 12.5 : 13.5;
      const g = [line(narrow ? 14 : 40, B, W - (narrow ? 14 : 40), B, 'base')];
      D.STOCKS.forEach((st, i) => {
        const x = cx[i] - bw / 2, hs = st.sys * k, ho = st.own * k, ys = B - hs, yo = ys - ho;
        // 自己的部分：第 1 步是浅色段；第 2 步起只剩一条细线，原位置留虚线框
        if (s === 0) g.push(rect(x, yo, bw, ho, 'own'));
        else { g.push(rect(x, yo, bw, ho, 'gone')); g.push(rect(x, ys - 3, bw, 3, 'own')); }
        g.push(rect(x, ys, bw, hs, 'sys'));
        // 段内文字：段够高写两行，否则写一行短名
        const seg = (y0, h, name, shortName, v, cls) => {
          if (h >= 46) { g.push(t(cx[i], y0 + h / 2 - 3, name, cls, 'middle')); g.push(t(cx[i], y0 + h / 2 + fs + 1, v, cls + ' v', 'middle')); }
          else g.push(t(cx[i], y0 + h / 2 + fs * 0.36, shortName + ' ' + v, cls + ' v', 'middle'));
        };
        seg(ys, hs, '跟着市场', narrow ? '市场' : '跟着市场', num(st.sys), 'ts');
        if (s === 0) seg(yo, ho, '自己的', narrow ? '自己' : '自己的', num(st.own), 'to');
        else g.push(t(cx[i], yo + Math.min(ho, 60) / 2 + fs * 0.36, '分散掉了', 'tg', 'middle'));
        g.push(t(cx[i], T - 12, s === 0 ? `${D.V}（波动率 ${D.S}%）` : `原来 ${D.V}`, s === 0 ? 'top' : 'top dim', 'middle'));
        g.push(t(cx[i], B + 24, st.name, 'nm', 'middle'));
        if (s >= 2) {
          g.push(t(cx[i], B + 50, 'β = ' + num(st.b), 'bt' + (isStatic() ? '' : ' cur'), 'middle'));
          g.push(t(cx[i], B + 74, '相关系数 约 ' + st.rho.toFixed(2), 'rh', 'middle'));
        }
      });
      svg.innerHTML = g.join('');
    }
    function sr(s) {
      return D.STOCKS.map(st => `${st.name}：总方差 ${D.V}，跟着市场 ${num(st.sys)}，自己的 ${num(st.own)}` + (s >= 1 ? '（在组合里分散掉了）' : '') + (s >= 2 ? `，β = ${num(st.b)}，与市场的相关系数约 ${st.rho.toFixed(2)}` : '')).join('；');
    }
    stepper(el, {
      steps,
      render(i) {
        $('fig1-ttl').textContent = TTL[i];
        draw($('fig1-w'), 600, false, i);
        draw($('fig1-n'), 340, true, i);
        $('fig1-sr').textContent = sr(i);
      }
    });
    tables(el);
  })();

  /* ---------- 图 2：证券市场线 ---------- */
  function radios(group, onPick) {
    const bs = [...group.querySelectorAll('button')];
    function pick(i, focus) {
      bs.forEach((b, j) => { b.setAttribute('aria-checked', String(i === j)); b.tabIndex = i === j ? 0 : -1; });
      if (focus) bs[i].focus();
      onPick(+bs[i].dataset.b);
    }
    bs.forEach((b, i) => b.addEventListener('click', () => pick(i)));
    group.addEventListener('keydown', e => {
      const i = bs.indexOf(document.activeElement); if (i < 0) return;
      let k = -1;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') k = (i + 1) % bs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') k = (i + bs.length - 1) % bs.length;
      else if (e.key === 'Home') k = 0; else if (e.key === 'End') k = bs.length - 1;
      if (k >= 0) { e.preventDefault(); pick(k, true); }
    });
    return pick;
  }
  (function () {
    const el = $('fig2'); if (!el) return;
    const NAME = { 0: '股票甲：期望回报 = 无风险利率', 0.5: '超市股', 1: '市场组合', 1.4: '北岭电池' };
    const VOL = { 0.5: true, 1.4: true };
    const YMAX = 15;
    function draw(svg, W, H, narrow, sel) {
      const L = narrow ? 40 : 58, R = W - (narrow ? 14 : 24), T = narrow ? 30 : 40, B = H - (narrow ? 42 : 44);
      const xs = b => L + b / 2 * (R - L), ys = y => B - y / YMAX * (B - T);
      const g = [];
      [0, 5, 10, 15].forEach(v => { g.push(line(L, ys(v), R, ys(v), v ? 'grid' : 'ax')); g.push(t(L - 8, ys(v) + 4, v + '%', 'tk', 'end')); });
      [0, 0.5, 1, 1.5, 2].forEach(b => g.push(t(xs(b), B + 20, num(b), 'tk', 'middle')));
      g.push(line(L, T - 6, L, B, 'ax'));
      g.push(t(L, T - 16, '期望回报', 'axl', 'start'));
      g.push(t(R, B + 38, 'beta', 'axl', 'end'));
      if (!narrow) g.push(t(L, B + 38, `无风险利率 ${D.RF}%，市场风险溢价 ${D.MRP}%（假设）`, 'nt', 'start'));
      g.push(line(xs(0), ys(D.capm(0)), xs(2), ys(D.capm(2)), 'sml'));
      // 选中点的虚线引导
      const sx = xs(sel), sy = ys(D.capm(sel));
      g.push(line(sx, sy, sx, B, 'guide')); g.push(line(L, sy, sx, sy, 'guide'));
      D.BETAS.forEach(b => {
        const x = xs(b), y = ys(D.capm(b));
        if (b === sel) return;
        g.push('<circle class="pt" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4.5"/>');
        if (!narrow && NAME[b] && b !== 0 && b !== 1) g.push(t(x + 10, y + 20, NAME[b], 'pn', 'start'));
      });
      g.push('<circle class="now" cx="' + sx.toFixed(1) + '" cy="' + sy.toFixed(1) + '" r="8"/>');
      // 选中点的标签：β = 0 放在右下（线的下方），其余放在左上（线的上方）
      const v = pct(D.capm(sel));
      if (sel === 0) {
        g.push(t(sx + 14, sy + 26, v + (narrow ? '' : '　' + NAME[0]), 'pv', 'start'));
      } else {
        const nm = narrow ? '' : (NAME[sel] ? NAME[sel] + ' ' : '');
        g.push(t(sx - 14, sy - (VOL[sel] && !narrow ? 28 : 12), nm + v, 'pv', 'end'));
        if (VOL[sel] && !narrow) g.push(t(sx - 14, sy - 10, '波动率 30%', 'pvs', 'end'));
      }
      svg.innerHTML = g.join('');
    }
    function show(b) {
      draw($('fig2-w'), 640, 340, false, b);
      draw($('fig2-n'), 340, 280, true, b);
      const nm = { 0: '股票甲，涨跌和市场无关', 0.5: '超市股，波动率 30%', 1: '市场组合', 1.4: '北岭电池，波动率 30%' }[b];
      $('fig2-out').innerHTML = `<b>beta ${num(b)}　期望回报 ${pct(D.capm(b))}</b>　${D.RF}% + ${num(b)} × ${D.MRP}% = ${pct(D.capm(b))}` + (nm ? ' · ' + nm : '');
    }
    const group = $('fig2-seg');
    const pick = radios(group, show);
    pick(D.BETAS.indexOf(1));
    tables(el);
  })();

  /* ---------- 图 3：模型说的，和数据里的 ---------- */
  (function () {
    const el = $('fig3'); if (!el) return;
    const [FB, FM] = D.FF;
    const steps = [
      { label: '按 beta 分组，1928—2003 年', what: `beta 最低的一组，CAPM 预测每年 ${pct(FB.groups[0].pred, 1)}，实际 ${pct(FB.groups[0].act, 1)}；beta 最高的一组，预测 ${pct(FB.groups[1].pred, 1)}，实际 ${pct(FB.groups[1].act, 1)}。`,
        why: '把 beta 相近的股票放在一组，beta 估得准一些。', learn: '低 beta 的组多赚了将近 3 个百分点，高 beta 的组少赚了约 3 个百分点：这条线比证券市场线平。' },
      { label: '按账面市值比分组，1963—2003 年', what: `账面市值比最低的一组，预测 ${pct(FM.groups[0].pred, 1)}，实际 ${pct(FM.groups[0].act, 1)}；最高的一组，预测 ${pct(FM.groups[1].pred, 1)}，实际 ${pct(FM.groups[1].act, 1)}。`,
        why: `两组的 beta 是 ${num(FM.groups[0].beta)} 和 ${num(FM.groups[1].beta)}，CAPM 给出的预测几乎一样。`, learn: `实际的平均回报差了 ${num(FM.groups[1].act - FM.groups[0].act, 1)} 个百分点，beta 解释不了。` }
    ];
    const SAY = ['低 beta 赚得比预测多，高 beta 赚得比预测少', `beta 几乎一样，平均回报差了 ${num(FM.groups[1].act - FM.groups[0].act, 1)} 个百分点`];
    function draw(svg, W, narrow, f) {
      const H = 320, L = narrow ? 38 : 52, R = W - 10, T = 30, B = 240;
      const ys = v => B - v / D.YMAX * (B - T);
      const g = [];
      [0, 6, 12, 18].forEach(v => { g.push(line(L, ys(v), R, ys(v), v ? 'grid' : 'ax')); g.push(t(L - 8, ys(v) + 4, v + '%', 'tk', 'end')); });
      const gw = (R - L) / 2, bw = narrow ? 46 : 72, gap = narrow ? 8 : 14;
      f.groups.forEach((gr, i) => {
        const c = L + gw * (i + 0.5);
        [['pred', gr.pred, '预测'], ['act', gr.act, '实际']].forEach(([cls, v, lab], j) => {
          const x = c + (j ? gap / 2 : -gap / 2 - bw);
          g.push(rect(x, ys(v), bw, B - ys(v), cls));
          g.push(t(x + bw / 2, ys(v) - 8, pct(v, 1), 'bv ' + cls, 'middle'));
          g.push(t(x + bw / 2, B + 17, lab, 'bl', 'middle'));
        });
        g.push(t(c, B + 42, gr.short, 'gn', 'middle'));
        if (gr.beta) g.push(t(c, B + 62, 'β ' + num(gr.beta), 'gb', 'middle'));
      });
      svg.innerHTML = g.join('');
    }
    stepper(el, {
      steps,
      render(i) {
        const f = D.FF[i];
        $('fig3-ttl').textContent = f.title + ' · ' + f.span;
        $('fig3-say').textContent = SAY[i];
        draw($('fig3-w'), 640, false, f);
        draw($('fig3-n'), 340, true, f);
        $('fig3-sr').textContent = f.title + '，' + f.span + '：' + f.groups.map(g => `${g.name}${g.beta ? '（β ' + num(g.beta) + '）' : ''}，CAPM 预测 ${pct(g.pred, 1)}，实际 ${pct(g.act, 1)}`).join('；');
      }
    });
    tables(el);
  })();

  window.S0503 = { D };
})();
