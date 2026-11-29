/* S05-01 的四张图。数字在 data.js；图 1、图 2 是分步图，图 3、图 4 是按钮选择。不自动播放 */
(function () {
  'use strict';
  const D = window.S0501Data, Y = D.yen, usd = D.usd, pct = D.pct;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  /* 按钮组：点按或左右键切换 */
  function seg(group, pick) {
    const bs = [...group.querySelectorAll('button[data-k]')];
    const set = b => { bs.forEach(x => x.setAttribute('aria-pressed', String(x === b))); pick(b.dataset.k); };
    group.addEventListener('click', e => { const b = e.target.closest('button[data-k]'); if (b) set(b); });
    group.addEventListener('keydown', e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const i = bs.indexOf(document.activeElement); if (i < 0) return;
      const j = (i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length;
      e.preventDefault(); bs[j].focus(); set(bs[j]);
    });
  }

  /* ---------- 图 1：一张成绩单，三个数 ---------- */
  (function () {
    const el = $('fig1'); if (!el) return;
    const stage = el.querySelector('.pf-stage'), v = D.vals;
    stepper(el, {
      steps: [
        { label: '四年的回报', what: `四根柱子是四年的回报：+40%、+30%、−50%、+12%；虚线是它们的算术平均 ${pct(D.A, 0)}。`, why: '四个数加起来 32%，除以 4。', learn: '「平均每年 8%」没有算错。' },
        { label: '钱的变化', what: `$10,000 依次变成 ${v.slice(1).map(x => usd(x)).join('、')}。`, why: '每年的回报是连乘上去的，不是加上去的。', learn: `四年下来只多了 ${usd(v[4] - v[0])}。` },
        { label: '两条对照线', what: `每年稳稳 ${pct(D.STEADY, 0)} 的甲，四年后约 ${usd(D.steady[4])}；每年 ${pct(D.G, 2)} 的直线，四年后正好是 ${usd(v[4])}。`, why: `后一个增长率就是几何平均 ${pct(D.G, 2)}。`, learn: '算术平均 8%，几何平均 0.48%：差别全来自起伏。' },
        { label: '最深的一跤', what: `最高点 ${usd(v[D.ddPk])}，之后的最低点 ${usd(v[D.ddTr])}，两点之间跌掉 ${pct(D.mdd, 0)}。`, why: '回撤要从一个最高点量到它之后的最低点。', learn: `这就是最大回撤 ${pct(D.mdd, 0)}。` },
        { label: '离平均值多远', what: `每根柱子离 8% 的距离是 ${D.dev.map(x => D.sgn(x)).join('、')} 个百分点。`, why: '平方、取平均、开平方，得到标准差。', learn: `标准差约 ${Math.round(D.sdp * 100)} 个百分点（除以 4）。` }
      ],
      render(i, s) { reveal(stage, i + 1, s); }
    });
    tables(el);
  })();

  /* ---------- 图 2：一美元换成日元之后 ---------- */
  (function () {
    const el = $('fig2'); if (!el) return;
    const stage = el.querySelector('.pf-stage');
    stepper(el, {
      steps: [
        { label: '折线', what: `2011 年 10 月 28 日换成日元的 $1，按每天的汇率折回多少美元，画到 2026 年 11 月 13 日。`, why: '数据是联储公布的每日纽约中午买入汇率，没有报价的日子不画点。', learn: '这条线先升后降，大部分时间在 $1 以下。' },
        { label: '最高点与最低点', what: `最高点是 ${D.date(Y.peak.d)}，1 美元换 ${Y.peak.r} 日元；最低点是 ${D.date(Y.trough.d)}，1 美元换 ${Y.trough.r} 日元，折回约 ${usd(Y.val(Y.trough.r), 2)}。`, why: '最高点之后的最低点，就是最大回撤的两端。', learn: `最大回撤约 ${pct(Y.mdd, 1)}。` },
        { label: '回撤带', what: `折线下方是每一天离此前最高点有多远；最深 −${pct(Y.mdd, 1)}，末端 ${D.date(Y.last.d)} 约 −${pct(Y.ddLast, 1)}。`, why: `从最低点回到起点，需再涨约 ${pct(Y.back, 0)}。`, learn: '尚未回本。' },
        { label: '同一段数据的波动率', what: `${Y.n.toLocaleString('en-US')} 个日回报，标准差约 ${pct(Y.sd, 2)}，乘以 252 的平方根，年化约 ${pct(Y.ann, 1)}。`, why: '波动率衡量每一段晃动有多大，不管方向。', learn: '年化不到 10% 的晃动，同样能走出超过一半的回撤。' }
      ],
      render(i, s) { reveal(stage, i + 1, s); }
    });
    tables(el);
  })();

  /* ---------- 图 3：同样平均 8%，换一个波动率 ---------- */
  (function () {
    const el = $('fig3'); if (!el) return;
    const sets = [...el.querySelectorAll('.f3-set')], out = $('fig3-out');
    const txt = [];
    sets.forEach(s => { const r = [...s.querySelectorAll('.f3-read div')].map(d => d.querySelector('dt').textContent + ' ' + d.querySelector('dd').textContent); txt.push(r.join('；')); });
    seg($('fig3-seg'), k => {
      sets.forEach((s, i) => { s.hidden = i !== +k; });
      out.textContent = '波动率 ' + (+k ? pct(D.SIG[k], 0) : '0') + '：' + txt[k];
    });
    tables(el);
  })();

  /* ---------- 图 4：尾巴有多厚 ---------- */
  (function () {
    const el = $('fig4'); if (!el) return;
    const bars = $('fig4-bars'), ax = $('fig4-ax');
    let k = 4, log = false;
    const rows = [
      { nm: '正态分布的预测', sub: '数学计算', f: D.normal, c: 'nm0' },
      { nm: '肥尾教学模型', sub: 't 分布，自由度 4，教学模型', f: D.t4, c: 'md' },
      { nm: '日元 2000–2026 实际', sub: '联储 H.10 · 真实数据', f: D.yenTail, c: 'ac' }
    ];
    function draw() {
      const vals = rows.map(r => r.f(k)), mx = Math.max.apply(null, vals);
      bars.innerHTML = rows.map((r, i) => {
        const w = log ? (Math.log10(vals[i]) + 3) / 6 : vals[i] / mx;
        return '<li class="' + r.c + '"><span class="nm">' + r.nm + '<small>' + r.sub + '</small></span><span class="tr"><i style="width:' + Math.max(0.3, w * 100).toFixed(2) + '%"></i></span><b class="v">' + D.days(vals[i]) + '</b></li>';
      }).join('');
      ax.textContent = log ? '对数刻度：从每万日 0.001 天到 1,000 天，每格差 10 倍' : '普通刻度：最长的柱子为这一档里最大的数；正态分布的柱子在 4、5 个标准差几乎看不见';
      $('fig4-live').textContent = '超出 ' + k + ' 个标准差，每 10,000 个交易日：' + rows.map((r, i) => r.nm + ' ' + D.days(vals[i]) + ' 天').join('；');
    }
    seg($('fig4-k'), v => { k = +v; draw(); });
    seg($('fig4-sc'), v => { log = v === 'log'; draw(); });
    draw();
    tables(el);
  })();
})();
