/* S10-06 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：两条路，同一笔日元（分步，6 步）；图 2：一条缝值不值得补（基差 × 杠杆率要求）；图 3 是静态时间线，不需要脚本 */
(function () {
  'use strict';
  const D = window.S1006Data, P = D.PATH, comma = D.comma, minus = D.minus;
  const { stepper, reveal, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  const f1 = v => comma(v, 1), int = v => comma(Math.round(v), 0);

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
        pick(bs[(i + d + bs.length) % bs.length], true);
      });
    });
    return () => bs.find(b => b.getAttribute('aria-checked') === 'true').dataset.v;
  }

  /* ---------- 图 1 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const stage = fig.querySelector('.pf-stage');
    const steps = [
      { label: '两条路，同一个终点', what: '上面一条是签远期，下面一条是借美元、换日元、存一年。左端是今天，右端是一年后。',
        why: `财务部要的，是一年后手里正好有 ${P.yen1} 亿日元付发票。`, learn: '先看两条路各自要做什么，最后比一年后的结果。' },
      { label: '第一条路：签远期', what: `今天和银行签约，1 美元换 ${P.F0} 日元，一年后交割。`,
        why: `一年后付 ${int(P.usd)} 万美元，收 ${P.yen1} 亿日元；今天不用付钱。`, learn: `${P.yen1} 亿 ÷ ${P.F0} = ${int(P.usd)} 万美元。` },
      { label: '第二条路：借入美元', what: `今天借入 ${f1(P.borrow)} 万美元。`,
        why: `美元利率 ${D.IU * 100}%，一年后要还 ${f1(P.borrow)} 万 × ${1 + D.IU} = ${int(P.repay)} 万美元。`, learn: '一年后付出的美元，和签远期一样多。' },
      { label: '按即期换成日元', what: `按 1 美元换 ${D.S} 日元，把借来的美元全部换成 ${P.yen0} 亿日元。`,
        why: '借来的钱全部换掉，今天不用掏自己的钱。', learn: '两条路今天动用的钱都是 0。' },
      { label: '日元存一年', what: `${P.yen0} 亿日元存进日本的银行，日元利率 ${D.IJ * 100}%。`,
        why: `一年后连本带息 ${P.yen0} 亿 × ${1 + D.IJ} = ${P.yen1} 亿日元，正好付发票。`, learn: '一年后收到的日元，也和签远期一样多。' },
      { label: '两条路的终点对齐', what: `一年后两条路都是付 ${int(P.usd)} 万美元、收 ${P.yen1} 亿日元，今天都不用掏钱。`,
        why: '结果一模一样，价格就必须一样，否则就有无风险的套利。', learn: `所以远期必须是 ${D.S} × ${1 + D.IJ} ÷ ${1 + D.IU} = ${P.F0}。` }
    ];
    const sp = stepper(fig, { steps, render(i, st) { reveal(stage, i + 1, st); } });
    fig.addEventListener('keydown', e => {
      if (isStatic() || e.target.closest('details')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); sp.show(sp.step + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); sp.show(sp.step - 1); }
    });
    tables(fig);
  })();

  /* ---------- 图 2 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const LO = 150.6, HI = 151.6, pos = v => ((v - LO) / (HI - LO) * 100).toFixed(2) + '%';
    $('fig2-ax').innerHTML = [150.75, 151.0, 151.25, 151.5].map(v => '<span style="left:' + pos(v) + '">' + v.toFixed(2) + '</span>').join('');
    $('fig2-par').style.left = pos(D.F(0));
    const xt = x => x === 0 ? '0' : minus(String(+(x * 100).toFixed(1)));
    let readX, readL;
    function show() {
      const c = D.cell(+readX(), +readL()), Lp = Math.round(c.L * 100) + '%', rp = (c.ret * 100).toFixed(1) + '%';
      $('fig2-fx').style.left = pos(c.f);
      $('fig2-fxv').textContent = c.f.toFixed(2);
      const gap = $('fig2-gap');
      gap.style.left = pos(c.f); gap.style.width = ((D.F(0) - c.f) / (HI - LO) * 100).toFixed(2) + '%';
      $('fig2-pay').innerHTML = c.none ? '按平价远期付 <b>' + comma(c.cost, 2) + ' 万</b>美元，不多不少'
        : '按 ' + c.f.toFixed(2) + ' 买 ' + D.YEN / 1e8 + ' 亿日元，付 <b>' + comma(c.cost, 2) + ' 万</b>美元，比平价多付 <b class="x">' + c.extra.toFixed(2) + ' 万</b>';
      $('fig2-pr').textContent = c.profit.toFixed(2) + ' 万美元';
      $('fig2-cap').textContent = f1(c.cap) + ' 万美元';
      $('fig2-ret').textContent = rp;
      const bar = $('fig2-rbar');
      bar.style.width = Math.min(100, c.ret / 0.2 * 100).toFixed(2) + '%';
      bar.classList.toggle('ok', c.worth);
      let s;
      if (c.none) s = '基差为 0：远期正好在平价上，银行走一遍第二条路一分钱也赚不到，没有缝可补';
      else {
        s = '基差 ' + xt(c.x) + ' 个百分点、杠杆率要求 ' + Lp + '：利润 ' + c.profit.toFixed(2) + ' 万美元，占用资本 ' + f1(c.cap) + ' 万，资本回报 ' + rp + '，' +
          (c.worth ? '高于 10% 的目标，值得做' : '低于 10% 的目标，不值得做');
        if (c.worth && c.ret < 0.11) s += '（刚过线）';
        s += c.worth ? '。会有银行来补这条缝' : '。这条缝就留在那里';
      }
      const v = $('fig2-say');
      v.textContent = s;
      v.classList.toggle('ok', c.worth);
    }
    readX = radios(fig, 'fig2-x', show);
    readL = radios(fig, 'fig2-l', show);
    show();
    tables(fig);
  })();
})();
