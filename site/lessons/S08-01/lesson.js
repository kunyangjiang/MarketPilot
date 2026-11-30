/* S08-01 的图。数字在 data.js；不自动播放。
 * 图 1：一份年金走进南海公司，五步；图 2：简化账本的价格滑块；图 3：1720 年的时间线，一条一步 */
(function () {
  'use strict';
  const D = window.S0801Data, gbp = D.gbp, num = D.num, sgn = D.sgn;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const steps = [
      { label: '债主交出年金', what: `债主把一份每年付 £${D.ANNUITY} 的长期年金交给南海公司。政府不再向他付钱，改向公司付息。`,
        why: `到 1727 年为止年息 5%，折算成本金 £2,000，正好还是每年 £${D.ANNUITY}；之后降到 4%，变成每年 £80。`,
        learn: '政府将来的利息变轻了，原来改不动的年金也变成了以后可以赎回的债。' },
      { label: '公司拿到增发额度', what: `法案规定：每收进一份每年付 £${D.ANNUITY} 的长期年金，公司可以增发 ${D.AUTH} 股。`,
        why: '额度只是「还可以再发的股份」，这时还没有一股卖出去。', learn: `给债主几股，法案没有规定，由公司自己定。` },
      { label: '7 股和 £575 交给债主', what: `公司从额度里拿出 ${D.SHARES} 股，连同 ${gbp(D.CASH)} 的债券和现金交给债主。`,
        why: `每股按 £${D.PRICE} 算，${D.SHARES} 股值 ${gbp(D.given)}，一共 ${gbp(D.offer)}，比这份年金约 ${gbp(D.MKT)} 的市价多出约一成。`,
        learn: '公司给出去的主要是自己的股票，值多少由市场价格决定。' },
      { label: '剩下的 13 股卖给买家', what: `额度里还剩 ${D.left} 股。按每股 £${D.PRICE} 卖给买家，收进 ${gbp(D.sold)}。`,
        why: `扣掉付给债主的 ${gbp(D.CASH)}，还剩 ${gbp(D.net)}。`,
        learn: '这一步要靠有人肯按高价买下。公司的收益，很大一部分押在这件事上。' },
      { label: '答应付给政府的钱', what: `公司要从这类收益里拿出钱交给政府，按全部债务收齐计算，总额${D.GOV}。`,
        why: '余下的归公司和股东。',
        learn: '股价越高，换进同样的国债要付出的股数越少，剩下可卖的越多，每股也卖得越贵。' }
    ];

    // 文字宽度的粗估：汉字约 1em，其余约 0.6em
    const tw = (s, fs) => [...s].reduce((a, c) => a + (/[　-鿿＀-￯]/.test(c) ? fs : fs * 0.6), 0);
    const L = {
      w: { vb: [760, 352], gov: [270, 10, 220, 58], co: [280, 150, 200, 190], cred: [10, 200, 150, 92], buy: [600, 200, 150, 92],
        cols: 5, cell: 26, gap: 6, fs: 13 },
      n: { vb: [360, 590], gov: [100, 8, 160, 54], co: [80, 150, 200, 224], cred: [8, 494, 150, 88], buy: [202, 494, 150, 88],
        cols: 4, cell: 26, gap: 6, fs: 12.5 }
    };
    const f = n => Math.round(n * 10) / 10;
    function boxSvg(b, name, sub, cls) {
      const [x, y, w, h] = b;
      return `<rect class="bx ${cls || ''}" x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>` +
        `<text class="bn" x="${f(x + w / 2)}" y="${y + 24}" text-anchor="middle">${name}</text>` +
        (sub ? `<text class="bs2" x="${f(x + w / 2)}" y="${y + 44}" text-anchor="middle">${sub}</text>` : '');
    }
    // 箭头：从 (x1,y1) 到 (x2,y2)，标签贴在线上 (lx,ly)
    function arrow(x1, y1, x2, y2, lab, lx, ly, o) {
      const ang = Math.atan2(y2 - y1, x2 - x1), a = 9;
      const hx = x2 - a * Math.cos(ang), hy = y2 - a * Math.sin(ang);
      const p1 = [x2 - a * Math.cos(ang - 0.45), y2 - a * Math.sin(ang - 0.45)], p2 = [x2 - a * Math.cos(ang + 0.45), y2 - a * Math.sin(ang + 0.45)];
      const w = tw(lab, o.fs) + 14;
      return `<g class="ar ${o.cls}">` +
        `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(hx)}" y2="${f(hy)}"/>` +
        `<path class="hd" d="M${f(x2)} ${f(y2)}L${f(p1[0])} ${f(p1[1])}L${f(p2[0])} ${f(p2[1])}Z"/>` +
        `<rect class="pill" x="${f(lx - w / 2)}" y="${f(ly - 11)}" width="${f(w)}" height="22" rx="11"/>` +
        `<text x="${f(lx)}" y="${f(ly + 4.5)}" text-anchor="middle">${lab}</text></g>`;
    }
    function draw(svg, k, s) {             // s：第几步（1-5）
      const o = L[k], g = [];
      const st = n => (s === n ? 'cur' : '') + (s < n ? ' off' : '');
      const [cx, cy, cw, ch] = o.co;
      const gov = o.gov, cr = o.cred, by = o.buy;
      g.push(boxSvg(gov, '政府', s >= 1 ? '改向公司付息' : ''));
      g.push(boxSvg(o.co, '南海公司', '', 'co'));
      g.push(boxSvg(cr, '债主', s >= 3 ? `得 ${D.SHARES} 股 + ${gbp(D.CASH)}` : '交出年金'));
      g.push(boxSvg(by, '股票买家', s >= 4 ? `付 ${gbp(D.sold)}` : '', s < 4 ? 'dim' : ''));
      // 20 个小格
      const rows = Math.ceil(D.AUTH / o.cols), gw = o.cols * o.cell + (o.cols - 1) * o.gap;
      const gx = cx + (cw - gw) / 2, gy = cy + 40;
      if (s >= 2) {
        for (let i = 0; i < D.AUTH; i++) {
          const x = gx + (i % o.cols) * (o.cell + o.gap), y = gy + Math.floor(i / o.cols) * (o.cell + o.gap);
          let c = 'cl';
          if (i < D.SHARES && s >= 3) c += ' toc' + (s === 3 ? ' cur' : '');
          else if (i >= D.SHARES && s >= 4) c += ' tob' + (s === 4 ? ' cur' : '');
          else if (s === 2) c += ' cur';
          g.push(`<rect class="${c}" x="${f(x)}" y="${f(y)}" width="${o.cell}" height="${o.cell}" rx="5"/>`);
        }
        const ly = gy + rows * (o.cell + o.gap) + 12;
        const lab = s >= 4 ? `${D.SHARES} 股给债主 · ${D.left} 股卖出` : s >= 3 ? `${D.SHARES} 股给债主 · 剩 ${D.left} 股` : `增发额度 ${D.AUTH} 股`;
        g.push(`<text class="gl" x="${f(cx + cw / 2)}" y="${f(ly)}" text-anchor="middle">${lab}</text>`);
      }
      const A = (on, x1, y1, x2, y2, lab, lx, ly, extra) => { if (s >= on) g.push(arrow(x1, y1, x2, y2, lab, lx, ly, { fs: o.fs, cls: st(on) + (extra || '') })); };
      if (k === 'w') {
        const gb = gov[1] + gov[3], ct = cy;
        // 政府 ↔ 公司（竖向）
        A(1, 340, gb, 340, ct, '每年 £100', 340, gb + 24, ' money');
        A(5, 420, ct, 420, gb, D.GOV, 420, ct - 24, ' money');
        // 债主 ↔ 公司
        const cre = cr[0] + cr[2], yA = cr[1] + 26, yB = cr[1] + 66;
        A(1, cre, yA, cx, yA, '年金', (cre + cx) / 2, yA);
        A(3, cx, yB, cre, yB, `${D.SHARES} 股 + ${gbp(D.CASH)}`, (cre + cx) / 2, yB);
        // 公司 ↔ 买家
        const ce = cx + cw;
        A(4, ce, yA, by[0], yA, `${D.left} 股`, (ce + by[0]) / 2, yA);
        A(4, by[0], yB, ce, yB, gbp(D.sold), (ce + by[0]) / 2, yB, ' money');
      } else {
        const gb = gov[1] + gov[3], ct = cy, cb = cy + ch, bt = cr[1];
        A(1, 150, gb, 150, ct, '每年 £100', 150, gb + 26, ' money');
        A(5, 210, ct, 210, gb, D.GOV, 210, ct - 26, ' money');
        A(1, 100, bt, 100, cb, '年金', 100, cb + 34);
        A(3, 140, cb, 140, bt, `${D.SHARES} 股 + ${gbp(D.CASH)}`, 140, cb + 66);
        A(4, 220, cb, 220, bt, `${D.left} 股`, 220, cb + 66);
        A(4, 260, bt, 260, cb, gbp(D.sold), 260, cb + 34, ' money');
      }
      svg.innerHTML = g.join('');
    }
    const tally = {
      cred: s => s >= 3 ? `${gbp(D.offer)}<small>${D.SHARES} 股 + ${gbp(D.CASH)}</small>` : '—',
      left: s => s >= 4 ? `0 股<small>${D.left} 股已卖出</small>` : s >= 3 ? `${D.left} 股` : s >= 2 ? `${D.AUTH} 股<small>额度</small>` : '—',
      cash: s => s >= 4 ? `${gbp(D.sold)}<small>扣掉 ${gbp(D.CASH)} 剩 ${gbp(D.net)}</small>` : '—',
      gov: s => s >= 5 ? `${D.GOV}<small>全部债务收齐时</small>` : '—'
    };
    function render(i, isSt) {
      const s = isSt ? 5 : i + 1;
      draw($('fig1-w'), 'w', s);
      draw($('fig1-n'), 'n', s);
      fig.querySelectorAll('.f1-tally div').forEach(d => {
        d.querySelector('dd').innerHTML = tally[d.dataset.k](s);
        d.classList.toggle('cur', !isSt && ((d.dataset.k === 'cred' && s === 3) || (d.dataset.k === 'left' && (s === 2 || s === 4)) || (d.dataset.k === 'cash' && s === 4) || (d.dataset.k === 'gov' && s === 5)));
      });
    }
    stepper(fig, { steps, render });
    tables(fig);
  })();

  /* ---------- 图 2 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const r = $('fig2-r'), MAXP = D.PRICES[D.PRICES.length - 1];
    const MAXV = Math.max(...D.rows.map(m => Math.max(m.old, -m.cred, -m.buy)));
    const pct = v => (v / MAXP * 100).toFixed(2) + '%';
    function set(k, v, sub) {
      const b = $('fig2-' + k + 'b'), w = Math.abs(v) / MAXV * 50;
      b.style.width = w.toFixed(2) + '%';
      b.style.left = v >= 0 ? '50%' : (50 - w).toFixed(2) + '%';
      b.className = v >= 0 ? 'up' : 'dn';
      const t = $('fig2-' + k + 'v'); t.textContent = sgn(v); t.className = 'v ' + (v >= 0 ? 'up' : 'dn');
      $('fig2-' + k + 's').textContent = sub;
    }
    function show() {
      const m = D.rows[+r.value];
      $('fig2-rv').textContent = gbp(m.p);
      r.setAttribute('aria-valuetext', gbp(m.p));
      $('fig2-p').style.height = pct(m.p);
      $('fig2-b').style.height = pct(m.backing);
      const g = $('fig2-g'); g.style.bottom = pct(m.backing); g.style.height = pct(m.gap);
      $('fig2-gv').textContent = '高出 ' + gbp(m.gap);
      $('fig2-pv').textContent = gbp(m.p);
      $('fig2-bv').textContent = gbp(m.backing);
      set('old', m.old, `${D.OLD} 股，背后从 £10,000 变成 ${gbp(D.OLD * m.backing)}`);
      set('cred', m.cred, `交出 £10,000 债权，拿到 ${num(m.toCred)} 股`);
      set('buy', m.buy, `付出 ${gbp(m.cash)}，拿到 ${num(m.sold)} 股`);
      $('fig2-say').textContent = `股价 ${gbp(m.p)}：给债主 ${num(m.toCred)} 股，卖出 ${num(m.sold)} 股收进 ${gbp(m.cash)}；年金加现金共 ${gbp(m.assets)}，每股背后 ${gbp(m.backing)}，股价高出它 ${gbp(m.gap)}`;
    }
    r.addEventListener('input', show);
    show();
    tables(fig);
  })();

  /* ---------- 图 3 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const steps = D.timeline.map(e => ({ label: `${e.d}　${e.t}`, what: e.tag && !e.price ? `${e.t}，${e.tag}。` : `${e.t}。`, why: e.why, learn: e.learn }));
    const ol = fig.querySelector('.tl');
    stepper(fig, { steps, render(i, st) { reveal(ol, i + 1, st); } });
  })();
})();
