/* S03-07 的图。数字和绘图函数在 data.js；不自动播放。
 * 图 1：分步，画出一条盈亏线（四步）；图 2：滑块 + 两个开关，四种头寸；图 3：三个按钮 + 滑块，保险 */
(function () {
  'use strict';
  const D = window.S0307Data, m = D.m;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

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
  /* 滑块：方向键由浏览器处理；PageUp / PageDown ±big，Home / End 到两端 */
  function slider(rng, big, draw) {
    rng.addEventListener('input', draw);
    rng.addEventListener('keydown', e => {
      if (e.key !== 'PageUp' && e.key !== 'PageDown') return;
      e.preventDefault();
      rng.value = Math.max(+rng.min, Math.min(+rng.max, +rng.value + (e.key === 'PageUp' ? big : -big)));
      draw();
    });
  }
  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  const money0 = v => m(v, 0, true), money2 = v => m(v, 2, true);
  const dollar = v => m(v, 0);

  /* ---------- 图 1：画出一条盈亏线 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const P = { wide: { W: 640, H: 330, L: 58, R: 620, T: 16, B: 288 }, narrow: { W: 360, H: 350, L: 54, R: 338, T: 16, B: 308 } };
    const pay = s => Math.max(s - D.K, 0), prof = s => pay(s) - D.C;
    const BP = [0, 50, 77];
    function draw(svg, narrow, step) {
      const p = narrow ? P.narrow : P.wide;
      const lines = [];
      if (step >= 3) lines.push({ f: pay, bp: BP, cls: 'faint' });
      if (step === 2) lines.push({ f: pay, bp: BP, cls: 'pri' });
      if (step >= 3) lines.push({ f: prof, bp: BP, cls: 'pri' });
      const c = D.chart(Object.assign({}, p, {
        x0: 0, x1: 100, y0: -10, y1: 27,
        xt: narrow ? [0, 50, 100] : [0, 25, 50, 75, 100], xf: v => '$' + v,
        yt: narrow ? [-5, 0, 10, 20] : [-5, 0, 5, 10, 15, 20], yf: v => m(v, 0, true),
        lines,
        extra(x, y, n) {
          const g = [];
          g.push('<line class="vl" x1="' + n(x(50)) + '" x2="' + n(x(50)) + '" y1="' + p.T + '" y2="' + p.B + '"/>');
          g.push('<text class="lb" x="' + n(x(50) + 6) + '" y="' + n(y(-8.4)) + '">行权价 $50</text>');
          g.push('<text class="axt" x="' + (p.R) + '" y="' + (p.B + 36) + '" text-anchor="end">到期时的股价</text>');
          g.push('<text class="axt" x="4" y="' + (p.T + 4) + '">每股盈亏</text>');
          const fy = step >= 3 ? 0 : 0;
          if (step >= 2) [[60, 10], [70, 20]].forEach(([s, v]) => {
            const yy = step >= 3 ? v - D.C : v;
            g.push('<circle class="pt" cx="' + n(x(s)) + '" cy="' + n(y(yy)) + '" r="4.5"/>');
            g.push('<text class="lb" x="' + n(x(s) - 9) + '" y="' + n(y(yy) + 4) + '" text-anchor="end">$' + s + ' → ' + (step >= 3 ? m(v - D.C, 0, true) : '$' + v) + '</text>');
          });
          if (step === 3) {
            g.push('<line class="dn" x1="' + n(x(38)) + '" x2="' + n(x(38)) + '" y1="' + n(y(0) + 2) + '" y2="' + n(y(-3) - 2) + '"/>');
            g.push('<text class="lb s" x="' + n(x(3)) + '" y="' + n(y(3.6)) + '">整条线下移 $3：减去权利金</text>');
          }
          if (step === 4) {
            g.push('<text class="lb b" x="' + n(x(3)) + '" y="' + n(y(-6.6)) + '">最多亏 $3</text>');
            g.push('<circle class="pt hl" cx="' + n(x(53)) + '" cy="' + n(y(0)) + '" r="6"/>');
            g.push('<text class="lb b" x="' + n(x(55)) + '" y="' + n(y(-4.6)) + '">盈亏平衡点 $53</text>');
            g.push('<text class="lb b" x="' + n(x(74)) + '" y="' + n(y(25)) + '" text-anchor="end">没有上限 ↗</text>');
          }
          return g.join('');
        }
      }));
      svg.innerHTML = c.g;
    }
    const steps = [
      { label: '坐标', what: '横轴是到期时的股价，$0 到 $100；纵轴是每股盈亏。$50 处画一条竖虚线，标「行权价」。', why: '到期那天，看涨期权只拿股价和行权价 $50 比较。', learn: '竖线左边不行权，右边行权。' },
      { label: '到期收益', what: '$50 左边，到期收益是 0，线贴着横轴；$50 右边，股价每高 $1，收益多 $1，线以 45 度向上。$60 → $10，$70 → $20。', why: '到期收益是股价高出行权价的部分，股价不高于行权价时为零。', learn: '这条线还没有扣掉三个月前付的权利金。' },
      { label: '减去权利金', what: '整条线向下平移 $3。原来的到期收益线变成浅色虚线。$60 → +$7，$70 → +$17。', why: '三个月前付的权利金每股 $3，到期收益减去它才是盈亏。', learn: '平移是位置变化：每个点都比原来低 $3。' },
      { label: '读出三样东西', what: '平线是「最多亏 $3」；线与横轴的交点是盈亏平衡点 $53；右端一直向上，没有上限。', why: '股价跌到 $40 也好，跌到 $1 也好，买方都只是放弃行权；股价要涨过行权价，再多涨出一份权利金，才开始赚钱。', learn: '盈亏平衡点 = 行权价 + 权利金 = $50 + $3 = $53。' }
    ];
    stepper(fig, {
      first: 1, steps,
      render(i, st) {
        const k = st ? 4 : i + 1;
        draw($('fig1-w'), false, k); draw($('fig1-n'), true, k);
      }
    });
    tables(fig);
  })();

  /* ---------- 图 2：四种头寸 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    let mode = 'pl', unit = 1;
    const rng = $('fig2-s');
    const P = { W: 300, H: 196, L: 52, R: 276, T: 12, B: 166 };
    const LIM = { bc: '没有上限', sc: '没有上限', bp: D.K, sp: D.K };
    function caps(k) {
      const pl = mode === 'pl', u = unit;
      const gain = { bc: '没有上限', sc: pl ? D.C * u : 0, bp: (D.K - (pl ? D.P : 0)) * u, sp: pl ? D.P * u : 0 }[k];
      const loss = { bc: pl ? D.C * u : 0, sc: '没有上限', bp: pl ? D.P * u : 0, sp: (D.K - (pl ? D.P : 0)) * u }[k];
      const t = v => typeof v === 'string' ? v : dollar(v) === '$0' ? '$0' : (v % 1 ? m(v, 2) : m(v, 0));
      return '最多赚：<b>' + t(gain) + '</b>　最多亏：<b>' + t(loss) + '</b>';
    }
    function draw() {
      const s = +rng.value, u = unit;
      $('fig2-sv').textContent = '$' + s.toFixed(2);
      rng.setAttribute('aria-valuetext', '到期股价 ' + (s % 1 ? s.toFixed(2) : s) + ' 美元');
      const parts = [];
      D.KEYS.forEach(k => {
        const f = x => D.pay[k](x, mode) * u, ym = 55 * u;
        const c = D.chart(Object.assign({}, P, {
          x0: 0, x1: 100, y0: -ym, y1: ym, xt: [0, 50, 100], xf: v => '$' + v,
          yt: [-50 * u, 0, 50 * u], yf: v => v === 0 ? '$0' : m(v, 0, true),
          lines: [{ f, bp: [0, 50, 100], cls: k[0] === 'b' ? 'pri' : 'sel' }],
          extra(x, y, n) {
            const g = [];
            g.push('<line class="vl" x1="' + n(x(50)) + '" x2="' + n(x(50)) + '" y1="' + P.T + '" y2="' + P.B + '"/>');
            if (k === 'sc') g.push('<polygon class="arw" points="' + n(x(100)) + ',' + n(y(f(100)) + 6) + ' ' + n(x(100) - 7) + ',' + n(y(f(100)) - 5) + ' ' + n(x(100) + 1) + ',' + n(y(f(100)) - 8) + '"/>');
            g.push(D.dot(n(x(s)), n(y(f(s))), 'now'));
            return g.join('');
          }
        }));
        const cell = fig.querySelector('.cell[data-k=' + k + ']');
        cell.querySelector('svg').innerHTML = c.g;
        cell.querySelector('.cp').innerHTML = caps(k);
        const v = D.pay[k](s, mode) * u;
        cell.querySelector('.cv').textContent = '这一点：' + (mode === 'pl' && v === 0 ? '$0（盈亏平衡）' : m(v, unit === 1 ? 2 : 0, true));
        parts.push(D.NAMES[k] + ' ' + m(v, unit === 1 ? 2 : 0, true));
      });
      const head = (s % 1 ? '$' + s.toFixed(2) : '$' + s);
      $('fig2-out').textContent = '股价 ' + head + '：' + parts.join('，') + (unit === 100 ? '（每张）' : '') + (mode === 'pay' ? '（到期收益，未扣权利金）' : '');
      $('fig2-pre').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.s === s)));
    }
    seg($('fig2-mode'), k => { mode = k; draw(); });
    seg($('fig2-unit'), k => { unit = +k; draw(); });
    slider(rng, 5, draw);
    rng.addEventListener('keydown', e => { if (e.key === 'Home') { e.preventDefault(); rng.value = 0; draw(); } if (e.key === 'End') { e.preventDefault(); rng.value = 100; draw(); } });
    $('fig2-pre').addEventListener('click', e => { const b = e.target.closest('button[data-s]'); if (b) { rng.value = b.dataset.s; draw(); } });
    draw();
    tables(fig);
  })();

  /* ---------- 图 3：给 600 股买一份保险 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    let sel = 'only';
    const rng = $('fig3-s');
    const P = { wide: { W: 640, H: 330, L: 78, R: 620, T: 16, B: 288 }, narrow: { W: 360, H: 350, L: 78, R: 338, T: 16, B: 308 } };
    const KS = ['only', 'k50', 'k45'];
    function draw() {
      const s = +rng.value;
      ['fig3-w', 'fig3-n'].forEach((id, wi) => {
        const narrow = wi === 1, p = narrow ? P.narrow : P.wide;
        const c = D.chart(Object.assign({}, p, {
          x0: 20, x1: 80, y0: -19000, y1: 19000,
          xt: narrow ? [20, 50, 80] : [20, 30, 40, 50, 60, 70, 80], xf: v => '$' + v,
          yt: narrow ? [-15000, 0, 15000] : [-15000, -10000, -5000, 0, 5000, 10000, 15000], yf: v => v === 0 ? '$0' : m(v, 0, true),
          shade: sel === 'k45' ? [[45, 50]] : [],
          lines: KS.map(k => ({ f: D.ins[k], bp: [20, 45, 50, 80], cls: 'c-' + k + (k === sel ? ' sel' : ' off') })).sort((a, b) => (a.cls.includes('sel') ? 1 : 0) - (b.cls.includes('sel') ? 1 : 0)),
          extra(x, y, n) {
            const g = [];
            g.push('<line class="vl" x1="' + n(x(50)) + '" x2="' + n(x(50)) + '" y1="' + p.T + '" y2="' + p.B + '"/>');
            g.push('<text class="axt" x="' + p.R + '" y="' + (p.B + 36) + '" text-anchor="end">到期时的股价</text>');
            g.push('<text class="axt" x="4" y="' + (p.T + 4) + '">相对今天市值的变化</text>');
            if (sel === 'k45') {
              if (narrow) g.push('<text class="lb b" x="' + (p.L + 8) + '" y="' + (p.T + 40) + '">自己承担这一段</text><text class="lb b" x="' + (p.L + 8) + '" y="' + (p.T + 58) + '">每股 $5</text><text class="lb b" x="' + (p.L + 8) + '" y="' + (p.T + 76) + '">共 $3,000</text>');
              else g.push('<text class="lb b" x="' + n(x(44.2)) + '" y="' + (p.T + 30) + '" text-anchor="end">自己承担的一段</text><text class="lb b" x="' + n(x(44.2)) + '" y="' + (p.T + 48) + '" text-anchor="end">免赔额：每股 $5</text><text class="lb b" x="' + n(x(44.2)) + '" y="' + (p.T + 66) + '" text-anchor="end">600 股共 $3,000</text>');
            }
            if (sel === 'k50') g.push('<text class="lb b" x="' + n(x(21)) + '" y="' + n(y(-1650) - 10) + '">最多少 $1,650</text>');
            KS.forEach(k => { const o = k === sel; g.push(D.dot(n(x(s)), n(y(D.ins[k](s))), o ? 'now' : 'oth')); });
            return g.join('');
          }
        }));
        $(id).innerHTML = c.g;
      });
      $('fig3-sv').textContent = '$' + s;
      rng.setAttribute('aria-valuetext', '到期股价 ' + s + ' 美元');
      const names = { only: '只持有股票', k50: '加买行权价 $50 的看跌', k45: '加买行权价 $45 的看跌' };
      const parts = [];
      KS.forEach(k => {
        const v = D.ins[k](s), li = fig.querySelector('.f3r[data-k=' + k + ']');
        li.querySelector('.rv').textContent = v === 0 ? '$0' : m(v, 0, true);
        li.classList.toggle('cur', k === sel);
        parts.push(names[k] + ' ' + (v === 0 ? '$0' : m(v, 0, true)));
      });
      $('fig3-out').textContent = '到期股价 $' + s + '：' + parts.join('，');
    }
    seg($('fig3-sel'), k => { sel = k; draw(); });
    slider(rng, 5, draw);
    rng.addEventListener('keydown', e => { if (e.key === 'Home') { e.preventDefault(); rng.value = 20; draw(); } if (e.key === 'End') { e.preventDefault(); rng.value = 80; draw(); } });
    draw();
    tables(fig);
  })();

  window.S0307 = { D };
})();
