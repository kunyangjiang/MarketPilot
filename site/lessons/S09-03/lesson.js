/* S09-03 的图。不自动播放。
 * 图 1：保护圈关系图，按日期分步（数据在 history.js）；图 2、图 3：保护圈沙盘 M5、M6（模型在 liquidity.js，文字在 data.js）；
 * 图 4：传导环（静态，SVG 由页面配置生成）；图 5：贷款凭证，四步；图 6：分层时间线（SVG 由页面配置生成，这里加上点选与开关） */
(function () {
  'use strict';
  const H = window.S0903History, M = window.S0903Model, D = window.S0903Data;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const srcTag = (src, st) => '<span class="srcs-in">' + src.map(c => '<a href="#src-' + c + '">' + c + '</a>').join(' · ') + (st ? ' <b class="stt' + (st === '◐' ? ' half' : '') + '" title="' + (st === '✔' ? '读到了来源原文' : '只有二手概述，或来源说法不一') + '">' + st + '</b>' : '') + '</span>';

  // 静态版（减少动态效果、打印）时打开表格视图
  document.querySelectorAll('.pf details.tbl').forEach(d => { const st = s => { if (s) d.open = true; }; st(isStatic()); onMode(st); });

  /* ================= 图 1：保护圈 ================= */
  (function fig1() {
    const el = $('fig1'); if (!el) return;
    const stage = el.querySelector('.pf-stage');
    let layout = null, cur = 0, stat = false;
    function draw() {
      const P = H.POS[layout], ring = P.ring, step = stat ? H.GSTEPS.length - 1 : cur;
      const B = {}; Object.keys(H.NODES).forEach(id => { B[id] = H.boxOf(id, layout, step); });
      const labs = H.labelBoxes(layout, B, step);
      let s = '<svg viewBox="0 ' + (P.vy || 0) + ' ' + P.w + ' ' + (P.h - (P.vy || 0)) + '" role="img" aria-labelledby="fig1-st fig1-sd"><title id="fig1-st">1907 年 10 月的机构关系（简化）</title><desc id="fig1-sd">圈内是纽约清算所的直接会员；圈外是不是直接会员的信托公司等机构。清算代理、紧急援助、人事关联用不同的线表示；没有核实的关系只写标签、不画线。文字版见图下的表格。</desc>' +
        '<defs><marker id="f1-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#7A5CFF"/></marker></defs>';
      s += '<circle class="ring" cx="' + ring.x + '" cy="' + ring.y + '" r="' + ring.r + '"/>';
      labs.filter(l => l.kind !== 'mark').forEach(l => { s += '<text class="' + (l.kind === 'ring' ? 'ring-l' : 'zone-l') + '" x="' + l.x + '" y="' + (l.y + 5) + '" text-anchor="middle">' + l.t + '</text>'; });
      H.EDGES.forEach(e => {
        if (e.s > step) return;
        const pts = H.edgeGeom(e, layout, B).pts;
        let cls = 'e ' + e.type, lab = null;
        if (e.type === 'agency') { lab = H.edgeLabel(e, layout, step); if (e.end !== undefined && step >= e.end) cls += ' ended'; }
        if (!stat && e.s === step && step > 0) cls += ' new';
        s += '<g class="' + cls + '"><title>' + esc(e.tip) + '（' + e.src.join('、') + '）</title><polyline points="' + pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ') + '"' + (/^aid/.test(e.type) ? ' marker-end="url(#f1-ah)"' : '') + '/>';
        if (lab) {
          const at = P.elab && P.elab[e.id], a = pts[0], b = pts[pts.length - 1];
          const [lx, ly, anc] = at || [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 7, 'middle'];
          lab.forEach((t, i) => { s += '<text class="el" x="' + (+lx).toFixed(1) + '" y="' + (ly + i * 14).toFixed(1) + '" text-anchor="' + anc + '">' + t + '</text>'; });
        }
        s += '</g>';
      });
      Object.keys(H.NODES).forEach(id => {
        const n = H.NODES[id], b = B[id];
        if (n.ghost && step < H.GHOST) return;
        const cls = 'n m-' + n.m + (n.unk ? ' unk' : '') + (n.person ? ' person' : '') + (n.ghost ? ' ghost' : '') + (id === 'CH' ? ' hub' : '');
        const top = b.y - b.h / 2;
        s += '<g class="' + cls + '" data-id="' + id + '"><rect x="' + (b.x - b.w / 2) + '" y="' + top + '" width="' + b.w + '" height="' + b.h + '" rx="10"/>';
        let y = top + (n.ghost ? 20 : 22);
        b.lines.name.forEach(t => { s += '<text class="nn" x="' + b.x + '" y="' + y + '" text-anchor="middle">' + esc(t) + '</text>'; y += 17; });
        y += 1;
        b.lines.sub.forEach(t => { s += '<text class="ns' + (n.unk ? ' u' : '') + '" x="' + b.x + '" y="' + y + '" text-anchor="middle">' + esc(t) + '</text>'; y += 15; });
        s += '</g>';
      });
      labs.filter(l => l.kind === 'mark').forEach(l => {
        s += '<g class="mk' + (!stat && l.s === step ? ' cur' : '') + '"><rect x="' + (l.x - l.w / 2) + '" y="' + (l.y - 10) + '" width="' + l.w + '" height="20" rx="10"/><text x="' + l.x + '" y="' + (l.y + 4) + '" text-anchor="middle">' + esc(l.t) + '</text></g>';
      });
      stage.innerHTML = s + '</svg>';
    }
    const want = () => (stage.clientWidth < 600 ? 'narrow' : 'wide');
    layout = want();
    let t; window.addEventListener('resize', () => { clearTimeout(t); t = setTimeout(() => { const l = want(); if (l !== layout) { layout = l; draw(); } }, 120); });
    stepper(el, { steps: H.GSTEPS, render(step, st) { cur = step; stat = st; draw(); } });
  })();

  /* ================= 图 5：贷款凭证 ================= */
  (function fig5() {
    const el = $('fig5'); if (!el) return;
    const C = D.CERT, got = C.coll * C.ratio / 100;
    const steps = [
      { label: '甲欠乙', what: `甲银行今天在清算中欠乙银行 ${C.owe} 万美元。`, why: '会员之间每天轧差，差额平时用现金结清。', learn: '盯住甲金库里的现金。' },
      { label: '没有凭证时', what: `甲付出 ${C.owe} 万美元现金，金库少了 ${C.owe} 万。`, why: '没有别的东西可以用来结清差额。', learn: `这 ${C.owe} 万本来可以用来付给要取钱的存款人。` },
      { label: '有凭证时', what: `甲把市值 ${C.coll} 万美元的贷款抵押给清算所，领到 ${got} 万美元凭证，用凭证付给乙。`, why: `凭证按抵押品市值最多 ${C.ratio}% 发放：${C.coll} 万 × ${C.ratio}% = ${got} 万。`, learn: `金库里的 ${C.owe} 万美元现金留下，可以付给存款人。` },
      { label: '乙为什么接受', what: '乙收下凭证，不要求现金。', why: `凭证有 ${C.rate}% 的年息，又有全体会员的共同信用作保。`, learn: '凭证只发给会员，只在会员之间流通。' }
    ];
    const stage = el.querySelector('.pf-stage'), note = el.querySelector('.vnote'), cash = el.querySelector('.tok.cash');
    stepper(el, { steps, render(step, st) {
      const s1 = st ? steps.length : step + 1;
      reveal(stage, s1, st);
      cash.classList.toggle('alt', s1 >= 3);
      stage.dataset.v = s1 === 2 ? 'out' : s1 >= 3 ? 'kept' : 'full';
      note.textContent = s1 === 2 ? `付出 ${C.owe} 万，金库少了 ${C.owe} 万` : s1 >= 3 ? `${C.owe} 万现金留在金库，可以付给存款人` : `其中 ${C.owe} 万今天要用来结清差额吗？`;
    } });
  })();

  /* ================= 图 6：分层时间线 ================= */
  (function fig6() {
    const el = $('fig6'); if (!el) return;
    const det = el.querySelector('.f6-det');
    const nodes = [...el.querySelectorAll('g.nd')];
    function show(i) {
      const e = H.T[i];
      nodes.forEach(g => g.classList.toggle('sel', +g.dataset.i === i));
      det.innerHTML = '<p class="d"><b>' + esc(e.date) + '</b><span class="lane l-' + e.lane + '">' + H.LANES[e.lane].name + '</span>' + srcTag(e.src, e.st) + '</p><p>' + esc(e.text) + '</p>' +
        (e.diff ? '<p class="diff"><b>不同来源的说法</b>' + esc(e.diff) + '</p>' : '');
    }
    nodes.forEach(g => {
      const i = +g.dataset.i, e = H.T[i];
      g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button');
      g.setAttribute('aria-label', e.date + '，' + H.LANES[e.lane].name + '：' + e.text);
      g.addEventListener('click', () => show(i));
      g.addEventListener('focus', () => show(i));
      g.addEventListener('mouseenter', () => show(i));
      g.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); show(i); } });
    });
    const chips = [...el.querySelectorAll('.cats button')];
    let cat = null;
    chips.forEach(b => b.addEventListener('click', () => {
      cat = cat === b.dataset.cat ? null : b.dataset.cat;
      chips.forEach(c => c.setAttribute('aria-pressed', String(c.dataset.cat === cat)));
      el.classList.toggle('filtered', !!cat);
      nodes.forEach(g => g.classList.toggle('hit', g.dataset.cat === cat));
    }));
  })();

  /* ================= 图 2、图 3：保护圈沙盘（模型） ================= */
  function sandbox(fig) {
    const root = fig.querySelector('.sim'), scn = root.dataset.scn, q = s => root.querySelector(s);
    const fmt = M.fmt, NAMES = M.NAMES;
    const ui = { basis: null, path: 1, runs: null, steps: [], i: 0, revealed: null, pred: null };
    const out = q('.sb-out'), ctl = q('.sb-ctrl'), now = q('.sb-now'), cnt = q('.sb-bar .cnt'), go = q('[data-sb=go]');
    const btn = k => q('[data-sb=' + k + ']');

    function buildSteps() {
      const st = [];
      ui.runs.days.forEach((r, di) => {
        const who = ui.runs.days.length > 1 ? (di === 0 ? '甲 · 第 1 天' : '乙 · 第 2 天') + '：' : '';
        st.push({ day: di, k: -1, label: who + '提款 ' + fmt(r.W), what: '存款人今天要提 ' + fmt(r.W) + '。',
          why: di === 1 ? (ui.runs.extra ? '基础提款 ' + D.M6.base + '，甲停业后又多了 ' + D.M6.extra + '。' : '甲撑过了，乙只有基础提款 ' + D.M6.base + '。') : '恐慌：资产变现要打折。',
          learn: '先看这一天它最多能凑出多少现金：' + fmt(r.maxCash) + '。' });
        r.steps.forEach((x, k) => {
          const before = M.add(x.needAfter, x.cash);
          let label, what, why, learn;
          if (x.kind === 'C' || x.kind === 'B') { label = x.kind === 'C' ? '动用金库现金' : '提回存放同业'; what = label + ' ' + fmt(x.cash) + '。'; why = '这两项可以按面值立即付出。'; learn = '金库现金加存放同业一共只有 15：现金准备很薄。'; }
          else if (x.kind === 'borrow') { label = '紧急借款'; what = '以抵押贷款作抵押借入 ' + fmt(x.cash) + '（上限：估价 ' + fmt(r.input.appraisal) + ' × 75% = ' + fmt(x.cap) + '）。'; why = '还差 ' + fmt(before) + '；借款不打折。'; learn = '有借款渠道，就可以少甩卖资产。'; }
          else { label = x.kind === 'L' ? '叫回通知贷款' : '卖出证券'; what = label + '：面值 ' + fmt(x.face) + '，按 ' + Math.round(M.val(x.rate) * 100) + '% 收回 ' + fmt(x.cash) + '，损失 ' + fmt(x.loss) + '。'; why = '还差 ' + fmt(before) + '。' + (x.kind === 'S' && r.input.priorFireSale ? '前一天市场上已有甩卖，证券只能按七折卖。' : '恐慌中要打折才能变现。'); learn = '折价损失直接吃掉资本。'; }
          st.push({ day: di, k, label: who + label, what, why, learn });
        });
        st.push({ day: di, k: 99, label: who + (r.survived ? '撑过当天' : '停业'), what: r.survived ? '付清了全部提款 ' + fmt(r.W) + '。' : '最多付出 ' + fmt(r.paid) + '，还差 ' + fmt(r.short) + '，只能停业。',
          why: r.survived ? '当天的现金需求都凑齐了。' : '停业的直接原因是当天的现金缺口。', learn: r.survived ? '撑过当天不等于净资产为正，看下面的「模型净资产」。' : '停业不等于净资产为负，看下面的「模型净资产」。' });
      });
      ui.steps = st;
    }
    function bar(v, scale, cls, title) { const w = Math.max(0, M.val(v)) / scale * 100; return w > 0 ? '<i class="' + cls + '" style="width:' + w.toFixed(2) + '%" title="' + title + '"></i>' : ''; }
    // 一张资产负债表。r 为 null 时显示期初账目；upto：已执行到第几步付款（-1 = 还没开始）
    function sheet(r, upto, title, kVal) {
      const left = Object.assign({}, M.BOOK), paidBy = {}, lossBy = {}; let borrow = M.F(0), paid = M.F(0);
      if (r) r.steps.forEach((x, k) => { if (k > upto) return;
        if (x.kind === 'borrow') { borrow = x.cash; paid = M.add(paid, x.cash); return; }
        left[x.kind] = M.sub(left[x.kind], x.face); paidBy[x.kind] = x.cash; lossBy[x.kind] = x.loss; paid = M.add(paid, x.cash); });
      const finished = r && upto >= r.steps.length;
      const kShow = kVal === null ? 40 : kVal;
      const rows = ['C', 'B', 'L', 'S', 'K', 'O'].map(k => {
        const book = M.BOOK[k]; let segs;
        if (k === 'K') segs = bar(M.F(kShow), 40, 'rem', '剩余') + bar(M.sub(book, M.F(kShow)), 40, 'imp', '减值');
        else segs = bar(left[k], 40, 'rem', '剩余') + bar(paidBy[k] || M.F(0), 40, 'out', '已变现付出') + bar(lossBy[k] || M.F(0), 40, 'loss', '折价损失');
        const v = k === 'K' ? (kVal === null ? '账面 40 · 真实价值未知（25–40）' : (kShow !== 40 ? '账面 40 → ' + kShow : '40')) : fmt(left[k]) + (lossBy[k] && !M.isZero(lossBy[k]) ? '（损失 ' + fmt(lossBy[k]) + '）' : '');
        return '<div class="r"><span class="k">' + NAMES[k] + '</span><span class="bar">' + segs + '</span><span class="v">' + v + '</span></div>';
      }).join('');
      const dep = M.sub(M.DEPOSITS, paid);
      let nwTxt = '当天结束后计算', neg = false, lb = null, v = null;
      if (finished) {
        if (kVal === null) nwTxt = '揭晓前未知：在 ' + fmt(r.at(25).nw) + ' 到 ' + fmt(r.at(40).nw) + ' 之间';
        else { v = r.at(kVal); nwTxt = fmt(v.nw); neg = v.nw.n < 0; lb = M.label(r, v); }
      }
      return '<div class="sheet"><div class="sh-h">' + title + '</div><div class="cols"><div class="col"><div class="ch">资产</div>' + rows + '</div>' +
        '<div class="col"><div class="ch">负债与净资产</div>' +
        '<div class="r"><span class="k">存款</span><span class="bar">' + bar(dep, 100, 'rem', '剩余存款') + bar(paid, 100, 'out', '已付出') + '</span><span class="v">' + fmt(dep) + '（已付 ' + fmt(paid) + '）</span></div>' +
        '<div class="r"><span class="k">紧急借款</span><span class="bar">' + bar(borrow, 100, 'brw', '紧急借款') + '</span><span class="v">' + fmt(borrow) + '</span></div>' +
        '<div class="read"><div><b>当日可付现金（最多）</b><span class="big">' + (r ? fmt(r.maxCash) : '—') + '</span><small>' + (r ? '需求 ' + fmt(r.W) + '：这是流动性' : '开始后计算') + '</small></div>' +
        '<div><b>模型净资产（按当前资产价值假设）</b><span class="big' + (neg ? ' neg' : '') + (v ? '' : ' txt') + '">' + nwTxt + '</span><small>这是对偿付能力的条件性估计，不是证据</small></div></div>' +
        (lb ? '<p class="lbl ' + lb.tone + '">' + lb.text + (lb.why ? '<br><span>' + lb.why + '</span>' : '') + '</p>' : '') +
        '</div></div></div>';
    }
    function m5Extra(r, k) {
      const v = r.at(k), key = ui.basis + '-' + k;
      let s = D.M5.after[key] ? '<p class="xtra">' + D.M5.after[key] + '</p>' : '';
      if (!M.isZero(v.gap)) s += '<div class="gap"><p>抵押品覆盖缺口 ' + fmt(v.gap) + '（借款 ' + fmt(r.borrow) + ' − 抵押品 ' + fmt(v.kValue) + '）。这不等于出借人的实际信用损失，还取决于：</p><ol>' + D.M5.gapWhy.map(x => '<li>' + x + '</li>').join('') + '</ol><p>本模型不模拟法律追偿。</p></div>';
      return s;
    }
    function paint() {
      const days = ui.runs ? ui.runs.days : null;
      if (!days) {
        out.innerHTML = sheet(null, -1, scn === 'M6' ? '信托公司甲、乙（期初，两家相同）' : '信托公司甲（期初）', 40);
        ctl.hidden = true; q('.sb-reveal') && (q('.sb-reveal').hidden = true); return;
      }
      ctl.hidden = false;
      const st = ui.steps[ui.i], last = ui.i >= ui.steps.length - 1;
      const kVal = scn === 'M5' ? ui.revealed : 40;
      out.innerHTML = days.map((r, di) => {
        if (st.day < di) return '<div class="sheet wait"><div class="sh-h">信托公司乙 · 第 2 天</div><p>甲的第 1 天结束后才开始。</p></div>';
        const upto = st.day > di || st.k === 99 ? r.steps.length : st.k;
        return sheet(r, upto, days.length > 1 ? (di === 0 ? '信托公司甲 · 第 1 天' : '信托公司乙 · 第 2 天（资产与甲相同）') : '信托公司甲', kVal) +
          (scn === 'M5' && ui.revealed !== null && upto >= r.steps.length ? m5Extra(r, ui.revealed) : '');
      }).join('');
      now.innerHTML = '<span class="nb">' + (ui.i + 1) + '</span><strong>' + esc(st.label) + '</strong><span class="w1"><b>发生了什么</b>' + esc(st.what) + '</span><span class="w1"><b>为什么</b>' + esc(st.why) + '</span><span class="w1 lrn"><b>要看出什么</b>' + esc(st.learn) + '</span>';
      cnt.textContent = (ui.i + 1) + ' / ' + ui.steps.length;
      btn('next').disabled = last; btn('prev').disabled = ui.i === 0; btn('end').disabled = last;
      if (scn === 'M5') {
        const rv = q('.sb-reveal');
        rv.hidden = !last;
        rv.innerHTML = ui.revealed === null
          ? '<p>你按 ' + ui.basis + ' 估价放了款。现在可以揭晓这笔抵押贷款的真实价值。</p><button type="button" class="pri" data-rv="rand">揭晓真实价值</button>'
          : '<p>这笔抵押贷款的真实价值是 <b>' + ui.revealed + '</b>。</p><button type="button" data-rv="other">看另一种真实值（' + (ui.revealed === 40 ? 25 : 40) + '）</button>';
        fig.querySelector('.sb-hist').hidden = ui.revealed === null;
      } else {
        const pr = q('.sb-predres');
        if (last && ui.pred !== null) {
          const ans = ui.runs.days[1].survived ? 0 : 1;
          pr.hidden = false;
          pr.innerHTML = '你的预测：<b>' + D.M6.opts[ui.pred] + '</b>。' + (ui.pred === ans ? '和模型的结果一致。' : '模型的结果是：<b>' + D.M6.opts[ans] + '</b>。看看上面每一步的「为什么」。');
        } else pr.hidden = true;
      }
    }
    function start() {
      if (scn === 'M6') { const m = M.runM6(ui.path); ui.runs = { days: [m.a, m.b], extra: m.extra }; }
      else ui.runs = { days: [M.runDay({ W: D.M5.W, panic: true, channel: true, appraisal: ui.basis, trueK: 40 })] };
      ui.revealed = null; ui.i = 0;
      buildSteps(); paint();
    }
    function reset() {
      ui.runs = null; ui.pred = null; ui.revealed = null;
      if (scn === 'M5') fig.querySelector('.sb-hist').hidden = true; else { q('.sb-pred').hidden = true; q('.sb-predres').hidden = true; }
      paint();
    }
    function ask() {
      const box = q('.sb-pred');
      if (!q('[data-sb=predon]').checked) { box.hidden = true; ui.pred = null; start(); btn('next').focus(); return; }
      ui.runs = null; paint();
      box.hidden = false;
      box.innerHTML = '<p><b>先猜一猜</b>' + D.M6.ask + '</p>' + D.M6.opts.map((o, i) => '<button type="button" data-p="' + i + '">' + o + '</button>').join('');
      box.querySelector('button').focus();
    }
    root.querySelectorAll('input[type=radio]').forEach(i => i.addEventListener('change', e => {
      if (scn === 'M5') { ui.basis = +e.target.value; go.disabled = false; const n = q('.go-n'); if (n) n.hidden = true; }
      else ui.path = +e.target.value;
      reset();
    }));
    go.addEventListener('click', () => { if (scn === 'M6') ask(); else { if (ui.basis === null) return; start(); btn('next').focus(); } });
    if (scn === 'M6') q('.sb-pred').addEventListener('click', e => { const b = e.target.closest('[data-p]'); if (!b) return; ui.pred = +b.dataset.p; q('.sb-pred').hidden = true; start(); btn('next').focus(); });
    btn('next').addEventListener('click', () => { if (ui.i < ui.steps.length - 1) { ui.i++; paint(); } });
    btn('prev').addEventListener('click', () => { if (ui.i > 0) { ui.i--; paint(); } });
    btn('end').addEventListener('click', () => { ui.i = ui.steps.length - 1; paint(); });
    btn('again').addEventListener('click', () => { reset(); go.focus(); });
    if (scn === 'M5') q('.sb-reveal').addEventListener('click', e => {
      const b = e.target.closest('[data-rv]'); if (!b) return;
      ui.revealed = b.dataset.rv === 'rand' ? (Math.random() < 0.5 ? 25 : 40) : (ui.revealed === 40 ? 25 : 40);
      paint();
    });
    const checked = root.querySelector('input[type=radio]:checked');
    if (scn === 'M5' && checked) { ui.basis = +checked.value; go.disabled = false; }
    if (scn === 'M6' && checked) ui.path = +checked.value;
    paint();
    fig.__sandbox = { ui, start, reveal: v => { ui.revealed = v; paint(); } };
  }
  ['fig2', 'fig3'].forEach(id => { const f = $(id); if (f) sandbox(f); });
})();
