/* S03-01 的图。数字在 data.js；不自动播放。
 * 图 1：公司价值滑块（横条 / 折线两种看法）；图 2：特别股息与股票回购，分 6 步；图 3：静态表 */
(function () {
  'use strict';
  const D = window.S0301Data, { usd, yi, wan, pct, ratio } = D;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const f1 = v => v.toFixed(1);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  const hatch = id => `<defs><pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="hb"/><line x1="0" y1="0" x2="0" y2="7" class="hl"/></pattern></defs>`;

  /* ---------- 图 1：公司价值怎样切 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const rng = $('fig1-v'), tg = $('fig1-tg'), seg = $('fig1-seg');
    const DEBT = D.DEBT / D.Y, MAX = D.VMAX;

    /* 横条：长度 = 公司价值；先填债权人（最多 3 亿），再填股东 */
    function bar(svg, W, narrow, v, r) {
      const L = narrow ? 8 : 14, R = W - L, Y = narrow ? 34 : 30, H = narrow ? 34 : 34;
      const x = a => L + a / MAX * (R - L);
      const d = r.debt / D.Y, e = r.eq / D.Y, pid = svg.id + '-h';
      const g = [hatch(pid)];
      g.push(`<rect class="trk" x="${L}" y="${Y}" width="${f1(R - L)}" height="${H}" rx="4"/>`);
      if (d > 0) g.push(`<rect class="db" x="${L}" y="${Y}" width="${f1(x(d) - L)}" height="${H}" fill="url(#${pid})"/>`);
      if (e > 0) g.push(`<rect class="eq" x="${f1(x(DEBT))}" y="${Y}" width="${f1(x(v) - x(DEBT))}" height="${H}"/>`);
      // 段内标签：放得下才放在条里
      const lab = (cls, a, b, t1, t2) => {
        const w = x(b) - x(a), cx = (x(a) + x(b)) / 2;
        if (w >= (narrow ? 64 : 92)) g.push(`<text class="${cls}" x="${f1(cx)}" y="${Y + 15}" text-anchor="middle">${t1}</text><text class="${cls} v" x="${f1(cx)}" y="${Y + 29}" text-anchor="middle">${t2}</text>`);
        else if (w > 0) g.push(`<text class="${cls} out" x="${f1(cx)}" y="${Y - 8}" text-anchor="middle">${t1} ${t2}</text>`);
      };
      lab('tdb', 0, d, '债权人', yi(r.debt));
      if (e > 0) lab('teq', DEBT, v, '股东', yi(r.eq));
      // 3 亿处的线
      g.push(`<line class="kk" x1="${f1(x(DEBT))}" x2="${f1(x(DEBT))}" y1="${Y - (narrow ? 4 : 18)}" y2="${Y + H + 8}"/>`);
      if (!narrow) g.push(`<text class="kt" x="${f1(x(DEBT) + 6)}" y="${Y - 8}">债务 ${yi(D.DEBT)}</text>`);
      // 刻度
      const ticks = narrow ? [0, 3, 6, 9, 12] : [0, 3, 6, 9, 12];
      ticks.forEach(t => g.push(`<text class="ax" x="${f1(x(t))}" y="${Y + H + 24}" text-anchor="${t === 0 ? 'start' : t === MAX ? 'end' : 'middle'}">${t} 亿</text>`));
      g.push(`<circle class="now" cx="${f1(x(v))}" cy="${Y + H}" r="6"/>`);
      svg.innerHTML = g.join('');
    }

    /* 折线：每股价值随公司价值变化，0–3 亿贴着零，之后每 1 亿 +$10 */
    function line(svg, W, Hh, narrow, v, r) {
      const L = narrow ? 44 : 60, R = W - (narrow ? 14 : 30), T = 20, B = Hh - 46, PMAX = 90;
      const x = a => L + a / MAX * (R - L), y = p => B - p / PMAX * (B - T);
      const g = [];
      [0, 30, 60, 90].forEach(p => g.push(`<line class="gd" x1="${L}" x2="${R}" y1="${f1(y(p))}" y2="${f1(y(p))}"/><text class="ax" x="${L - 8}" y="${f1(y(p) + 4)}" text-anchor="end">$${p}</text>`));
      [0, 3, 6, 9, 12].forEach(t => g.push(`<text class="ax" x="${f1(x(t))}" y="${B + 20}" text-anchor="middle">${t} 亿</text>`));
      g.push(`<text class="axl" x="${f1((L + R) / 2)}" y="${B + 40}" text-anchor="middle">公司价值</text>`);
      g.push(`<text class="axl" x="${L}" y="${T - 6}" text-anchor="start">每股</text>`);
      g.push(`<line class="kk" x1="${f1(x(DEBT))}" x2="${f1(x(DEBT))}" y1="${T}" y2="${B}"/>`);
      g.push(`<text class="kt" x="${f1(x(DEBT) + 6)}" y="${f1(y(80))}">债务 ${yi(D.DEBT)}：拐点</text>`);
      const pm = D.liq(MAX * D.Y).ps;
      g.push(`<polyline class="pl" points="${f1(x(0))},${f1(y(0))} ${f1(x(DEBT))},${f1(y(0))} ${f1(x(MAX))},${f1(y(pm))}"/>`);
      const sl = D.Y / D.N0;
      const sa = narrow ? 5 : 6.5;
      g.push(`<text class="sl" x="${f1(x(sa) + 6)}" y="${f1(y(D.liq(sa * D.Y).ps) + 22)}" text-anchor="start">每增加 1 亿，每股 +${usd(sl)}</text>`);
      g.push(`<text class="zl" x="${f1((x(0) + x(DEBT)) / 2)}" y="${f1(y(0) - 8)}" text-anchor="middle">停在 $0</text>`);
      g.push(`<line class="gu" x1="${f1(x(v))}" x2="${f1(x(v))}" y1="${f1(y(r.ps))}" y2="${B}"/>`);
      g.push(`<circle class="now" cx="${f1(x(v))}" cy="${f1(y(r.ps))}" r="7"/>`);
      svg.innerHTML = g.join('');
    }

    function draw(announce) {
      const v = +rng.value, r = D.liq(v * D.Y);
      $('fig1-vv').textContent = yi(r.V);
      rng.setAttribute('aria-valuetext', `公司价值 ${yi(r.V)}美元，每股 ${r.ps} 美元`);
      $('fig1-d').textContent = yi(r.debt).replace(/^0 亿$/, '0');
      $('fig1-r').textContent = pct(r.rec);
      $('fig1-e').textContent = r.eq ? yi(r.eq) : '0';
      $('fig1-p').textContent = usd(r.ps);
      $('fig1-x').textContent = usd(Math.round(r.xl));
      fig.dataset.zone = v < DEBT ? 'under' : 'over';
      seg.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.v === v)));
      bar($('fig1-bw'), 640, false, v, r); bar($('fig1-bn'), 300, true, v, r);
      line($('fig1-lw'), 640, 300, false, v, r); line($('fig1-ln'), 340, 280, true, v, r);
      if (announce) $('fig1-live').textContent = `公司价值 ${yi(r.V)}：债权人拿到 ${yi(r.debt)}，收回 ${pct(r.rec)}；股东一共 ${r.eq ? yi(r.eq) : '0'}，每股 ${usd(r.ps)}，小林的 ${D.XL} 股 ${usd(Math.round(r.xl))}`;
    }
    rng.addEventListener('input', () => draw(false));
    rng.addEventListener('change', () => draw(true));
    seg.addEventListener('click', e => { const b = e.target.closest('button[data-v]'); if (!b) return; rng.value = b.dataset.v; draw(true); });
    tg.addEventListener('click', () => {
      const on = tg.getAttribute('aria-pressed') !== 'true';
      tg.setAttribute('aria-pressed', String(on));
      tg.textContent = on ? '看成横条' : '看成一条线';
      fig.querySelector('.f1-bar').hidden = on;
      fig.querySelector('.f1-line').hidden = !on;
    });
    draw(false);
    tables(fig);
  })();

  /* ---------- 图 2：特别股息与股票回购 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const xl0 = D.XL * D.P0, xlS = D.XL * D.Pdiv, xlC = D.XL * D.dps, keep = D.XL - D.sold;
    const R0 = ratio(D.XL / D.N0);
    const Q = '待算';
    /* 每一行：标签，以及第 i 步（0 起）时左右两栏的值；返回 null 表示这一行还没出现 */
    const ROWS = [
      ['公司价值', i => i < 1 ? [`${yi(D.V0)}（现金 ${yi(D.CASH)}）`, `${yi(D.V0)}（现金 ${yi(D.CASH)}）`] : [yi(D.V1), yi(D.V1)]],
      [`${wan(D.DIV)}去了哪里`, i => i < 1 ? null : [`发给所有股东，每股 ${usd(D.dps)}`, '付给卖出股票的人']],
      ['债务', () => [yi(D.DEBT), yi(D.DEBT)]],
      ['属于股东', i => i < 1 ? [yi(D.E0), yi(D.E0)] : [yi(D.E1), yi(D.E1)]],
      ['股数', i => i < 2 ? [wan(D.N0), i < 1 ? wan(D.N0) : Q] : [`仍是 ${wan(D.N0)}`, `${wan(D.N1)}（买回 ${wan(D.bbN)}）`]],
      ['每股价值', i => i < 1 ? [usd(D.P0), usd(D.P0)] : i < 3 ? [Q, Q] : [usd(D.Pdiv), usd(D.Pbb)]],
      [`小林的 ${D.XL} 股`, i => i < 1 ? [usd(xl0), usd(xl0)] : i < 4 ? [Q, Q] : [usd(xlS), usd(D.XL * D.Pbb)]],
      ['小林收到的现金', i => i < 4 ? ['0', '0'] : [usd(xlC), '0']],
      ['小林合计', i => i < 1 ? [usd(xl0), usd(xl0)] : i < 4 ? [Q, Q] : [usd(xlS + xlC), usd(D.XL * D.Pbb)]],
      ['小林的比例', i => i < 2 ? [R0, i < 1 ? R0 : Q] : i < 4 ? [R0, Q] : [R0, ratio(D.XL / D.N1)]]
    ];
    const SOLD = [
      ['股票', [`${D.XL} 股 · ${usd(xlS)}`, `${keep} 股 · ${usd(keep * D.Pbb)}`]],
      ['现金', [usd(xlC), usd(D.sold * D.BB_P)]],
      ['合计', [usd(xlS + xlC), usd(keep * D.Pbb + D.sold * D.BB_P)]],
      ['比例', [R0, ratio(keep / D.N1)]]
    ];
    const STEPS = [
      { label: '起点', what: `两栏相同：公司价值 ${yi(D.V0)}（假设其中现金 ${yi(D.CASH)}），债务 ${yi(D.DEBT)}，属于股东 ${yi(D.E0)}，${wan(D.N0)}股，每股 ${usd(D.P0)}。`, why: `小林 ${D.XL} 股值 ${usd(xl0)}，占${R0}。`, learn: '下面两栏从同一个起点出发。' },
      { label: '现金离开公司', what: `${wan(D.DIV)}现金离开公司。左栏发给所有股东，右栏付给卖出股票的人。`, why: `欠债权人的仍是 ${yi(D.DEBT)}，所以属于股东的从 ${yi(D.E0)}变成 ${yi(D.E1)}。`, learn: `两栏的公司价值都变成 ${yi(D.V1)}。` },
      { label: '股数', what: `左栏仍是 ${wan(D.N0)}股；右栏按每股 ${usd(D.BB_P)} 买回 ${wan(D.bbN)}股，剩 ${wan(D.N1)}股。`, why: '公司买回的股票不能投票，剩下的股东分的是同一块蛋糕，只是人少了。', learn: `同样少了 ${wan(D.DIV)}，一边股数不变，一边股数变少。` },
      { label: '每股价值', what: `左栏 ${yi(D.E1)} ÷ ${wan(D.N0)}股 = ${usd(D.Pdiv)}；右栏 ${yi(D.E1)} ÷ ${wan(D.N1)}股 = ${usd(D.Pbb)}。`, why: '每股价值 = 属于股东的价值 ÷ 股数。', learn: '左栏每股跌了，右栏没有跌。' },
      { label: '小林', what: `左栏：${D.XL} 股值 ${usd(xlS)}，加上收到的现金 ${usd(xlC)}，合计 ${usd(xlS + xlC)}。右栏：${D.XL} 股仍值 ${usd(D.XL * D.Pbb)}。`, why: `右栏他一股没卖，股数变少，他的比例升到${ratio(D.XL / D.N1)}。`, learn: `两栏的财富都是 ${usd(xl0)}，只是形式不同。` },
      { label: '按比例卖出', what: `右栏：如果小林按比例卖出 ${D.sold} 股给公司，得到现金 ${usd(D.sold * D.BB_P)}，剩下 ${keep} 股值 ${usd(keep * D.Pbb)}。`, why: `合计 ${usd(keep * D.Pbb + D.sold * D.BB_P)}，比例回到${ratio(keep / D.N1)}。`, learn: '两栏的数字一模一样：在这些假设下，特别股息和同额回购对股东的总财富没有区别。' }
    ];
    const tb = $('fig2-rows');
    let prev = null;

    /* 每栏两根条：公司价值（债权人斜纹 + 股东墨色 + 离开的现金虚线），股数（每格 100 万股） */
    function bars(svg, side, i) {
      const L = 4, R = 316, sc = (R - L) / (D.V0 / D.Y), pid = svg.id + '-h';
      const g = [hatch(pid)];
      const out = i >= 1, dv = D.DIV / D.Y, debt = D.DEBT / D.Y, v0 = D.V0 / D.Y;
      g.push(`<text class="bl" x="${L}" y="14">公司价值 ${yi(out ? D.V1 : D.V0)}</text>`);
      g.push(`<rect class="db" x="${L}" y="20" width="${f1(debt * sc)}" height="28" fill="url(#${pid})"/>`);
      g.push(`<rect class="eq" x="${f1(L + debt * sc)}" y="20" width="${f1((v0 - debt - (out ? dv : 0)) * sc)}" height="28"/>`);
      if (out) {
        g.push(`<rect class="gone${i === 1 ? ' cur' : ''}" x="${f1(L + (v0 - dv) * sc)}" y="20" width="${f1(dv * sc)}" height="28"/>`);
        g.push(`<text class="gt" x="${R}" y="62" text-anchor="end">${wan(D.DIV)} → ${side === 'd' ? '所有股东' : '卖出的人'}</text>`);
      }
      const n = D.N0 / (100 * D.W), cw = (R - L) / n, gone = side === 'b' && i >= 2 ? D.bbN / (100 * D.W) : 0;
      const left = (D.N0 - (gone ? D.bbN : 0));
      g.push(`<text class="bl" x="${L}" y="88">股数 ${wan(left)}</text>`);
      for (let k = 0; k < n; k++) {
        const off = k >= n - gone;
        g.push(`<rect class="sh${off ? ' gone' + (i === 2 ? ' cur' : '') : ''}" x="${f1(L + k * cw + 1)}" y="96" width="${f1(cw - 2)}" height="22" rx="2"/>`);
      }
      if (gone) g.push(`<text class="gt" x="${R}" y="88" text-anchor="end">买回 ${wan(D.bbN)}</text>`);
      svg.innerHTML = g.join('');
    }

    function render(i) {
      const cur = ROWS.map(([, f]) => f(i));
      let h = ROWS.map(([lab], k) => {
        const c = cur[k]; if (!c) return '';
        const p = prev && prev[k];
        const cls = j => (c[j] === Q ? ' q' : '') + (p && p[j] !== c[j] && c[j] !== Q ? ' chg' : !p && i > 0 ? ' chg' : '');
        return `<tr><th scope="row">${lab}</th><td class="n${cls(0)}">${c[0]}</td><td class="n${cls(1)}">${c[1]}</td></tr>`;
      }).join('');
      if (i >= 5) h += `<tr class="sub"><th scope="rowgroup" colspan="3">如果小林在回购时按比例卖出 ${D.sold} 股</th></tr>` +
        SOLD.map(([lab, c]) => `<tr class="same"><th scope="row">${lab}</th><td class="n">${c[0]}</td><td class="n">${c[1]}</td></tr>`).join('');
      tb.innerHTML = h;
      prev = cur;
      bars($('fig2-sd'), 'd', i); bars($('fig2-sb'), 'b', i);
    }
    stepper(fig, {
      steps: STEPS,
      render(i, st) { if (st) { prev = null; render(STEPS.length - 1); tb.querySelectorAll('.chg').forEach(e => e.classList.remove('chg')); } else { prev = i > 0 ? ROWS.map(([, f]) => f(i - 1)) : null; render(i); } }
    });
    tables(fig);
  })();

  window.S0301 = { D };
})();
