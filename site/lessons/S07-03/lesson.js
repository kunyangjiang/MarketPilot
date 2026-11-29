/* S07-03 的图。数字在 data.js；不自动播放。
 * 图 1：分步计数（4 步）；图 2：三组球，一个接一个地猜（每组 8 人 + 揭晓，可先替他猜）；
 * 图 3：同样三组球放进股票市场，价格固定 / 价格会动两种市场，配价格折线 */
(function () {
  'use strict';
  const D = window.S0703Data, ZH = D.ZH;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);
  /* 金额跟在汉字后面：「值 $56」「值约 $53.33」 */
  const U = x => { const s = D.usd(x); return s[0] === '$' ? ' ' + s : s; };
  const ballH = (b, extra) => '<i class="ball ' + (b === 'L' ? 'lt' : 'dk') + (extra ? ' ' + extra : '') + '" aria-hidden="true"></i>';
  const ballT = b => ballH(b) + '<span>' + ZH[b] + '</span>';
  const listZh = arr => arr.length ? arr.map(x => ZH[x]).join(' ') : '没有';

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：数一数，球来自哪个罐 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const cnt = (arr, k) => [...arr].filter(x => x === k).length;
    const n1A = cnt(D.ONE.A, 'L'), n1B = cnt(D.ONE.B, 'L');
    const n2A = cnt(D.TWO.A, 'LL'), n2B = cnt(D.TWO.B, 'LL');
    const n3A = cnt(D.TWO.A, 'LD'), n3B = cnt(D.TWO.B, 'LD');
    const pc = (a, b) => D.pct(a / (a + b));
    const steps = [
      { label: '每局摸一个球', what: `甲罐的 9 局里，约 ${n1A} 局摸到浅色、${9 - n1A} 局深色；乙罐反过来，${n1B} 浅 ${9 - n1B} 深。`, why: '甲罐三个球里有两个浅色，所以大约三分之二的局摸到浅色。', learn: '两列都是 9 局：事先两个罐子一样可能。',
        q: '每局摸一个球', two: false, keep: null },
      { label: '只留下「一个浅」', what: `你摸到一个浅色球。和它不符的格子变灰：甲罐剩 ${n1A} 局，乙罐剩 ${n1B} 局。`, why: `一共 ${n1A + n1B} 次摸到浅色，其中 ${n1A} 次来自甲罐。`, learn: `${n1A} 比 ${n1B}，甲罐${pc(n1A, n1B)}。`,
        q: '你看到：一个浅', two: false, keep: 'L', a: n1A, b: n1B },
      { label: '换成两个球', what: `每局摸两个球（摸完放回），只留下「两个浅」：甲罐约 ${n2A} 局，乙罐约 ${n2B} 局。`, why: `甲罐：9 × 2/3 × 2/3 = ${n2A}；乙罐：9 × 1/3 × 1/3 = ${n2B}。`, learn: `${n2A} 比 ${n2B}，甲罐 ${pc(n2A, n2B)}。`,
        q: '你看到：两个浅', two: true, keep: 'LL', a: n2A, b: n2B },
      { label: '一浅一深', what: `只留下「一浅一深」（先浅后深）：甲罐约 ${n3A} 局，乙罐约 ${n3B} 局。`, why: `甲罐：9 × 2/3 × 1/3 = ${n3A}；乙罐：9 × 1/3 × 2/3 = ${n3B}。`, learn: `${n3A} 比 ${n3B}，甲罐 ${pc(n3A, n3B)}：一个浅球和一个深球分量相同，互相抵消；净多一个是 2 比 1，净多两个是 4 比 1。`,
        q: '你看到：一浅一深', two: true, keep: 'LD', a: n3A, b: n3B }
    ];
    const cols = { A: fig.querySelector('.f1-col[data-u=A]'), B: fig.querySelector('.f1-col[data-u=B]') };
    function draw(i) {
      const s = steps[i];
      $('fig1-q').textContent = s.q;
      for (const u of ['A', 'B']) {
        const arr = s.two ? D.TWO[u] : [...D.ONE[u]];
        const lis = cols[u].querySelectorAll('.f1-g li');
        let n = 0;
        arr.forEach((x, j) => {
          const keep = !s.keep || x === s.keep;
          if (keep) n++;
          lis[j].innerHTML = [...x].map(b => ballH(b)).join('');
          lis[j].classList.toggle('off', !keep);
          lis[j].classList.toggle('on', !!s.keep && keep);
          lis[j].classList.toggle('two', s.two);
        });
        cols[u].querySelector('.f1-c b').textContent = n;
      }
      $('fig1-r').innerHTML = s.keep ? `<b>${s.a} 比 ${s.b}</b>甲罐的可能性${pc(s.a, s.b).replace(/^(\d)/, ' $1')}` : '<b>9 比 9</b>事先一半一半';
    }
    stepper(fig, { steps, render(i, st) { draw(st ? steps.length - 1 : i); } });
    tables(fig);
  })();

  /* ---------- 图 2：一个接一个地猜 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const RUNS = D.SC.map(s => D.fixedRun(s.balls));
    const rev = D.SC.map(() => []), pick = D.SC.map(() => []);
    const ppl = [...fig.querySelectorAll('.f2-ppl li')];
    let cur = 0;
    const runs = [];

    function stepsOf(k) {
      const s = D.SC[k], f = RUNS[k], c = D.count(s.balls), led = f.ledger;
      const st = f.rows.map((r, i) => {
        let learn;
        if (i === f.cas - 1) learn = `不管他摸到什么都会猜${r.g}。从这里起进入瀑布：猜测不再透露他的球。`;
        else if (r.inCas) learn = `这个「${r.g}」写进了公开记录，在账本里不算数：账本还停在 ${led.length} 个球上。`;
        else if (r.tie) learn = '打平时按自己的球猜，所以他的猜测公开了他的球。';
        else learn = '他的猜测和他的球一致，等于把球公开了。';
        return { label: `第 ${i + 1} 人`, what: `他摸到${ZH[r.b]}色球，只有他看得见。`,
          why: `推出来的球：${listZh(r.ledger)}；自己的球：${ZH[r.b]}。${D.net(r.e)}，甲罐${D.pct(r.post).replace(/^(\d)/, ' $1')}${r.tie ? '，打平按自己的球' : ''}。他写下「${r.g}」。`,
          learn };
      });
      const end = {
        一: '八个人全猜了甲，方向是对的；可账本里只有前两个人的两个浅球。',
        二: '八个人全猜了甲，全错了：前两个人都摸到了乙罐里唯一的那个浅色球，后面五个人手里的深球一个也没用上。',
        三: '前两人一甲一乙，打平；第 3、4 人连着猜甲，账本净多两个浅球，第 5 人起进入瀑布。'
      }[s.name];
      st.push({ label: '揭晓', what: `用的是${s.urn}罐。八个球：浅 ${c.L}、深 ${c.D}。`, why: end,
        learn: `公开记录有八个猜测，账本里的信息只有 ${led.length} 个球。` });
      return st;
    }
    const STEPS = D.SC.map((_, k) => stepsOf(k));

    function draw(k, i, st) {
      const s = D.SC[k], f = RUNS[k], n = 8;
      const last = st || i >= n;            // 揭晓：全部亮出
      const revealedUpTo = last ? n - 1 : (rev[k][i] ? i : i - 1);   // 已亮出猜测的最后一人
      ppl.forEach((li, j) => {
        const r = f.rows[j];
        const seen = last || j <= i;         // 球已出现
        const shown = j <= revealedUpTo;     // 猜测已写下
        li.classList.toggle('fut', !seen);
        li.classList.toggle('now', !last && j === i);
        li.classList.toggle('cas', shown && j >= f.cas - 1);
        li.querySelector('.pb').innerHTML = seen ? ballT(r.b) : '<span class="q">?</span>';
        li.querySelector('.pg').textContent = shown ? r.g : seen ? '?' : '';
        li.querySelector('.pt').textContent = shown && j === f.cas - 1 ? '瀑布从这里开始' : '';
      });
      const pub = [], led = [];
      for (let j = 0; j <= revealedUpTo; j++) {
        const r = f.rows[j];
        pub.push('<li><b>' + r.g + '</b></li>');
        led.push(j < f.cas - 1 ? '<li>' + ballT(f.ledger[j]) + '</li>' : '<li class="void"><s>不算数</s></li>');
      }
      $('fig2-pub').innerHTML = pub.join('') || '<li class="emp">还没有人写下</li>';
      $('fig2-led').innerHTML = led.join('') || '<li class="emp">空</li>';
      const nCount = Math.min(revealedUpTo + 1, f.cas ? f.cas - 1 : n), nVoid = revealedUpTo + 1 - nCount;
      $('fig2-sum').textContent = revealedUpTo < 0 ? '账本：空' : '账本：' + f.ledger.slice(0, nCount).map(x => ZH[x]).join(' ') + (nVoid > 0 ? `（之后的 ${nVoid} 个不算数）` : '');
      // 替他猜
      const ask = $('fig2-ask');
      if (!last && !rev[k][i]) {
        ask.innerHTML = `<span>替第 ${i + 1} 人猜：</span><button type="button" data-g="甲">甲</button><button type="button" data-g="乙">乙</button><button type="button" class="nog" data-g="">不猜，直接看</button>`;
      } else if (!last && pick[k][i]) {
        const same = pick[k][i] === f.rows[i].g;
        ask.innerHTML = `<span class="res">你猜「${pick[k][i]}」，${same ? '和他一样' : '和他不同'}</span>`;
      } else ask.innerHTML = '';
      ask.hidden = last;
      const end = $('fig2-end');
      end.hidden = !last;
      const c = D.count(s.balls), wrong = f.rows.every(r => r.g !== s.urn);
      end.className = 'f2-end' + (wrong ? ' bad' : '');
      end.innerHTML = `<b>用的是${s.urn}罐</b>八个球：浅 ${c.L}、深 ${c.D} · 写下「${s.urn}」的有 ${f.rows.filter(r => r.g === s.urn).length} 人`;
    }

    D.SC.forEach((s, k) => {
      const box = fig.querySelector('.f2-run[data-k="' + k + '"]');
      runs[k] = stepper(box, {
        steps: STEPS[k],
        render(i, st) { if (k === cur) draw(k, i, st); },
        reset() { rev[k] = []; pick[k] = []; },
        after(i) {
          // 还没亮出他的账：说明里只留「发生了什么」
          if (k !== cur || i >= 8 || rev[k][i]) return;
          const t = STEPS[k][i];
          box.querySelector('.pf-now').innerHTML = '<span class="nb">' + (i + 1) + '</span><strong>' + t.label + '</strong>' +
            '<span class="w1"><b>发生了什么</b>' + t.what + '</span><span class="w1"><b>换成你</b>前面的人写下了什么，你看得见。你会猜甲还是乙？</span>';
        }
      });
    });
    $('fig2-ask').addEventListener('click', e => {
      const b = e.target.closest('button[data-g]'); if (!b) return;
      const r = runs[cur], i = r.step;
      rev[cur][i] = true; pick[cur][i] = b.dataset.g;
      r.show(i);
      const nx = fig.querySelector('.f2-run[data-k="' + cur + '"] [data-a=next]');
      if (nx && !nx.disabled) nx.focus();
    });
    $('fig2-seg').addEventListener('click', e => {
      const b = e.target.closest('button[data-k]'); if (!b) return;
      cur = +b.dataset.k;
      $('fig2-seg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      fig.querySelectorAll('.f2-run').forEach(x => x.classList.toggle('idle', +x.dataset.k !== cur));
      runs[cur].apply();
    });
    runs[cur].apply();
    tables(fig);
  })();

  /* ---------- 图 3：让价格动起来 ---------- */
  (function () {
    const fig = $('fig3'); if (!fig) return;
    const ppl = [...fig.querySelectorAll('.f3-ppl li')];
    let mode = 'flex', k = 0;
    const DATA = { fixed: D.SC.map(s => D.fixedMkt(s.balls)), flex: D.SC.map(s => D.flexRun(s.balls)) };
    const FIX = D.SC.map(s => D.fixedRun(s.balls));
    const val = s => s.urn === '甲' ? D.HI : D.LO;
    const acts = rows => rows.every(r => r.act === '买') ? '买 ×8' : rows.map(r => r.act).join(' ');

    function stepsOf(m, kk) {
      const s = D.SC[kk], d = DATA[m][kk], fx = FIX[kk];
      const st = d.rows.map((r, i) => {
        const cmp = r.est > r.price ? '高于' : r.est < r.price ? '低于' : '正好等于';
        if (m === 'flex') return {
          label: `第 ${i + 1} 人`, what: `他摸到${ZH[r.b]}色球；眼前的价格是${U(r.price)}。`,
          why: `前面所有人的信息已经算进价格。加上自己的球，他算出股票值${U(r.est)}，${cmp}价格，所以${r.act}。`,
          learn: `他的${r.act}透露了他的球，做市商把价格调到${U(r.after)}。`
        };
        const f = fx.rows[i];
        return {
          label: `第 ${i + 1} 人`, what: `他摸到${ZH[r.b]}色球；价格固定在 $50。`,
          why: `推出来的球：${listZh(f.ledger)}；加上自己的球，他算出股票值${U(r.est)}，${r.tie ? '正好等于 $50；打平时按自己的球，' + r.act : cmp + ' $50，所以' + r.act}。`,
          learn: i === fx.cas - 1 ? '从这里起进入瀑布：不管摸到什么，他都会买。' : f.inCas ? '他已在瀑布里，这笔买单不透露他的球。' : '买就是猜甲，卖就是猜乙：这笔买卖还透露他的球。'
        };
      });
      const fl = DATA.flex[kk], fxm = DATA.fixed[kk], v = val(s);
      const why = m === 'flex'
        ? `价格会动时，八笔之后价格是${U(fl.final)}，往真实价值 $${v} 那边走。每个人都按自己的球买卖，信息一直在汇总，瀑布没有形成。`
        : (s.urn === '乙' ? `价格固定时，八个人全在 $50 买进，而股票只值 $${v}。` : `价格固定时，八个人的买卖是：${acts(fxm.rows)}；从第 ${fx.cas} 人起，不管摸到什么都买。`);
      st.push({ label: '揭晓', what: `用的是${s.urn}罐，股票值 $${v}。`, why,
        learn: `两种市场并排：价格固定是 ${acts(fxm.rows)}；价格会动是 ${acts(fl.rows)}，最后${U(fl.final)}。` });
      return st;
    }

    /* 价格折线：横轴第 0 至 8 人，纵轴 $40–$60。宽屏与窄屏各画一份，位置都由价格算出 */
    function chart(svg, W, narrow, rows, upto, last, v) {
      const L = narrow ? 44 : 58, R = W - (narrow ? 14 : 70), T = 18, B = 186;
      const x = j => L + j / 8 * (R - L), y = p => B - (p - 40) / 20 * (B - T);
      const f = n => n.toFixed(1), g = [];
      for (const p of [40, 45, 50, 55, 60]) g.push(`<line class="${p === 50 ? 'ref' : 'g'}" x1="${L}" x2="${R}" y1="${f(y(p))}" y2="${f(y(p))}"/><text class="ax" x="${L - 8}" y="${f(y(p) + 4)}" text-anchor="end">$${p}</text>`);
      for (let j = 1; j <= 8; j++) g.push(`<text class="ax" x="${f(x(j))}" y="${B + 20}" text-anchor="middle">${j}</text>`);
      g.push(`<text class="ax" x="${f(x(0))}" y="${B + 20}" text-anchor="middle">起点</text>`);
      g.push(`<text class="ax cap" x="${R}" y="${B + 38}" text-anchor="end">第几人交易之后</text>`);
      if (last) g.push(`<line class="tv" x1="${L}" x2="${R}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="tvl" x="${narrow ? L + 4 : R + 6}" y="${f(y(v) + (narrow ? (v > 50 ? 14 : -6) : 4))}" text-anchor="start">${narrow ? '真实价值 ' : '真实价值'}${narrow ? '$' + v : ''}</text>${narrow ? '' : `<text class="tvl" x="${R + 6}" y="${f(y(v) + 20)}">$${v}</text>`}`);
      const pts = [[0, 50]];
      for (let j = 0; j <= upto; j++) pts.push([j + 1, rows[j].after]);
      g.push(`<polyline class="pl" points="${pts.map(([j, p]) => f(x(j)) + ',' + f(y(p))).join(' ')}"/>`);
      pts.forEach(([j, p], n) => {
        const a = n ? rows[n - 1].act : '';
        g.push(`<circle class="pt ${a === '买' ? 'buy' : a === '卖' ? 'sell' : 'st'}${!last && n === pts.length - 1 && n ? ' cur' : ''}" cx="${f(x(j))}" cy="${f(y(p))}" r="${!last && n === pts.length - 1 && n ? 7 : 5}"/>`);
      });
      const [lj, lp] = pts[pts.length - 1];
      if (pts.length > 1) g.push(`<text class="pv" x="${f(x(lj))}" y="${f(y(lp) - 12)}" text-anchor="${lj === 8 ? 'end' : 'middle'}">${D.usd0(lp)}</text>`);
      svg.innerHTML = g.join('');
    }

    function draw(i, st) {
      const s = D.SC[k], d = DATA[mode][k], fx = FIX[k], last = st || i >= 8, upto = last ? 7 : i, v = val(s);
      ppl.forEach((li, j) => {
        const r = d.rows[j], seen = j <= upto;
        li.classList.toggle('fut', !seen);
        li.classList.toggle('now', !last && j === i);
        li.classList.toggle('cas', mode === 'fixed' && seen && j >= fx.cas - 1);
        li.querySelector('.pb').innerHTML = seen ? ballT(r.b) : '<span class="q">?</span>';
        const g = li.querySelector('.pg');
        g.textContent = seen ? (r.act === '买' ? '↑买' : '↓卖') : '';
        g.className = 'pg ' + (seen ? (r.act === '买' ? 'buy' : 'sell') : '');
        li.querySelector('.pt').textContent = seen ? '估' + D.usd(r.est).replace('约 ', '约') : '';
      });
      chart($('fig3-w'), 640, false, d.rows, upto, last, v);
      chart($('fig3-n'), 340, true, d.rows, upto, last, v);
      const cmp = $('fig3-cmp');
      cmp.hidden = !last;
      if (last) {
        const fl = DATA.flex[k], fxm = DATA.fixed[k];
        const nb = rows => rows.filter(r => r.act === '买').length;
        cmp.innerHTML = `<p class="cv">用的是${s.urn}罐 · 股票值 <b>$${v}</b></p>` +
          `<div class="cc${mode === 'fixed' ? ' on' : ''}"><p class="ck">价格固定 $50</p><p class="ca">${acts(fxm.rows)}</p><p class="cp">买 ${nb(fxm.rows)} 笔、卖 ${8 - nb(fxm.rows)} 笔 · 价格一直 $50</p></div>` +
          `<div class="cc${mode === 'flex' ? ' on' : ''}"><p class="ck">价格会动</p><p class="ca">${acts(fl.rows)}</p><p class="cp">买 ${nb(fl.rows)} 笔、卖 ${8 - nb(fl.rows)} 笔 · 最后${U(fl.final)}</p></div>`;
      }
    }

    const runs = {};
    ['fixed', 'flex'].forEach(m => D.SC.forEach((s, kk) => {
      const key = m + '-' + kk, box = fig.querySelector('.f3-run[data-r="' + key + '"]');
      runs[key] = stepper(box, { steps: stepsOf(m, kk), render(i, st) { if (m === mode && kk === k) draw(i, st); } });
    }));
    function pickRun() {
      const key = mode + '-' + k;
      fig.querySelectorAll('.f3-run').forEach(x => x.classList.toggle('idle', x.dataset.r !== key));
      fig.dataset.mode = mode;
      if (isStatic()) runs[key].apply(); else runs[key].show(0);   // 切换市场或情景时回到第一位
    }
    $('fig3-mode').addEventListener('click', e => {
      const b = e.target.closest('button[data-m]'); if (!b) return;
      mode = b.dataset.m;
      $('fig3-mode').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      pickRun();
    });
    $('fig3-seg').addEventListener('click', e => {
      const b = e.target.closest('button[data-k]'); if (!b) return;
      k = +b.dataset.k;
      $('fig3-seg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      pickRun();
    });
    fig.dataset.mode = mode;
    runs[mode + '-' + k].apply();
    tables(fig);
  })();

  window.S0703 = { D };
})();
