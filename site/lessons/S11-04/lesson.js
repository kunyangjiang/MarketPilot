/* S11-04 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：养老金计划和基金甲的账（3 步）；图 2：静态时间线（无脚本）；图 3：一起卖的时候（交互模型） */
(function () {
  'use strict';
  const D = window.S1104Data, F = D.F1, n0 = D.n0, n1 = D.n1;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  // 单选按钮组：点按或方向键切换
  function radios(fig, k, on) {
    const g = fig.querySelector('[aria-labelledby="' + k + '-l"]');
    const bs = [...g.querySelectorAll('button')];
    const pick = (b, focus) => {
      bs.forEach(x => { const s = x === b; x.setAttribute('aria-checked', String(s)); x.tabIndex = s ? 0 : -1; });
      if (focus) b.focus();
      on();
    };
    bs.forEach((b, i) => {
      b.addEventListener('click', () => pick(b));
      b.addEventListener('keydown', e => {
        const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        let j = i;
        do { j = (j + d + bs.length) % bs.length; } while (bs[j].disabled && j !== i);
        pick(bs[j], true);
      });
    });
    return { read: () => bs.find(b => b.getAttribute('aria-checked') === 'true').dataset.v, all: bs };
  }

  /* ---------- 图 1：养老金计划和它的 LDI 基金 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const steps = [
      { label: '起点', what: '计划欠着 400 的承诺，手里 360：增长型资产 260，基金甲的份额 100。基金甲拿这 100 再借 100，买进 200 的长期金边债券。', why: '收益率每升 1 个百分点，负债少 80，债券少 40，计划对冲了一半的利率风险，省下的钱放在增长型资产上。', learn: '基金甲杠杆 2 倍，收益率缓冲 250 个基点。' },
      { label: '收益率升 ' + F.shock + ' 个基点', what: '价格都跌 32%：负债 400 变 272，债券 200 变 136。银行押着的债券只值 68，要基金甲再交 32；基金甲的本钱只剩 36。', why: '负债的下降是现值，不能当钱用；押品的缺口要马上补。', learn: '计划整体从 360 对 400 变成 296 对 272，约 109%；基金甲却马上需要抵押品，缓冲只剩约 132 个基点。' },
      { label: '两条路', what: '要把杠杆拉回 2 倍：养老金汇来 32 的现金还掉一部分借款（债券 136，借款 68，本钱 68）；或者来不及，卖掉 64 的债券还借款（债券 72，借款 36，本钱 36）。', why: '2 倍杠杆下，卖掉的债券等于这一轮的亏损 64，补的钱只要亏损的一半。', learn: '卖的是补的两倍；卖债那条路，对冲从一半掉到四分之一多一点。' }
    ];
    stepper(fig, {
      steps, render(i, st) {
        const s = st ? 3 : i + 1;
        [['fig1-w', false], ['fig1-n', true]].forEach(([id, nar]) => { const o = D.svg1(s, nar), el = $(id); el.setAttribute('viewBox', o.vb); el.innerHTML = o.inner; });
      }
    });
    tables(fig);
  })();

  /* ---------- 图 3：一起卖的时候 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const range = $('fig3-s'), sv = $('fig3-sv'), sw = $('fig3-b');
    let rL, rP, rK;
    const SHOW = 5;
    const bar = (lab, E, buf, cls) => {
      const w = Math.max(0, Math.min(100, E));
      return '<li class="' + (cls || '') + '"><span class="f3-l">' + lab + '</span><span class="f3-tr"><i style="width:' + w.toFixed(2) + '%"></i></span><span class="f3-v">' +
        (E <= 0 ? '净值为负' : n1(E) + (buf != null ? '<small>缓冲约 ' + n0(buf) + ' 个基点</small>' : '')) + '</span></li>';
    };
    function show() {
      const L = +rL.read(), s0 = +range.value, phi = +rP.read(), back = sw.getAttribute('aria-checked') === 'true';
      const k = +rK.read();
      sv.textContent = s0 + ' 个基点';
      const r = D.sim(L, s0, phi, k, back), alone = D.sim(L, s0, phi, 0, false);
      // 净值条
      const bs = [bar('起点', 100, r.buf0)];
      bs.push(bar('先升 ' + s0 + ' 个基点后', r.shockE, r.shockE > 0 ? r.shockBuf : null, r.shockE <= 0 ? 'neg' : ''));
      r.rows.slice(0, SHOW).forEach((w, i) => bs.push(bar('第 ' + (i + 1) + ' 轮后', w.E, w.E > 0 ? w.buf : null, w.E <= 0 ? 'neg' : '')));
      if (r.rows.length > SHOW) { const w = r.rows[r.rows.length - 1]; bs.push(bar('最后（第 ' + r.rows.length + ' 轮）', w.E, w.E > 0 ? w.buf : null, w.E <= 0 ? 'neg' : 'last')); }
      $('fig3-bars').innerHTML = bs.join('');
      // 逐轮表
      const tr = [];
      r.rows.slice(0, SHOW).forEach((w, i) => tr.push('<tr><td class="n">' + (i + 1) + '</td><td class="n">' + n1(w.need) + '</td><td class="n">' + n1(w.inj) + '</td><td class="n">' + n1(w.x) + '</td><td class="n">' + n1(w.d) + '</td><td class="n">' + (w.E <= 0 ? '为负' : n1(w.E)) + '</td></tr>'));
      if (r.rows.length > SHOW) tr.push('<tr class="more"><td colspan="6">之后还有 ' + (r.rows.length - SHOW) + ' 轮，每轮越来越小</td></tr>');
      if (r.dead) tr.push('<tr class="neg"><td colspan="6">净值为负：银行收走抵押品自行出售</td></tr>');
      else if (!r.rows.length) tr.push('<tr class="more"><td colspan="6">' + (s0 === 0 ? '收益率没动，不用补也不用卖' : '') + '</td></tr>');
      if (r.rows.length && !(r.dead && r.rows.length === 0)) tr.push('<tr class="tot"><td>合计</td><td></td><td class="n">' + n1(r.inj) + '</td><td class="n">' + n1(r.sold) + '</td><td class="n">' + n1(r.extra) + '</td><td class="n">' + (r.dead ? '为负' : n1(r.E)) + '</td></tr>');
      $('fig3-rows').innerHTML = tr.join('');
      // 读数
      const fin = r.dead ? '净值为负' : r.E < 1 ? '不到 1（几乎卖光）' : n1(r.E);
      $('fig3-o1').textContent = n1(r.call);
      $('fig3-o2').textContent = r.dead && !r.rows.length ? '—' : n1(r.inj);
      $('fig3-o3').textContent = r.dead && !r.rows.length ? '—' : n1(r.sold);
      $('fig3-o4').textContent = r.dead && !r.rows.length ? '—' : n1(r.extra);
      $('fig3-o5').textContent = fin;
      $('fig3-o5').classList.toggle('bad', r.dead);
      let s;
      if (r.dead && !r.rows.length) s = '先升 ' + s0 + ' 个基点，已经超过 ' + L + ' 倍杠杆的缓冲（' + D.bufLab(L) + ' 个基点）：净值为负，银行收走抵押品自行出售，投进去的份额一文不值';
      else if (r.dead) s = '一起卖把收益率又推高了 ' + n1(r.extra) + ' 个基点，净值跌到零以下：银行收走抵押品自行出售';
      else if (s0 === 0) s = '收益率没动：不用补钱，也不用卖';
      else if (r.sold < 1e-6) s = '养老金把要补的钱全部及时补上：不用卖债，卖出也就不会推高收益率，净值 ' + n1(r.E);
      else if (back || k === 0) s = (back ? '央行兜底买入：卖出不再推高收益率。' : '卖出不推高收益率：') + '合计卖出 ' + n1(r.sold) + '，净值 ' + n1(r.E) + '，和单独算的一样';
      else s = '单独算要卖 ' + n1(alone.sold) + '，净值 ' + n1(alone.E) + '；大家一起卖，收益率又多升 ' + n1(r.extra) + ' 个基点，合计卖出 ' + n1(r.sold) + '，净值只剩 ' + fin;
      $('fig3-say').textContent = s;
    }
    rL = radios(fig, 'fig3-l', show);
    rP = radios(fig, 'fig3-p', show);
    rK = radios(fig, 'fig3-k', show);
    range.addEventListener('input', show);
    sw.addEventListener('click', () => {
      const on = sw.getAttribute('aria-checked') !== 'true';
      sw.setAttribute('aria-checked', String(on));
      sw.querySelector('span').textContent = on ? '开' : '关';
      rK.all.forEach(b => { b.disabled = on; });
      fig.querySelector('.f3-ctl').classList.toggle('backed', on);
      show();
    });
    show();
    tables(fig);
  })();
})();
