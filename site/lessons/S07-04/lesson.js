/* S07-04 的图。数字在 data.js；不自动播放。
 * 图 1、图 2：四格圆环 + 逐日表，一天一步，各有两种设定；图 3：两种规则同时在场的折线，一天一步 */
(function () {
  'use strict';
  const D = window.S0704Data, usd = D.usd, sh = D.sh, num = D.num;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }
  const chg = x => x === 0 ? '价格不动' : (x > 0 ? '上调 ' : '下调 ') + usd(Math.abs(x));

  /* ---------- 图 1、图 2 ---------- */
  // 每一天的四格文字。kind = value：看与估值的差距；trend：看前一天的涨跌
  function cells(kind, r) {
    const a = usd(Math.abs(r.sig));
    if (kind === 'value') return [
      ['价格变动', `价格 ${usd(r.prev)}，比估值高 ${a}`],
      ['规则读出', `价值型读出「贵了 ${a}」`],
      ['交易', r.did === 0 ? '没有可卖的了' : r.capped ? `要卖 ${num(r.want)} 股，只能卖 ${num(r.did)} 股` : `卖出 ${num(r.did)} 股`],
      ['这笔交易改变价格', r.ch === 0 ? `价格不动，停在 ${usd(r.close)}` : `${chg(r.ch)}，收在 ${usd(r.close)}`]
    ];
    return [
      ['价格变动', `价格前一天涨了 ${a}`],
      ['规则读出', `趋势型读出「涨了 ${a}」`],
      ['交易', r.did === 0 ? '仓位已满，买不了' : r.capped ? `要买 ${num(r.want)} 股，只能买 ${num(r.did)} 股` : `买进 ${num(r.did)} 股`],
      ['这笔交易改变价格', r.ch === 0 ? `价格不动，停在 ${usd(r.close)}` : `${chg(r.ch)}，收在 ${usd(r.close)}`]
    ];
  }
  const SETS = {
    fig1: {
      free: { kind: 'value', rows: D.G1, gain: '−0.5', unit: D.UNIT, sig: '比估值高', summary: {
        label: '合计', what: '四天合计卖出 18,750 股，离第 0 天被买走的 20,000 股还差 1,250 股。',
        why: '差距一旦归零，规则就不再给出交易。照这样走下去，合计会正好是 20,000 股，价格回到 $50。', learn: '增益是 −0.5：每一圈的变动都是差距的一半，方向相反，循环会自己停下。', text: '四天合计卖出 18,750 股，还差 1,250 股；增益 −0.5' } },
      cap: { kind: 'value', rows: D.G1c, gain: '−0.5', unit: D.UNIT, sig: '比估值高', summary: {
        label: '停在半路', what: `他们一共只有 ${num(D.SELL_CAP)} 股可卖，价格停在 $50.80，离估值还有 $0.80。`,
        why: '差距还在，规则还说要卖，可是没有东西可卖了。', learn: '第三环做不到，负反馈停在半路。', text: '价格停在 $50.80，比估值高 $0.80：第三环断了' } }
    },
    fig2: {
      slow: { kind: 'trend', rows: D.G2, gain: '+0.5', unit: D.UNIT, summary: {
        label: '走到 $54', what: '四天之后收在 $53.875，还在往 $54 靠。',
        why: '$2 + $1 + $0.50 + … = $4：价格最后走到 $54，比只有冲击时多出整整 $2。', learn: '增益小于 1 的正反馈，只是把冲击放大几倍，然后自己衰减。', text: '最后走到 $54：$2 + $1 + $0.50 + … = $4' } },
      fast: { kind: 'trend', rows: D.G2c, gain: '+1.5', unit: D.HEAVY, summary: {
        label: '停在 $61', what: `价格停在 $61，比估值高 $11；趋势型已经持有 ${num(D.HOLD_CAP)} 股，到了上限。`,
        why: '规则还在给出买入的信号，可是仓位已经满了，第三环断了。', learn: '增益大于 1 的循环不会自己停，要靠某一环断掉。', text: '价格停在 $61：仓位已满，第三环断了' } }
    }
  };
  function dayStep(kind, r, i, o) {
    const c = cells(kind, r), a = usd(Math.abs(r.sig));
    let what, why, learn;
    if (kind === 'value') {
      what = `前一天收在 ${usd(r.prev)}，比估值 $${D.V} 高 ${a}。价值型读出「贵了 ${a}」，` + (r.did === 0 ? `想卖 ${num(r.want)} 股，可是已经没有可卖的了。` : r.capped ? `规则要卖 ${num(r.want)} 股，可是只剩 ${num(r.did)} 股可卖。` : `卖出 ${num(r.did)} 股。`);
      why = r.did === 0 ? '没有卖单，价格不动。' : `每高于估值 $1 卖 ${num(D.UNIT)} 股；净卖出每 1,000 股价格下调 $0.10：${chg(r.ch)}，收在 ${usd(r.close)}。`;
      learn = r.did === 0 ? '差距还在，规则还在给信号，可是第三环断了。' : r.capped ? '第三环做不到：规则要卖的比能卖的多。'
        : i === 0 ? `差距 ${a} 引出 −${usd(Math.abs(r.ch))}：变动是差距的一半，方向相反，增益 −0.5。` : '差距变小了，第三环卖得更少，第四环挪得更少。';
    } else {
      what = `价格前一天涨了 ${a}。趋势型读出「涨了 ${a}」，` + (r.did === 0 ? `规则要买 ${num(r.want)} 股，可是仓位已满，买进 0 股。` : r.capped ? `规则要买 ${num(r.want)} 股，可是离 ${num(D.HOLD_CAP)} 股的上限只剩 ${num(r.did)} 股，只买了这么多。` : `买进 ${num(r.did)} 股。`);
      why = r.did === 0 ? '没有买单，价格不动。' : `每涨 $1 买 ${num(o.unit)} 股；净买入每 1,000 股价格上调 $0.10：${chg(r.ch)}，收在 ${usd(r.close)}。`;
      learn = r.did === 0 ? '规则还在给出买入的信号，可是第三环断了，价格停住。' : r.capped ? '第三环断了：仓位的上限挡住了循环。'
        : o.gain === '+0.5' ? (i === 0 ? '变动是上一圈的一半，方向相同：增益 +0.5。' : '每一圈都比上一圈弱，加起来是个有限的数。')
          : '增益 +1.5：每一圈都比上一圈大，循环自己不会停。';
    }
    return { label: `第 ${r.day} 天`, what, why, learn, cells: c, day: i, off: r.did === 0 || r.capped };
  }

  function cyc(fig, key) {
    const set = SETS[key], modes = Object.keys(set);
    const cellEl = [...fig.querySelectorAll('.cy-cells li')];
    const tbody = fig.querySelector('.cy-t tbody');
    const sigH = fig.querySelector('.c-s');
    const runs = {};
    let cur = modes[0];
    function steps(m) {
      const s = set[m];
      const arr = s.rows.map((r, i) => dayStep(s.kind, r, i, s));
      arr.push({ label: s.summary.label, what: s.summary.what, why: s.summary.why, learn: s.summary.learn, sum: true });
      return arr;
    }
    const ST = {}; modes.forEach(m => ST[m] = steps(m));
    function draw(m, i, isSt) {
      const s = set[m], st = ST[m][i], n = s.rows.length;
      const last = isSt || st.sum;
      const di = last ? n - 1 : i;              // 圆环显示哪一天
      const day = ST[m][di];
      cellEl.forEach((li, k) => {
        li.querySelector('.ck').textContent = day.cells[k][0];
        li.querySelector('.cv').textContent = day.cells[k][1];
        li.classList.toggle('brk', k === 2 && day.off);
        li.classList.toggle('dim', last);
      });
      fig.querySelector('.cy-g b').textContent = s.gain;
      sigH.textContent = s.kind === 'value' ? '比估值高' : '前一天涨了';
      tbody.innerHTML = s.rows.map((r, j) => {
        const show = j <= di;
        const act = r.did === 0 ? '0' : (r.dir > 0 ? '买 ' : '卖 ') + num(r.did) + (r.capped ? '<small>（要' + (r.dir > 0 ? '买 ' : '卖 ') + num(r.want) + '）</small>' : '');
        return '<tr class="' + (show ? '' : 'fut') + (j === di && !last ? ' now' : '') + '"><td class="n">' + r.day + '</td><td class="n c-s">' + usd(Math.abs(r.sig)) + '</td><td class="n' + (r.dir > 0 ? '' : ' sl') + '">' + act + '</td><td class="n c-p">' + (r.ch === 0 ? '0' : (r.ch > 0 ? '+' : '−') + usd(Math.abs(r.ch))) + '</td><td class="n">' + usd(r.close) + '</td></tr>';
      }).join('');
      const sm = fig.querySelector('.cy-sum');
      sm.textContent = last ? s.summary.text : '';
      sm.hidden = !last;
    }
    modes.forEach(m => {
      const box = fig.querySelector('.cy-run[data-m=' + m + ']');
      runs[m] = stepper(box, { steps: ST[m], render(i, st) { if (m === cur) draw(m, st ? ST[m].length - 1 : i, st); } });
    });
    function pick(m) {
      cur = m;
      fig.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      fig.querySelectorAll('.cy-run').forEach(b => b.classList.toggle('idle', b.dataset.m !== m));
      runs[m].apply();
    }
    fig.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => pick(b.dataset.m)));
    pick(cur);
    tables(fig);
  }
  cyc($('fig1'), 'fig1');
  cyc($('fig2'), 'fig2');

  /* ---------- 图 3：两种循环同时在场 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const M = D.mix, rows = M.rows;
    const act = n => n === 0 ? '不交易' : (n > 0 ? '买进 ' : '卖出 ') + num(Math.abs(n)) + ' 股';
    const sgn = n => n === 0 ? '0' : (n > 0 ? '+' : '−') + num(Math.abs(n));
    const steps = rows.map(r => {
      const gap = D.r6(r.prev - D.V), chg1 = D.r6(r.prev - r.pp);
      const vs = gap > 0 ? `价格高于估值 ${usd(gap)}` : gap < 0 ? `价格低于估值 ${usd(-gap)}` : '价格已回到估值';
      const ts = chg1 > 0 ? `前一天涨了 ${usd(chg1)}` : chg1 < 0 ? `前一天跌了 ${usd(-chg1)}` : '前一天没涨没跌';
      let learn = '';
      if (r.day === 1) learn = '两边正好抵消，价格一动不动：回归慢了一拍。';
      else if (r.day === 2) learn = '趋势型这天不动，只剩价值型在拉，回归才开始。';
      else if (r.day === 3) learn = '价格回到估值 $50，可是趋势型还在卖。';
      else if (r.day === 4) learn = '价值型不动了，趋势型接着卖：价格冲过了估值。';
      else if (r.day === 5) learn = '价值型开始买，趋势型还在卖，两边又抵消。';
      else if (r.day === 6) learn = '价格慢慢往 $50 靠。';
      else if (r.day === 7) learn = '这次是两边一起买：价格回到 $50。';
      else learn = '价格在 $50 两边摆，每摆一次，偏离缩到上一次的四分之一：摆幅从 $2 缩到 $0.125。';
      return { label: `第 ${r.day} 天`, what: `价值型：${vs}，${act(r.v)}；趋势型：${ts}，${act(r.t)}。合计${r.net === 0 ? '为 0' : act(r.net).replace(' 股', ' 股')}。`,
        why: `${r.net === 0 ? '净买卖为 0，价格不动' : `净${r.net > 0 ? '买入' : '卖出'} ${num(Math.abs(r.net))} 股，价格${r.net > 0 ? '上调 ' : '下调 '}${usd(Math.abs(D.r6(r.net * D.PX)))}`}，收在 ${usd(r.close)}。`, learn };
    });
    const TAG = { 4: '冲过估值', 8: '摆幅从 $2 缩到 $0.125' };

    function chart(svg, W, narrow, upto) {
      const L = narrow ? 46 : 58, R = W - (narrow ? 14 : 24), T = 30, B = 200, LO = 49, HI = 52.5;
      const x = j => L + j / 8 * (R - L), y = p => B - (p - LO) / (HI - LO) * (B - T);
      const f = n => n.toFixed(1), g = [];
      for (const p of [49, 51, 52]) g.push(`<line class="g" x1="${L}" x2="${R}" y1="${f(y(p))}" y2="${f(y(p))}"/><text class="ax" x="${L - 8}" y="${f(y(p) + 4)}" text-anchor="end">$${p}</text>`);
      g.push(`<line class="va" x1="${L}" x2="${R}" y1="${f(y(50))}" y2="${f(y(50))}"/><text class="ax vl" x="${L - 8}" y="${f(y(50) + 4)}" text-anchor="end">$50</text><text class="vl2" x="${R}" y="${f(y(50) + 15)}" text-anchor="end">估值 $50</text>`);
      g.push(`<text class="ax" x="${f(x(0))}" y="${B + 20}" text-anchor="middle">第 0 天</text>`);
      for (let j = 1; j <= 8; j++) g.push(`<text class="ax" x="${f(x(j))}" y="${B + 20}" text-anchor="middle">${j}</text>`);
      // 对照：只有价值型
      const refPts = [[0, D.P0], ...M.ref.map((p, i) => [i + 1, p])];
      g.push(`<polyline class="rl" points="${refPts.map(([j, p]) => f(x(j)) + ',' + f(y(p))).join(' ')}"/>`);
      refPts.forEach(([j, p]) => g.push(`<path class="rp" d="M${f(x(j))} ${f(y(p) - 5)}l5 5-5 5-5-5z"/>`));
      // 本路径
      const pts = [[0, D.P0]]; for (let j = 0; j <= upto; j++) pts.push([j + 1, rows[j].close]);
      g.push(`<polyline class="pl" points="${pts.map(([j, p]) => f(x(j)) + ',' + f(y(p))).join(' ')}"/>`);
      pts.forEach(([j, p], n) => g.push(`<circle class="pt${n === pts.length - 1 && n ? ' cur' : ''}" cx="${f(x(j))}" cy="${f(y(p))}" r="${n === pts.length - 1 && n ? 7 : 5}"/>`));
      const [lj, lp] = pts[pts.length - 1];
      const below = lp < D.V;
      g.push(`<text class="pv" x="${f(x(lj))}" y="${f(y(lp) + (below ? 24 : -14))}" text-anchor="${lj >= 7 ? 'end' : 'middle'}">${usd(lp)}</text>`);
      svg.innerHTML = g.join('');
    }
    function draw(i, st) {
      const last = st, upto = last ? 7 : i, r = rows[upto];
      chart($('fig3-w'), 640, false, upto);
      chart($('fig3-n'), 340, true, upto);
      $('fig3-v').textContent = act(r.v).replace(' 股', '');
      $('fig3-t2').textContent = act(r.t).replace(' 股', '');
      $('fig3-n2').textContent = r.net === 0 ? '0' : act(r.net).replace(' 股', '');
      $('fig3-c').textContent = usd(r.close);
      const tag = $('fig3-tag'), day = upto + 1;
      const t = last ? TAG[8] : TAG[day];
      tag.hidden = !t; tag.textContent = t || '';
    }
    stepper(fig, { steps, render(i, st) { draw(i, st); } });
    tables(fig);
  })();

  window.S0704 = { D };
})();
