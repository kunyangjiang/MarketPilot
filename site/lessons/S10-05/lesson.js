/* S10-05 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 2：已换走人数滑块加两组按钮；图 3：时间线，点选事件或带子出说明；图 4：清算接力，一轮一步，十种设定 */
(function () {
  'use strict';
  const D = window.S1005Data, usd = D.usd, num = D.num, p2 = D.p2;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const f = x => (Math.round(x * 10) / 10).toString();

  function tables(fig) {
    const ds = fig.querySelectorAll('details.tbl'); if (!ds.length) return;
    const st = s => { if (s) ds.forEach(d => { d.open = true; }); };
    st(isStatic()); onMode(st);
  }
  function segs(fig, k, on) {
    const g = fig.querySelector('[aria-labelledby="' + k + '-l"]');
    const bs = [...g.querySelectorAll('button')];
    bs.forEach(b => b.addEventListener('click', () => { bs.forEach(x => x.setAttribute('aria-pressed', String(x === b))); on(); }));
    return () => +bs.find(b => b.getAttribute('aria-pressed') === 'true').dataset.v;
  }

  /* ---------- 图 1：静态，只有表格视图 ---------- */
  (function () { const fig = $('fig1'); if (fig) tables(fig); })();

  /* ---------- 图 2：轮到第几个人 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const r = $('fig2-r');
    let readN0, readD;
    const LAY = { w: { L: 20, cw: 6.4, top: 34, h: 28, tick: 10, fs: '' }, n: { L: 20, cw: 3, top: 40, h: 30, tick: 20 } };
    function draw(svg, k, N0, d, n) {
      const c = LAY[k], x = i => c.L + i * c.cw, g = [], bot = c.top + c.h;
      for (let i = 0; i < D.H; i++) g.push(`<rect class="${i < n ? 'cx' : 'cs'}" x="${f(x(i) + c.cw * 0.1)}" y="${c.top}" width="${f(c.cw * 0.8)}" height="${c.h}" rx="${k === 'w' ? 1.5 : 0.8}"/>`);
      for (let i = 0; i <= D.H; i += c.tick) g.push(`<text class="tk" x="${f(x(i))}" y="${bot + 26}" text-anchor="${i === 0 ? 'start' : i === D.H ? 'end' : 'middle'}">${i}</text>`);
      const t = D.thresh(N0, d), z = D.zeroAt(N0, d);
      if (t !== Infinity) {
        const xt = x(t);
        g.push(`<line class="thr" x1="${f(xt)}" x2="${f(xt)}" y1="${c.top - 14}" y2="${bot + 4}"/>`);
        g.push(`<text class="thl" x="${f(xt + (t > 80 ? -5 : 5))}" y="${c.top - 6}" text-anchor="${t > 80 ? 'end' : 'start'}">${t === 0 ? '门槛 0：一开始就该换' : '门槛 ' + t + ' 人'}</text>`);
      }
      if (z <= D.H) {
        const xz = x(z);
        g.push(`<line class="zr" x1="${f(xz)}" x2="${f(xz)}" y1="${c.top - 4}" y2="${bot + 40}"/>`);
        g.push(`<text class="zl" x="${f(xz + (z > 70 ? -5 : 5))}" y="${bot + 50}" text-anchor="${z > 70 ? 'end' : 'start'}">LUNA 归零 ${f(z)} 人</text>`);
      } else g.push(`<text class="zl" x="${f(x(D.H))}" y="${bot + 50}" text-anchor="end">100 人都换完，LUNA 也不会归零</text>`);
      const xn = x(n);
      g.push(`<path class="cur" d="M${f(xn)} ${bot + 2}l-6 9h12z"/>`);
      g.push(`<line class="curl" x1="${f(xn)}" x2="${f(xn)}" y1="${c.top - 2}" y2="${bot + 2}"/>`);
      svg.innerHTML = g.join('');
    }
    function show() {
      const i = +r.value, n = D.NS[i], N0 = readN0(), d = readD();
      $('fig2-rv').textContent = n + ' 人';
      r.setAttribute('aria-valuetext', n + ' 人');
      const [pv, nx] = fig.querySelectorAll('.nbtn button');
      pv.disabled = i === 0; nx.disabled = i === D.NS.length - 1;
      draw($('fig2-cw'), 'w', N0, d, n); draw($('fig2-cn'), 'n', N0, d, n);
      const c = D.cell(N0, d, n), t = D.thresh(N0, d);
      $('fig2-left').textContent = usd(c.left);
      $('fig2-ratio').textContent = n >= D.H ? '—' : c.ratio.toFixed(2);
      const wEl = $('fig2-w');
      wEl.innerHTML = n >= D.H ? '没有留下的人' : usd(c.w) + (c.worse ? '<small>等不如换</small>' : '');
      wEl.parentElement.classList.toggle('warn', c.worse);
      $('fig2-e').textContent = n >= D.H ? '—' : usd(c.e);
      $('fig2-thr').textContent = D.threshLab(N0, d);
      let say;
      if (n >= D.H) say = `100 位持有人都已经换走，没有留下的人。LUNA 还剩 ${usd(c.left)}`;
      else if (c.e === 0) say = `${n} 人换走后 LUNA 已经归零：留下的人分不到，再换也只换到没人要的代币`;
      else if (c.worse) say = `${n} 人换走后，LUNA 还剩 ${usd(c.left)}，由 ${D.H - n} 位持有人分，每人约 ${usd(c.w)}；下一个换的人仍拿 ${usd(c.e)}，等不如换`;
      else if (t === Infinity) say = `LUNA 的市值减去被拿走的部分，始终够撑住剩下的 UST：${n} 人换走后，留下的人仍拿得到 ${usd(D.U)}，没有门槛`;
      else if (n === t) say = `正好在门槛上：LUNA 还剩 ${usd(c.left)}，刚好撑住剩下的 ${num(c.u)} 枚 UST；再多换走一个人，等就比换差`;
      else say = `${n} 人换走后，LUNA 还剩 ${usd(c.left)}，比剩下的 ${num(c.u)} 枚 UST 多：留下的人仍拿得到 ${usd(D.U)}，大家不必动`;
      $('fig2-say').textContent = say;
    }
    readN0 = segs(fig, 'fig2-n0', show);
    readD = segs(fig, 'fig2-d', show);
    r.addEventListener('input', show);
    fig.querySelectorAll('.nbtn button').forEach(b => b.addEventListener('click', () => { r.value = String(Math.max(0, Math.min(D.NS.length - 1, +r.value + +b.dataset.d))); show(); }));
    show();
    tables(fig);
  })();

  /* ---------- 图 3：时间线，点选 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const items = [...fig.querySelectorAll('.ti')], say = $('fig3-say');
    function pick(k) {
      items.forEach(e => e.setAttribute('aria-pressed', String(e.dataset.k === k)));
      const e = items.find(x => x.dataset.k === k);
      say.textContent = e.getAttribute('aria-label');
    }
    items.forEach(e => {
      e.addEventListener('click', () => pick(e.dataset.k));
      e.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(e.dataset.k); } });
    });
    tables(fig);
  })();

  /* ---------- 图 4：清算接力 ---------- */
  (function () {
    const fig = $('fig4'); if (!fig) return;
    const svg = $('fig4-svg'), tb = $('fig4-tb'), gs = $('fig4-gs'), runsEl = $('fig4-runs');
    const cfg = Object.assign({}, D.BASE);
    const hfTxt = h => { const s = h.toFixed(3); return s === '1.000' ? h.toFixed(4) : s; };
    const ids = a => a.map(n => n + '组').join('、');
    const lineTxt = l => p2(l);

    /* 每一步：0 = 起点，1…R = 第 R 轮，R + 1 = 接力停下 */
    function stepsOf(R) {
      const st = [], first = R.rows[0];
      const lines0 = R.s0.map(s => s.n + '组 ' + lineTxt(D.line(s))).join('、');
      st.push({ label: '起点',
        what: R.shock ? `外来卖单 ${num(R.shock)} 枚，每 1,000 枚压低 $0.10：价格从 ${p2(D.P0)} 到 ${p2(R.start)}。` : `没有外来卖单，价格还在 ${p2(D.P0)}。`,
        why: `三组的清算价是 ${lines0}；价格低于清算价，健康因子就跌破 1。`,
        learn: first ? `${p2(R.start)} 已低于${first.who.map(n => n + '组的 ' + lineTxt(D.line(R.s0.find(s => s.n === n)))).join('、')}：下一轮${ids(first.who)}被清算。`
          : `${p2(R.start)} 还在最高的清算价 $19.00 上方：一个账户也没有过线。` });
      R.rows.forEach((r, i) => {
        const next = R.rows[i + 1];
        const acts = r.acts.map(a => a.all ? `${a.n}组的抵押品不够了，清算人拿走剩下的全部 ${num(a.seize)} 枚，只替它还掉 ${usd(a.repay)}`
          : `替${a.n}组还掉一半债务 ${usd(a.repay)}，拿走价值 ${usd(a.repay * (1 + R.ls))} 的 ${num(a.seize)} 枚`).join('；');
        const what = `本轮起始价 ${p2(r.P0)}，${r.acts.map(a => a.n + '组健康因子 ' + hfTxt(a.hf)).join('、')}，低于 1。清算人${acts}。`;
        const why = `清算人把拿到的 ${num(r.sold)} 枚全部卖掉，每 1,000 枚压低 $0.10，价格跌到 ${p2(r.P)}。`;
        const goneNow = r.acts.filter(a => a.all).map(a => `${a.n}组的抵押品被拿光，还剩 ${usd(r.st.find(s => s.n === a.n).D)} 债务没有抵押品，成了坏账`);
        let learn;
        if (next) {
          const parts = next.who.map(n => r.who.includes(n) ? `${n}组刚回到线上，价格这一跌，又掉到线下`
            : R.rows.slice(0, i).some(x => x.who.includes(n)) ? `${n}组又一次被卖单推过了线` : `${n}组原本在线上方，是清算人的卖单把它推过了线`);
          learn = goneNow.concat(['下一轮：' + parts.join('；')]).join('。') + '。';
        } else {
          const live = r.st.filter(s => s.Q > 1e-9).map(s => ({ n: s.n, l: D.line(s) })).sort((a, b) => b.l - a.l)[0];
          learn = goneNow.concat([live ? `没有组再过线。离得最近的是${live.n}组，清算价 ${lineTxt(live.l)}，还差 ${p2(r.P - live.l)}` : '三组的抵押品都已清算光']).join('。') + '。';
        }
        st.push({ label: `第 ${i + 1} 轮`, what, why, learn, r: i });
      });
      const goneG = R.g.filter(s => s.Q <= 1e-9).map(s => s.n);
      st.push({ label: '接力停下', end: true,
        what: `价格停在 ${p2(R.P)}。外来卖单 ${num(R.shock)} 枚，引出的清算卖单合计 ${num(R.total)} 枚。`,
        why: R.total ? `外来卖单把价格压低 ${p2(D.P0 - R.start)}，清算卖单又压低 ${p2(R.start - R.P)}。` : `价格停在所有清算价上方，一轮清算也没有发生。`,
        learn: R.bad > 0 ? `${ids(goneG)}的抵押品被清算光，还剩 ${usd(R.bad)} 的债务没有任何抵押品，成了坏账，落在把稳定币存进资金池的出借人头上。`
          : R.total ? `清算卖单是外来卖单的约 ${(R.total / R.shock).toFixed(1)} 倍；这一组设定没有留下坏账。` : '换一笔更大的外来卖单，看接力从哪里开始。' });
      return st;
    }

    const T = 20, BT = 450, LO = 10, HI = 20.5;
    const y = p => T + (HI - Math.max(LO, Math.min(HI, p))) / (HI - LO) * (BT - T);
    function draw(R, i) {
      const s = STEPS[D.key(R)][i], nR = s.end ? R.rows.length : (s.r == null ? 0 : s.r + 1);
      const price = nR ? R.rows[nR - 1].P : R.start;
      const state = nR ? R.rows[nR - 1].st : R.s0;
      const hit = s.r != null ? R.rows[s.r].who : [];
      const g = [];
      g.push('<defs><pattern id="f4h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" class="hp-bg"/><line x1="0" y1="0" x2="0" y2="5" class="hp-ln"/></pattern></defs>');
      for (let k = 0; k <= (HI - LO) * 2; k++) {
        const p = LO + k / 2, mj = k % 2 === 0;
        g.push(`<line class="tk${mj ? ' mj' : ''}" x1="${mj ? 36 : 40}" x2="44" y1="${f(y(p))}" y2="${f(y(p))}"/>` + (mj ? `<text class="ax" x="32" y="${f(y(p) + 4)}" text-anchor="end">$${p}</text>` : ''));
      }
      g.push(`<line class="ru" x1="44" x2="44" y1="${T}" y2="${BT}"/>`);
      g.push(`<line class="p0" x1="44" x2="296" y1="${f(y(D.P0))}" y2="${f(y(D.P0))}"/>`);
      if (R.start < D.P0) g.push(`<rect class="dx" fill="url(#f4h)" x="48" y="${f(y(D.P0))}" width="12" height="${f(y(R.start) - y(D.P0))}"/>`);
      for (let k = 0; k < nR; k++) {
        const a = R.rows[k].P0, b = R.rows[k].P;
        g.push(`<rect class="df${k % 2 ? ' alt' : ''}${k === nR - 1 && s.r != null ? ' now' : ''}" x="48" y="${f(y(a))}" width="12" height="${f(Math.max(0.8, y(b) - y(a)))}"/>`);
      }
      // 清算价：清算光的组变灰；离得很近的线合用一个标签
      const its = state.map((st, k) => {
        const gone = st.Q <= 1e-9, l = gone ? D.line(R.s0[k]) : D.line(st);
        return { n: st.n, l, yy: y(l), gone, hit: hit.includes(st.n), txt: gone ? '已清算光' : '清算价 ' + lineTxt(l) + (l > HI ? ' ↑' : '') };
      }).sort((a, b) => a.yy - b.yy);
      its.forEach(it => g.push(`<line class="ml${it.gone ? ' gone' : ''}${it.hit ? ' hit' : ''}" x1="128" x2="296" y1="${f(it.yy)}" y2="${f(it.yy)}"/>`));
      // 标签写在线的上方；离上一条标签太近时往下让
      let ly = -Infinity;
      its.forEach(it => {
        ly = Math.max(it.yy - 5, ly + 19);
        g.push(`<text class="mt${it.gone ? ' gone' : ''}${it.hit ? ' hit' : ''}" x="296" y="${f(ly)}" text-anchor="end">${it.n}组 · ${it.txt}</text>`);
      });
      const py = y(price);
      g.push(`<line class="pl" x1="44" x2="296" y1="${f(py)}" y2="${f(py)}"/>`);
      g.push(`<rect class="pp${s.end ? ' fin' : ''}" x="64" y="${f(py - 12)}" width="60" height="24" rx="12"/><text class="pv" x="94" y="${f(py + 5)}" text-anchor="middle">${p2(price)}</text>`);
      svg.innerHTML = g.join('');

      // 三组现状
      gs.innerHTML = state.map(st => {
        const gone = st.Q <= 1e-9, h = D.hf(st, price);
        return `<tr class="${hit.includes(st.n) ? 'now' : ''}"><td>${st.n}</td><td class="n">${gone ? '0' : num(st.Q)}</td><td class="n">${usd(st.D)}${gone && st.D > 0.5 ? '<small>坏账</small>' : ''}</td><td class="n${h !== null && h < 1 ? ' lo' : ''}">${gone ? '—' : hfTxt(h)}</td></tr>`;
      }).join('');
      // 逐轮表
      const rws = [`<tr class="${nR === 0 && !s.end ? 'now' : ''}"><td class="n">起点</td><td class="n">${p2(D.P0)}</td><td>${R.shock ? '外来卖单' : '—'}</td><td class="n">${num(R.shock)}</td><td class="n">${p2(R.start)}</td></tr>`];
      for (let k = 0; k < nR; k++) {
        const r = R.rows[k];
        const lab = r.who.map(n => { const c = R.rows.slice(0, k + 1).filter(x => x.who.includes(n)).length; return n + (c > 1 ? '（第' + '一二三四五六七八'[c - 1] + '次）' : ''); }).join('、');
        rws.push(`<tr class="${k === s.r ? 'now' : ''}"><td class="n">${k + 1}</td><td class="n">${p2(r.P0)}</td><td>${lab}</td><td class="n">${num(r.sold)}</td><td class="n">${p2(r.P)}</td></tr>`);
      }
      tb.innerHTML = rws.join('');
      let cum = 0; for (let k = 0; k < nR; k++) cum += R.rows[k].sold;
      const bad = state.filter(st => st.Q <= 1e-9).reduce((a, st) => a + st.D, 0);
      $('fig4-ext').textContent = num(R.shock) + ' 枚';
      $('fig4-tot').textContent = num(cum) + ' 枚';
      $('fig4-p').textContent = p2(price);
      $('fig4-bad').textContent = usd(bad);
      $('fig4-bad').parentElement.classList.toggle('warn', bad > 0.5);
      const end = $('fig4-end');
      end.hidden = !s.end;
      end.textContent = s.end ? (R.rows.length ? `接力停下：价格停在 ${p2(R.P)}，清算卖单合计 ${num(R.total)} 枚，坏账 ${usd(R.bad)}` : `一轮清算也没有发生，价格停在 ${p2(R.P)}`) : '';
    }

    const STEPS = {}, runs = {};
    let cur = '';
    function pick() {
      cur = D.key(cfg);
      const R = D.ALL[cur];
      if (!STEPS[cur]) STEPS[cur] = stepsOf(R);
      if (!runs[cur]) {
        const bx = document.createElement('div');
        bx.className = 'f4-run'; bx.dataset.k = cur;
        bx.innerHTML = '<div class="pf-now" aria-live="polite"></div>' + '<div class="pf-ctrl"><button type="button" data-a="prev">上一轮</button><button type="button" class="pri" data-a="next">下一轮</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div><ol class="pf-steps"></ol>';
        runsEl.appendChild(bx);
        const k = cur;
        runs[k] = stepper(bx, { steps: STEPS[k], render(i, st) { if (k === cur) draw(R, st ? STEPS[k].length - 1 : i); } });
      }
      runsEl.querySelectorAll('.f4-run').forEach(x => x.classList.toggle('idle', x.dataset.k !== cur));
      if (isStatic()) runs[cur].apply(); else runs[cur].show(0);
    }
    fig.querySelectorAll('.f4-ctl .seg').forEach(sg => sg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const o = sg.dataset.o, v = +b.dataset.v;
      sg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (cfg[o] === v) return;
      cfg[o] = v; pick();
    }));
    pick();
    tables(fig);
    window.S1005 = { D, fig4: { cfg, pick, runs, STEPS } };
  })();
})();
