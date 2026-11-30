/* S08-04 的图。数字在 data.js；不自动播放。
 * 图 1：一个账户的三张快照，一步一根柱；图 2：连锁抛售实验台，一轮一步，四项设定共 32 种组合；图 3：两个螺旋，按钮单独高亮一个圈 */
(function () {
  'use strict';
  const D = window.S0804Data, usd = D.usd, num = D.num;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  const n$ = x => '$' + num(x);

  /* ---------- 图 1 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const S = D.snaps, A = D.ACCT, a = S[0], b = S[1], c = S[2];
    const lev = (a.v / a.e).toFixed(2), lossPct = ((a.e - b.e) / a.e * 100).toFixed(1);
    const sell = b.gap / (A.m / 100), newLine = c.debt / (c.n * (1 - A.m / 100));
    const steps = [
      { label: `价格 $${a.p}`, what: `市值 ${n$(a.v)} = 欠款 ${n$(a.debt)} + 权益 ${n$(a.e)}，权益占市值 ${a.pct}%。`,
        why: `维持要求是市值的 ${A.m}%，即 ${n$(a.r)}；权益比它多 ${n$(a.e - a.r)}，账户合格。`,
        learn: `用 ${n$(a.e)} 的本钱承担 ${n$(a.v)} 股票的涨跌，杠杆约 ${lev} 倍。` },
      { label: `价格跌到 $${b.p}`, what: `市值 ${n$(b.v)}，欠款还是 ${n$(b.debt)}，权益只剩 ${n$(b.e)}，占 ${b.pct}%。`,
        why: `价格跌 ${(a.p - b.p) / a.p * 100}%，亏损全部落在权益上，权益少了约 ${lossPct}%。要求是 ${n$(b.r)}，缺口 ${n$(b.gap)}。`,
        learn: `价格已经跌破追缴线 $${A.debt / (A.n * (1 - A.m / 100))}，券商发出追缴。` },
      { label: `卖出 ${A.sold} 股还债`, what: `拿不出 ${n$(b.gap)}，券商按 $${b.p} 卖出 ${A.sold} 股，${n$(sell)} 全部还债：剩 ${num(c.n)} 股，市值 ${n$(c.v)}，欠款 ${n$(c.debt)}。`,
        why: `卖股还债不改变权益，只让市值变小：每卖 $1 股票，要求只降 ${A.m} 美分，所以要卖缺口的 ${sell / b.gap} 倍。`,
        learn: `权益 ${n$(c.e)} 正好是市值的 ${c.pct}%：账户停在线上，新的追缴线就是现价 $${newLine}。` }
    ];
    stepper(fig, { steps, render(i, st) { reveal(fig.querySelector('.pf-stage'), i + 1, st); } });
    tables(fig);
  })();

  /* ---------- 图 2：连锁抛售实验台 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const svg = $('fig2-svg'), tb = $('fig2-tb'), runsEl = $('fig2-runs');
    const cfg = Object.assign({}, D.BASE);
    const lineTxt = x => Number.isInteger(Math.round(x * 1e6) / 1e6) ? '$' + Math.round(x) : '$' + x.toFixed(2);
    const priceTxt = x => { const v = Math.round(x * 100) / 100; return Number.isInteger(v) ? '$' + v : '$' + v.toFixed(2); };
    const ids = arr => arr.map(s => s + '批').join('、');
    const ratio = (t, s) => { const r = t / s; return Number.isInteger(r) ? String(r) : '约 ' + r.toFixed(1); };

    /* 每一步的状态：0 = 起点，1…R = 第 R 轮，R + 1 = 链条停下 */
    function stepsOf(R) {
      const m = R.m, all = R.mode === 'all', st = [];
      const lines0 = R.s0.map(g => g.id + '批 ' + usd(g.line)).join('、');
      const first = R.rows[0];
      st.push({ label: '起点',
        what: R.shock ? `外部卖单 ${num(R.shock)} 股，每 1,000 股压低 ${D.depth(R.k)}：价格从 $${D.P0} 到 ${usd(R.start)}。` : `没有外部卖单，价格还在 $${D.P0}。`,
        why: `维持要求 ${m}%，四批账户的追缴线是 ${lines0}。`,
        learn: first ? `${usd(R.start)} 已低于${first.sold.map(s => s.id + '批的 ' + usd(s.lineWas)).join('、')}：下一轮${ids(first.sold.map(s => s.id))}被卖出。`
          : `最高的追缴线是甲批的 ${usd(R.s0[0].line)}，${usd(R.start)} 还在它上方：一个账户也没有过线。` });
      R.rows.forEach((r, i) => {
        const prev = i ? R.rows[i - 1].after : R.start, next = R.rows[i + 1];
        const under = r.sold.map(s => s.id + '批的 ' + usd(s.lineWas)).join('、');
        const what = all ? `本轮起始价 ${usd(r.at)}，低于${under}。${ids(r.sold.map(s => s.id))}共 ${num(r.tot)} 股被整户卖出。`
          : `本轮起始价 ${usd(r.at)}，低于${under}。只卖到刚好合格：${r.sold.map(s => s.id + '批卖出 ' + num(s.x) + ' 股').join('，')}。`;
        const why = `合计 ${num(r.tot)} 股，每 1,000 股压低 ${D.depth(R.k)}，价格下跌 ${usd(prev - r.after)}，到 ${usd(r.after)}。`;
        let learn;
        if (next) {
          const parts = next.sold.map(s => r.sold.some(x => x.id === s.id) ? `${s.id}批刚回到线上，价格这一跌，又不合格了` : `${s.id}批原本在线上方，是前面的卖单把它推过了线`);
          learn = `下一轮：${parts.join('；')}。`;
        } else {
          const left = r.st.filter(g => g.n > 0 && g.line < r.after - 1e-9).sort((x, y) => y.line - x.line)[0];
          learn = left ? `没有新的账户过线。离得最近的是${left.id}批，追缴线 ${usd(left.line)}，还差 ${usd(r.after - left.line)}。` : '四批账户全部卖光，没有可卖的了。';
        }
        st.push({ label: `第 ${i + 1} 轮`, what, why, learn, r: i });
      });
      const drop = D.P0 - R.end;
      st.push({ label: '链条停下', end: true,
        what: `价格停在 ${usd(R.end)}${drop ? `，比 $${D.P0} 低 ${usd(drop)}` : ''}。外部卖单 ${num(R.shock)} 股，强制卖出合计 ${num(R.total)} 股。`,
        why: R.total && R.shock ? `外部卖单造成 ${usd(D.P0 - R.start)}，强制卖出造成 ${usd(R.start - R.end)}。`
          : R.total ? `没有人先卖出一股，价格却跌了 ${usd(drop)}：点火的是维持要求的提高。`
            : R.shock ? `价格停在 ${usd(R.end)}，还在所有追缴线上方，一轮也没有发生。` : '没有卖单，也没有账户过线。',
        learn: R.total && R.shock ? (R.total >= R.shock ? `被迫卖出的股数是起因的 ${ratio(R.total, R.shock)} 倍。` : `被迫卖出只有起因的 ${(R.total / R.shock * 100).toFixed(1)}%，链条很快收住。`)
          : R.total ? `强制卖出 ${num(R.total)} 股，全部来自追缴。` : R.shock ? '这笔卖单没能把价格压过第一条追缴线，火没有点着。' : '换一项设定，看链条从哪里开始。' });
      return st;
    }

    const T = 26, BT = 446, LO = 30, HI = 52;
    const y = p => T + (HI - p) / (HI - LO) * (BT - T);
    const f = x => x.toFixed(1);
    function draw(R, i) {
      const st = STEPS[D.key(R)], s = st[i], nR = s.end ? R.rows.length : (s.r == null ? 0 : s.r + 1);
      const price = nR ? R.rows[nR - 1].after : R.start;
      const state = nR ? R.rows[nR - 1].st : R.s0;
      const hit = s.r != null ? R.rows[s.r].sold.map(x => x.id) : [];
      const g = [];
      g.push('<defs><pattern id="f2h" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="5" height="5" class="hp-bg"/><line x1="0" y1="0" x2="0" y2="5" class="hp-ln"/></pattern></defs>');
      for (let p = LO; p <= HI; p++) g.push(`<line class="tk${p % 2 ? '' : ' mj'}" x1="${p % 2 ? 40 : 36}" x2="44" y1="${f(y(p))}" y2="${f(y(p))}"/>` + (p % 2 ? '' : `<text class="ax" x="32" y="${f(y(p) + 4)}" text-anchor="end">$${p}</text>`));
      g.push(`<line class="ru" x1="44" x2="44" y1="${T}" y2="${BT}"/>`);
      g.push(`<line class="p0" x1="44" x2="334" y1="${f(y(D.P0))}" y2="${f(y(D.P0))}"/>`);
      // 跌幅柱：外部卖单一段斜纹，强制卖出每轮一段
      if (R.start < D.P0) g.push(`<rect class="dx" fill="url(#f2h)" x="48" y="${f(y(D.P0))}" width="12" height="${f(y(R.start) - y(D.P0))}"/>`);
      for (let k = 0; k < nR; k++) {
        const a = k ? R.rows[k - 1].after : R.start, b = R.rows[k].after;
        g.push(`<rect class="df${k % 2 ? ' alt' : ''}${k === nR - 1 && s.r != null ? ' now' : ''}" x="48" y="${f(y(a))}" width="12" height="${f(Math.max(0.8, y(b) - y(a)))}"/>`);
      }
      // 追缴线：已整户卖出的变灰；离得很近的线合用一个标签
      const items = state.map((gs, k) => {
        const gone = gs.n === 0, l = gone ? R.s0[k].line : gs.line;
        const grp = D.GROUPS[k];
        const txt = gone ? '已整户卖出' : (gs.n === grp.a * 1000 ? `${grp.a} 户 · ${lineTxt(l)}` : `剩 ${num(gs.n)} 股 · ${lineTxt(l)}`);
        return { id: gs.id, l, yy: y(l), gone, txt, hit: hit.includes(gs.id) };
      }).sort((p, q) => p.yy - q.yy);
      items.forEach(it => g.push(`<line class="ml${it.gone ? ' gone' : ''}${it.hit ? ' hit' : ''}" x1="128" x2="334" y1="${f(it.yy)}" y2="${f(it.yy)}"/>`));
      const labs = [];
      items.forEach(it => { const last = labs[labs.length - 1]; if (last && it.yy - last.yy < 15 && !it.gone && !last.gone) { last.ids.push(it.id); last.hit = last.hit || it.hit; } else labs.push({ ids: [it.id], yy: it.yy, txt: it.txt, gone: it.gone, hit: it.hit }); });
      labs.forEach(lb => {
        const t = lb.ids.join('、') + ' · ' + (lb.ids.length > 1 ? lb.txt.replace(/^.*· /, '线 ') : lb.txt);
        g.push(`<text class="mt${lb.gone ? ' gone' : ''}${lb.hit ? ' hit' : ''}" x="334" y="${f(lb.yy - 5)}" text-anchor="end">${t}</text>`);
      });
      // 当前价格
      const py = y(price);
      g.push(`<line class="pl" x1="44" x2="334" y1="${f(py)}" y2="${f(py)}"/>`);
      g.push(`<rect class="pp${s.end ? ' fin' : ''}" x="64" y="${f(py - 12)}" width="60" height="24" rx="12"/><text class="pv" x="94" y="${f(py + 5)}" text-anchor="middle">${priceTxt(price)}</text>`);
      svg.innerHTML = g.join('');

      // 逐轮表
      const rws = [`<tr class="${nR === 0 && !s.end ? 'now' : ''}"><td class="n">起点</td><td class="n">$${D.P0}</td><td>${R.shock ? '外部卖单' : '没有外部卖单'}</td><td class="n">${num(R.shock)}</td><td class="n">${priceTxt(R.start)}</td></tr>`];
      for (let k = 0; k < nR; k++) {
        const r = R.rows[k];
        rws.push(`<tr class="${k === s.r ? 'now' : ''}"><td class="n">${k + 1}</td><td class="n">${priceTxt(r.at)}</td><td>${r.sold.map(x => x.id).join('、')}</td><td class="n">${num(r.tot)}</td><td class="n">${priceTxt(r.after)}</td></tr>`);
      }
      tb.innerHTML = rws.join('');
      let cum = 0; for (let k = 0; k < nR; k++) cum += R.rows[k].tot;
      $('fig2-ext').textContent = num(R.shock) + ' 股';
      $('fig2-tot').textContent = num(cum) + ' 股';
      const end = $('fig2-end');
      end.hidden = !s.end;
      end.textContent = s.end ? (R.total ? (R.rows[R.rows.length - 1].st.every(gs => gs.n === 0) ? '四批账户全部卖光' : '没有新的账户过线') + `，价格停在 ${usd(R.end)}` : `一轮也没有发生，价格停在 ${usd(R.end)}`) : '';
    }

    const STEPS = {}, runs = {};
    let cur = '';
    function pick() {
      cur = D.key(cfg);
      const R = D.ALL[cur];
      if (!STEPS[cur]) STEPS[cur] = stepsOf(R);
      if (!runs[cur]) {
        const box = document.createElement('div');
        box.className = 'f2-run'; box.dataset.k = cur;
        box.innerHTML = '<div class="pf-now" aria-live="polite"></div><div class="pf-ctrl"><button type="button" data-a="prev">上一轮</button><button type="button" class="pri" data-a="next">下一轮</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div><ol class="pf-steps"></ol>';
        runsEl.appendChild(box);
        const k = cur;
        runs[k] = stepper(box, { steps: STEPS[k], render(i, st) { if (k === cur) draw(R, st ? STEPS[k].length - 1 : i); } });
      }
      runsEl.querySelectorAll('.f2-run').forEach(x => x.classList.toggle('idle', x.dataset.k !== cur));
      if (isStatic()) runs[cur].apply(); else runs[cur].show(0);
    }
    fig.querySelectorAll('.f2-ctl .seg').forEach(sg => sg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const o = sg.dataset.o, v = o === 'mode' ? b.dataset.v : +b.dataset.v;
      sg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      if (cfg[o] === v) return;
      cfg[o] = v; pick();
    }));
    pick();
    tables(fig);
    window.S0804 = { D, fig2: { cfg, pick, runs, STEPS } };
  })();

  /* ---------- 图 3：单独高亮一个圈 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const sg = $('fig3-seg'), stage = $('fig3-st');
    sg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      const on = b.getAttribute('aria-pressed') !== 'true';
      sg.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(on && x === b)));
      if (on) stage.dataset.h = b.dataset.h; else delete stage.dataset.h;
    });
    tables(fig);
  })();
})();
