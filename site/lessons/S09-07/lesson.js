/* S09-07 的图。数字在 data.js；不自动播放，只在读者操作时更新。
 * 图 1：一圈六环，点按方框看说明；图 2：出借人的估价 × 提款；图 3：给甲多少，送还是借 */
(function () {
  'use strict';
  const D = window.S0907Data, fmt = D.fmt;
  const { isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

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
    fig.classList.add('js');
    const say = $('fig1-say');
    const nodes = [...fig.querySelectorAll('g.nd')];
    function pick(i) {
      nodes.forEach(n => { const on = +n.dataset.i === i; n.classList.toggle('on', on); n.setAttribute('aria-pressed', String(on)); });
      const n = D.RING[i];
      say.hidden = false;
      say.innerHTML = '<b>' + n.t + '</b>' + n.s;
    }
    nodes.forEach(n => {
      n.addEventListener('click', () => pick(+n.dataset.i));
      n.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(+n.dataset.i); } });
    });
  })();

  /* ---------- 图 2 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    let readV, readW;
    const MAX = 9, w100 = v => (v / MAX * 100).toFixed(2) + '%';
    const pct = w => Math.round(w * 100) + '%';
    function show() {
      const c = D.cell2(+readW(), readV()), v = c.v;
      $('fig2-need').style.width = w100(c.need);
      $('fig2-sec').style.width = w100(v.sec);
      $('fig2-loan').style.width = w100(v.loan);
      $('fig2-mk2').style.left = w100(c.need);
      $('fig2-needv').textContent = c.need + ' 亿';
      $('fig2-capv').textContent = v.cap + ' 亿';
      $('fig2-needs').textContent = '提款 ' + pct(c.w) + ' × 存款 ' + D.DEP + ' − 现金 ' + D.CASH;
      $('fig2-caps').innerHTML = '<i class="k sec"></i>证券 ' + v.sec + '　<i class="k loan"></i>贷款 ' + v.loan + '　<i class="k mk"></i>要借的数';
      $('fig2-ok').textContent = c.ok ? '付得清' : '付不清，差 ' + c.gap + ' 亿';
      $('fig2-ok').classList.toggle('bad', !c.ok);
      $('fig2-eq').textContent = fmt(c.eq) + ' 亿';
      $('fig2-eq').classList.toggle('bad', c.eq < 0);
      $('fig2-say').textContent = '提款 ' + pct(c.w) + '：要借 ' + c.need + ' 亿，按「' + v.t + '」最多能借 ' + v.cap + ' 亿。' +
        (c.ok ? '借得够，一张证券、一笔贷款都不用卖，按市价算的权益仍是 ' + fmt(c.eq) + ' 亿'
              : '还差 ' + c.gap + ' 亿，付不清；资产按急售价清算，权益是 ' + fmt(c.eq) + ' 亿，和一天之内全部甩卖一样');
    }
    readV = radios(fig, 'fig2-v', show);
    readW = radios(fig, 'fig2-w', show);
    show();
    tables(fig);
  })();

  /* ---------- 图 3 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    let readG, readM;
    function show() {
      const G = +readG(), lend = readM() === 'lend', r = D.rows3.find(x => x.G === G);
      const st = r.rep.map(x => x.def ? 'df' : 'ok');
      ['A', 'B', 'C'].forEach((k, i) => {
        const g = $('fig3-' + k);
        g.setAttribute('class', 'dot ' + st[i] + (i === 0 && lend && r.tomorrow ? ' tm' : ''));
      });
      $('fig3-lA').textContent = r.rep[0].def ? '违约' : lend && r.tomorrow ? '付清，明天欠 ' + G : '付清';
      ['B', 'C'].forEach((k, i) => { $('fig3-l' + k).textContent = r.rep[i + 1].def ? '违约' : '缓冲剩 ' + r.buf; });
      $('fig3-eb').textContent = '甲还 ' + r.paid;
      $('fig3-ec').textContent = '甲还 ' + r.paid;
      $('fig3-d').textContent = r.d === 0 ? '0 家' : r.d + ' 家（' + r.who + '）';
      $('fig3-b').textContent = r.bcDef ? '0，且违约' : String(r.buf);
      const lost = lend ? r.lend : r.give;
      $('fig3-p').textContent = String(lost);
      let s;
      if (G === 0) s = '什么都不给：三家都违约，外部债权人少拿 ' + r.extLoss + '，乙和丙的缓冲全部用光';
      else if (r.d === 0) s = '给 ' + G + '：没有人违约，甲还清乙、丙各 ' + r.paid + '，乙和丙的缓冲原封不动';
      else s = '给 ' + G + '：只有' + r.who + '违约，外部债权人一分不少，甲还给乙、丙各 ' + r.paid + '，' + (r.buf === 0 ? '乙和丙正好用光缓冲' : '乙和丙各剩缓冲 ' + r.buf);
      if (G > 0) {
        if (!lend) s += '；出钱的一方少了 ' + G;
        else if (r.tomorrow) s += '；可甲除了今天的收入没有别的资产，明天还不出这 ' + G + '，出借的一方同样少了 ' + G + '，借和送没有区别';
        else s += '；甲今天已经违约，借出的 ' + G + ' 也收不回，出借的一方同样少了 ' + G;
      } else if (lend) s += '；不给钱，送和借没有区别';
      $('fig3-say').textContent = s;
    }
    readG = radios(fig, 'fig3-g', show);
    readM = radios(fig, 'fig3-m', show);
    show();
    tables(fig);
  })();
})();
