/* S04-06 的图。数字在 data.js；不自动播放。
 * 图 1、图 3、图 4：分步；图 2：四排按钮 + 三个快捷情景，换按钮时数字直接更新，不做过渡 */
(function () {
  'use strict';
  const D = window.S0406Data, usd = D.usd, pc = D.pc, pcs = D.pcs;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const ns = 'http://www.w3.org/2000/svg';

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  const vA = D.value(D.A), vB = D.value(D.B), MID = D.MIDPS;

  /* ---------- 图 1：同一家公司，两份假设 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const stage = fig.querySelector('.pf-stage');
    const S = [
      { label: '两人都同意的事实', what: '今年收入 $100 亿，公司没有借债、共 5 亿股，每新投进去 $1，以后每年多带来 $0.15 的税后利润。', why: '甲和乙研究的是同一家公司，手里的事实一模一样。', learn: '分歧不在事实上。' },
      { label: '前 5 年增长率', what: '甲 10%，乙 5%。', why: '甲相信新产品会卖得好；乙看到竞争对手在降价。', learn: '两个数差 5 个百分点，各有各的道理。' },
      { label: '税后利润率', what: '甲 12%，乙 10%。', why: '甲认为规模大了成本会降；乙认为利润会被挤压。', learn: '每个数只差一点，没有谁在胡来。' },
      { label: '折现率', what: '甲 8%，乙 10%。', why: '甲认为公司经营稳定，值得用低一点的折现率；乙认为前景更难预测。', learn: '折现率从哪里来，留到后面讲风险与回报的时候。' },
      { label: '终值增长率', what: '甲 3%，乙 2%。', why: '第 6 年起公司永远按这个速度增长。', learn: '远期增长停在哪里，也是一个假设。' },
      { label: '两份估值', what: `甲算出每股 ${usd(vA.ps)}，乙算出每股 ${usd(vB.ps)}；市盈率 ${vA.pe.toFixed(1)} 倍对 ${vB.pe.toFixed(1)} 倍。`, why: '同一套流程，只换了四个输入。', learn: '四个看上去都不大的分歧叠在一起，差了一倍。市盈率只是把这些假设压缩成了一个数。' }
    ];
    stepper(fig, { steps: S, render(i, st) { reveal(stage, i + 1, st); } });
    tables(fig);
  })();

  /* ---------- 图 2：估值调节台 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const keys = ['g', 'm', 'r', 'gt'];
    const cur = { ...D.MID };
    const groups = {}; keys.forEach(k => groups[k] = $('fig2-' + k));
    function sync() {
      keys.forEach(k => groups[k].querySelectorAll('button').forEach(b => { const on = Math.abs(+b.dataset.v - cur[k]) < 1e-9; b.setAttribute('aria-checked', String(on)); b.tabIndex = on ? 0 : -1; }));
      fig.querySelectorAll('#fig2-pre button').forEach(b => b.setAttribute('aria-pressed', String(keys.every(k => Math.abs(D[b.dataset.p][k] - cur[k]) < 1e-9))));
    }
    function draw() {
      const o = D.value(cur);
      $('fig2-ps').textContent = usd(o.ps);
      $('fig2-sh').textContent = pc(o.share);
      $('fig2-pe').textContent = o.pe.toFixed(1) + ' 倍';
      $('fig2-v').textContent = D.f2(o.v) + ' 亿美元';
      $('fig2-b1').style.width = (o.pv / D.MAXV * 100).toFixed(2) + '%';
      $('fig2-b2').style.width = (o.pvtv / D.MAXV * 100).toFixed(2) + '%';
      $('fig2-st').innerHTML = `<b>每股价值 ${D.f2(o.ps)} 美元</b>　终值占比 ${pc(o.share)}；价值的 ${pc(1 - o.share)} 来自前 5 年，其余在第 6 年起的终值里`;
      sync();
    }
    keys.forEach(k => {
      const g = groups[k], bs = [...g.querySelectorAll('button')];
      const pick = i => { cur[k] = +bs[i].dataset.v; draw(); bs[i].focus(); };
      g.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { cur[k] = +b.dataset.v; draw(); } });
      g.addEventListener('keydown', e => {
        const i = bs.indexOf(document.activeElement); if (i < 0) return;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); pick((i + 1) % bs.length); }
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); pick((i + bs.length - 1) % bs.length); }
      });
    });
    $('fig2-pre').addEventListener('click', e => {
      const b = e.target.closest('button[data-p]'); if (!b) return;
      Object.assign(cur, D[b.dataset.p]); draw();
    });
    draw(); tables(fig);
    window.S0406Fig2 = { cur, draw };
  })();

  /* ---------- 图 3：龙卷风图 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const T = D.TORNADO, LO = 20, HI = 52;
    const rows = T.map(t => ({ name: t.name, sub: `${pcs(t.loV)} / ${pcs(t.hiV)}`, lo: t.lo, hi: t.hi }));
    const all = { name: '四个数一起动', sub: '乙的四个值 / 甲的四个值', lo: D.ALL.lo, hi: D.ALL.hi, all: true };
    const sum = T.reduce((a, t) => a + t.span, 0);
    function wide(n) {
      const L = 190, R = 596, Tp = 40, rh = 44;
      const x = v => L + (v - LO) / (HI - LO) * (R - L);
      const g = [];
      for (let v = 20; v <= 50; v += 5) g.push(`<line class="gr" x1="${x(v).toFixed(1)}" x2="${x(v).toFixed(1)}" y1="${Tp - 8}" y2="${Tp + rh * 6 - 14}"/><text class="ax" x="${x(v).toFixed(1)}" y="${Tp - 14}" text-anchor="middle">$${v}</text>`);
      const all5 = rows.concat([all]);
      all5.forEach((r, i) => {
        if (i >= n) return;
        const y = Tp + i * rh + (r.all ? 14 : 0);
        g.push(`<text class="nm" x="8" y="${y + 13}">${r.name}</text><text class="sb" x="8" y="${y + 30}">${r.sub}</text>`);
        g.push(`<rect class="blo" x="${x(r.lo).toFixed(1)}" y="${y + 4}" width="${(x(MID) - x(r.lo)).toFixed(1)}" height="22"/><rect class="bhi" x="${x(MID).toFixed(1)}" y="${y + 4}" width="${(x(r.hi) - x(MID)).toFixed(1)}" height="22"/>`);
        g.push(`<text class="vl" x="${(x(r.lo) - 6).toFixed(1)}" y="${y + 20}" text-anchor="end">${usd(r.lo)}</text><text class="vl" x="${(x(r.hi) + 6).toFixed(1)}" y="${y + 20}">${usd(r.hi)}</text>`);
      });
      g.push(`<line class="mid" x1="${x(MID).toFixed(1)}" x2="${x(MID).toFixed(1)}" y1="${Tp - 8}" y2="${Tp + rh * 6 - 14}"/><text class="midl" x="${x(MID).toFixed(1)}" y="${Tp + rh * 6 + 2}" text-anchor="middle">中间情景 ${usd(MID)}</text>`);
      if (n >= 5) g.push(`<text class="note" x="8" y="${Tp + rh * 6 + 30}">四根单项横条加起来 ${usd(sum)}，一起动是 ${usd(D.ALL.hi - D.ALL.lo)}</text>`);
      $('fig3-w').innerHTML = g.join('');
    }
    function narrow(n) {
      const L = 18, R = 296, Tp = 34, rh = 62;
      const x = v => L + (v - LO) / (HI - LO) * (R - L);
      const g = [];
      for (let v = 20; v <= 50; v += 10) g.push(`<line class="gr" x1="${x(v).toFixed(1)}" x2="${x(v).toFixed(1)}" y1="${Tp - 8}" y2="${Tp + rh * 5 - 6}"/><text class="ax" x="${x(v).toFixed(1)}" y="${Tp - 14}" text-anchor="middle">$${v}</text>`);
      rows.concat([all]).forEach((r, i) => {
        if (i >= n) return;
        const y = Tp + i * rh + (r.all ? 0 : 0);
        g.push(`<text class="nm" x="4" y="${y + 6}">${r.name}　<tspan class="sb">${r.sub}</tspan></text>`);
        g.push(`<rect class="blo" x="${x(r.lo).toFixed(1)}" y="${y + 14}" width="${(x(MID) - x(r.lo)).toFixed(1)}" height="20"/><rect class="bhi" x="${x(MID).toFixed(1)}" y="${y + 14}" width="${(x(r.hi) - x(MID)).toFixed(1)}" height="20"/>`);
        g.push(`<text class="vl" x="${(x(r.lo) - 4).toFixed(1)}" y="${y + 29}" text-anchor="end">${usd(r.lo)}</text><text class="vl" x="${(x(r.hi) + 4).toFixed(1)}" y="${y + 29}">${usd(r.hi)}</text>`);
      });
      g.push(`<line class="mid" x1="${x(MID).toFixed(1)}" x2="${x(MID).toFixed(1)}" y1="${Tp - 8}" y2="${Tp + rh * 5 - 6}"/><text class="midl" x="${x(MID).toFixed(1)}" y="${Tp + rh * 5 + 8}" text-anchor="middle">中间情景 ${usd(MID)}</text>`);
      if (n >= 5) g.push(`<text class="note" x="4" y="${Tp + rh * 5 + 32}">四根加起来 ${usd(sum)}，一起动是 ${usd(D.ALL.hi - D.ALL.lo)}</text>`);
      $('fig3-n').innerHTML = g.join('');
    }
    const S = [
      { label: '先看中间情景', what: `其他三个数都留在中间情景，每股价值 ${usd(MID)}。`, why: '一次只动一个数，其余不变。', learn: '这条竖线是比较的基准。' },
      { label: '折现率', what: `乙的 10% 得 ${usd(T[0].lo)}，甲的 8% 得 ${usd(T[0].hi)}，两端相差 ${usd(T[0].span)}。`, why: '八成多的价值在终值里，钱等得越久，对折现率越敏感。', learn: '这一根最长：折现率最敏感。' },
      { label: '税后利润率', what: `10% 得 ${usd(T[1].lo)}，12% 得 ${usd(T[1].hi)}，两端相差 ${usd(T[1].span)}。`, why: '每一年的利润、再投资和自由现金流都和它成正比。', learn: '第二长。' },
      { label: '前 5 年增长率', what: `5% 得 ${usd(T[2].lo)}，10% 得 ${usd(T[2].hi)}，两端相差 ${usd(T[2].span)}。`, why: '增长要靠再投资来换，多长的部分被多投的钱抵掉一块。', learn: '甲乙在这个数上差了 5 个百分点，影响却只排第三。' },
      { label: '终值增长率', what: `2% 得 ${usd(T[3].lo)}，3% 得 ${usd(T[3].hi)}，两端相差 ${usd(T[3].span)}。`, why: '同样要连着再投资一起算，永远的增长不是免费的。', learn: '最短：在这两位分析师的分歧之下，它最不关键。' },
      { label: '四个数一起动', what: `从 ${usd(D.ALL.lo)} 到 ${usd(D.ALL.hi)}，相差 ${usd(D.ALL.hi - D.ALL.lo)}。`, why: `四根单项横条加起来是 ${usd(sum)}，一起动时还多一点。`, learn: '这几个数会互相放大：利润率高了，每一个百分点的增长带来的现金也多了。' }
    ];
    stepper(fig, { steps: S, render(i, st) { const n = st ? 5 : i; wide(n); narrow(n); } });
    tables(fig);
  })();

  /* ---------- 图 4：戴尔评估案的四个数 ---------- */
  (function () {
    const fig = $('fig4'); if (!fig) return;
    const LO = 10, HI = 30;
    const stepOf = { deal: 2, hub: 3, cor: 4, court: 5 };
    const item = k => D.DELL.find(d => d.k === k);
    function wide(step) {
      const L = 40, R = 600, Y = 112, x = v => L + (v - LO) / (HI - LO) * (R - L);
      const g = [`<line class="ax" x1="${L}" x2="${R}" y1="${Y}" y2="${Y}"/>`];
      for (let v = 10; v <= 30; v += 5) g.push(`<line class="tk" x1="${x(v)}" x2="${x(v)}" y1="${Y - 5}" y2="${Y + 5}"/><text class="tl" x="${x(v)}" y="${Y + 22}" text-anchor="middle">$${v}</text>`);
      const above = { deal: 1, court: 1 };
      D.DELL.forEach(d => {
        if (step < stepOf[d.k]) return;
        const cx = x(d.p).toFixed(1), up = above[d.k];
        const now = step === stepOf[d.k];
        g.push(`<line class="pk${now ? ' now' : ''}" x1="${cx}" x2="${cx}" y1="${up ? 78 : Y}" y2="${up ? Y : 136}"/><circle class="dot${now ? ' now' : ''}" cx="${cx}" cy="${Y}" r="6"/>`);
        if (up) g.push(`<text class="nm" x="${cx}" y="42" text-anchor="middle">${d.t}</text><text class="pv" x="${cx}" y="66" text-anchor="middle">${usd(d.p)}</text>`);
        else g.push(`<text class="pv" x="${cx}" y="156" text-anchor="middle">${usd(d.p)}</text><text class="nm" x="${cx}" y="176" text-anchor="middle">${d.t}</text>`);
      });
      if (step >= 6) g.push(`<path class="br" d="M${x(12.68).toFixed(1)} 192 v10 H${x(28.61).toFixed(1)} v-10"/><text class="brl" x="${((x(12.68) + x(28.61)) / 2).toFixed(1)}" y="222" text-anchor="middle">相差约 280 亿美元</text>`);
      $('fig4-w').innerHTML = g.join('');
    }
    function narrow(step) {
      const X = 60, T0 = 30, B0 = 370, y = v => B0 - (v - LO) / (HI - LO) * (B0 - T0);
      const g = [`<line class="ax" x1="${X}" x2="${X}" y1="${T0}" y2="${B0}"/>`];
      for (let v = 10; v <= 30; v += 5) g.push(`<line class="tk" x1="${X - 5}" x2="${X + 5}" y1="${y(v)}" y2="${y(v)}"/><text class="tl" x="${X - 10}" y="${y(v) + 4}" text-anchor="end">$${v}</text>`);
      const shown = D.DELL.filter(d => step >= stepOf[d.k]).sort((a, b) => a.p - b.p);
      const slot = []; shown.forEach((d, i) => { const yy = y(d.p); slot[i] = i === 0 ? yy : Math.min(yy, slot[i - 1] - 50); });
      shown.forEach((d, i) => {
        const now = step === stepOf[d.k], yy = y(d.p);
        g.push(`<polyline class="pk${now ? ' now' : ''}" points="${X},${yy.toFixed(1)} 110,${yy.toFixed(1)} 124,${slot[i].toFixed(1)}"/><circle class="dot${now ? ' now' : ''}" cx="${X}" cy="${yy.toFixed(1)}" r="6"/>`);
        g.push(`<text class="pv" x="130" y="${(slot[i] - 2).toFixed(1)}">${usd(d.p)}</text><text class="nm" x="130" y="${(slot[i] + 16).toFixed(1)}">${d.t}</text>`);
      });
      if (step >= 6) g.push(`<path class="br" d="M${X - 36} ${y(12.68).toFixed(1)} h-8 V${y(28.61).toFixed(1)} h8"/>`);
      $('fig4-n').innerHTML = g.join('');
    }
    const S = [
      { label: '一条价格轴', what: '横轴是每股价格，从 $10 到 $30。', why: '只放判决书里的数，不画股价走势。', learn: '下面依次标出四个数。' },
      { label: '合并价', what: '买方按每股 $13.75 现金买下公众股东的股票，2013 年 10 月 29 日完成合并。', why: '不同意这个价格并按法定程序提出要求的股东，可以请法院判定公允价值。', learn: '这是大家都拿得到的价。' },
      { label: '公司一方的专家', what: '哈伯德教授用 DCF 估出每股 $12.68。', why: '他采用了成本节约实现 25% 的预测版本，终值增长率 2%。', learn: '比合并价还低。' },
      { label: '股东一方的专家', what: '康奈尔教授用 DCF 估出每股 $28.61。', why: '同一种方法，估的是同一家公司、同一天。', learn: '是前者的约 2.26 倍。' },
      { label: '衡平法院的判定', what: '法官用了两套他认为可靠的预测，算出每股 $16.43 和 $18.81，各占一半，得 $17.62。', why: '比合并价 $13.75 高约 28%。', learn: '法官没有把任何一份报告原样接受。' },
      { label: '两位专家相差多远', what: '$12.68 与 $28.61 之间，约 17.65 亿股，相差约 280 亿美元。', why: '判决书写道：两位杰出的估值学者，运用相似的原则，意见相差 126%。', learn: '2017 年 12 月，特拉华州最高法院部分推翻了这份判决，发回重审。' }
    ];
    stepper(fig, {
      steps: S,
      render(i, st) { const s = st ? 6 : i + 1; wide(s); narrow(s); $('fig4-gap').hidden = s < 6; }
    });
    tables(fig);
  })();

  window.S0406 = { D };
})();
