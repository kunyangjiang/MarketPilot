// S11-02 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 模型与数字只有一份：site/lessons/S11-02/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，算出开场的数字、图 2 的折线、图 3 的方格和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S11-02', 'data.js'), 'utf8'), box);
const D = box.window.S1102Data;
const { pc, sh, num } = D;
const f1 = x => (Math.round(x * 10) / 10).toString();
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;
const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const attr = o => JSON.stringify(o).replace(/&/g, '&amp;').replace(/"/g, '&quot;');

/* ---------- 共用的计算（成本 0、次日生效） ---------- */
const U = D.universe(1, 0), SUM = D.summary(U), BEST = SUM.best, BR = D.RULES[BEST.i];
const H7 = D.hold(BEST.j);
const U1 = D.universe(1, 0.001), SUM1 = D.summary(U1);
const pick = (Us, j, R) => Us.find(x => x.j === j && JSON.stringify(D.RULES[x.i]) === JSON.stringify(R));
const RB = D.runBest(U);

/* ---------- 开场：形式 B，文字排版。一张漂亮的成绩单，旁边一个分数：1,280 选 1 ---------- */
const hero = `    <figure class="h112 card" aria-labelledby="h112-cap">
      <p class="h112-k"><span>一份五年的回测报告</span><span class="h112-tag">模拟</span></p>
      <div class="h112-body">
        <div class="h112-rep">
          <p class="h112-rule">从低点涨 ${BR.x}% 买进<br>从高点跌 ${BR.x}% 卖出</p>
          <dl class="h112-m">
            <div><dt>平均每年</dt><dd>${pc(BEST.IS.ann)}</dd></div>
            <div class="hi"><dt>夏普比率</dt><dd>${sh(BEST.IS.sh)}</dd></div>
            <div><dt>最大回撤</dt><dd>${pc(BEST.IS.mdd)}</dd></div>
          </dl>
          <p class="h112-vs">一直持有：每年 ${pc(H7.IS.ann)}，最大回撤 ${pc(H7.IS.mdd)}</p>
        </div>
        <p class="h112-frac" id="h112-cap" aria-label="它是 ${num(U.length)} 次尝试里最好的一次"><b>1</b><i aria-hidden="true"></i><span>${num(U.length)}</span><small aria-hidden="true">次尝试里最好的一次</small></p>
      </div>
      <p class="h112-say">那只股票并不存在，每天的涨跌是随机数</p>
      <p class="h112-src">本课的模拟：${D.NS} 只随机生成的股票 × ${D.RULES.length} 条规则</p>
    </figure>`;

/* ---------- 图 1：回测实验室（交互；读数与图由 lesson.js 现算，这里放控件、初值和表格视图） ---------- */
const opt = (v, t, sel) => `<option value="${v}"${sel ? ' selected' : ''}>${t}</option>`;
const seg = (id, lab, vals) => `<span class="sg"><span class="sgl" id="${id}-l">${lab}</span><span class="seg" role="group" aria-labelledby="${id}-l" id="${id}">${vals.map(([v, t], i) => `<button type="button" data-v="${v}" aria-pressed="${i === 0}">${t}</button>`).join('')}</span></span>`;
const K0 = D.KINDS[0];
const walk = [];
const wrow = (lab, x, hold) => walk.push(`<tr><td>${lab}</td><td class="n">${pc(x.IS.ann)}</td><td class="n">${sh(x.IS.sh)}</td><td class="n">${pc(x.IS.mdd)}</td><td class="n">${hold ? '—' : x.IS.perYear.toFixed(1)}</td><td class="n">${pc(x.OOS.ann)}</td><td class="n">${sh(x.OOS.sh)}</td><td class="n">${pc(x.OOS.mdd)}</td></tr>`);
const R1 = { k: 'ma', n: 50, d: 1 };
wrow('1 号股票，均线 50 天，顺着做', pick(U, 1, R1));
const b1 = D.byIS(U.filter(x => x.j === 1))[0];
wrow('1 号股票 64 条里最好的一条：' + D.ruleFull(D.RULES[b1.i]), b1);
wrow(`1,280 个里最好的：${BEST.j} 号股票，${D.ruleFull(BR)}`, BEST);
wrow(`${BEST.j} 号股票一直持有`, H7, true);
const RL = { k: 'ma', n: 5, d: 1 }, lk1 = pick(U, 7, RL), lk0 = pick(D.universe(0, 0), 7, RL);
wrow('7 号股票，均线 5 天，顺着做', lk1);
wrow('同上，信号当天生效（错误的回测）', lk0);
const RC = { k: 'flt', x: 1, d: -1 }, c0 = pick(U, 6, RC), c1 = pick(U1, 6, RC);
wrow('6 号股票，过滤 1%，反着做', c0);
wrow('同上，每次买卖成本 0.1%', c1);
wrow(`${BEST.j} 号股票，${D.ruleFull(BR)}，成本 0.1%`, pick(U1, BEST.j, BR));
const top10 = D.byIS(U).slice(0, 10).map((x, k) => `<tr><td class="n">${k + 1}</td><td class="n">${x.j}</td><td>${D.ruleFull(D.RULES[x.i])}</td><td class="n">${x.IS.sh.toFixed(2)}</td><td class="n">${sh(x.OOS.sh)}</td></tr>`).join('\n    ');
const holds = Array.from({ length: D.NS }, (_, k) => { const h = D.hold(k + 1); return `<tr><td class="n">${k + 1}</td><td class="n">${pc(h.IS.ann)}</td><td class="n">${sh(h.IS.sh)}</td><td class="n">${pc(h.IS.mdd)}</td><td class="n">${pc(h.OOS.ann)}</td><td class="n">${sh(h.OOS.sh)}</td></tr>`; }).join('\n    ');
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">回测实验室</span><span class="kind model">模拟</span></figcaption>
  <p class="pf-desc">${D.NS} 只模拟股票，每只十年。前五年拿来挑规则，后五年先遮住</p>
  <div class="ctl f1-pick">
    <label class="f1-sel" for="fig1-j">股票<select id="fig1-j">${Array.from({ length: D.NS }, (_, k) => opt(k + 1, (k + 1) + ' 号', k === 0)).join('')}</select></label>
    <label class="f1-sel" for="fig1-k">规则<select id="fig1-k">${D.KINDS.map((K, i) => opt(K.k, K.name, i === 0)).join('')}</select></label>
    <label class="f1-sel" for="fig1-p">参数<select id="fig1-p">${K0.ps.map(p => opt(p.v, p.t, p.v === '50')).join('')}</select></label>
    ${seg('fig1-d', '方向', [['1', '顺着做'], ['-1', '反着做']])}
  </div>
  <p class="f1-rule" id="fig1-rule">${D.ruleSay(R1)}</p>
  <div class="ctl f1-sw">
    ${seg('fig1-c', '每次买卖的成本', [['0', '0'], ['0.001', '0.1%']])}
    ${seg('fig1-g', '信号哪天生效', [['1', '次日'], ['0', '当天']])}
  </div>
  <div class="pf-stage f1">
    <p class="f1-warn" id="fig1-warn" hidden>这是错误的回测：用到了当天收盘才知道的价格</p>
    <div class="f1-px"><svg id="fig1-px" aria-hidden="true"></svg></div>
    <div class="f1-tw"><table class="bs f1-t"><thead><tr><th scope="col"><span class="vh">区间与对象</span></th><th scope="col"><span class="lg">平均</span>年回报</th><th scope="col">夏普<span class="lg">比率</span></th><th scope="col"><span class="lg">最大</span>回撤</th><th scope="col"><span class="lg">每年</span>换仓<span class="lg">（次）</span><span class="sm">/年</span></th></tr></thead>
      <tbody id="fig1-is"></tbody><tbody id="fig1-oos" hidden></tbody></table></div>
    <div class="f1-run" role="group" aria-label="让程序替你试">
      <button type="button" class="pri" data-ph="1">在这只股票上试遍 64 条</button>
      <button type="button" class="pri" data-ph="2" disabled>在 ${D.NS} 只股票上试遍</button>
      <button type="button" class="pri" data-ph="3" disabled>揭开后五年</button>
      <span class="f1-bk"><button type="button" data-a="back" disabled>退一步</button><button type="button" data-a="again">重来</button></span>
    </div>
    <div class="f1-ch" id="fig1-ch" hidden>
      <p class="f1-ct" id="fig1-ct"></p>
      <svg id="fig1-cv" aria-hidden="true"></svg>
      <p class="f1-cs" id="fig1-cs"></p>
    </div>
  </div>
  <p class="verdict" id="fig1-say" aria-live="polite"></p>
  ${tbl('表格：正文走读用到的取值，前五年最好的 10 个，20 只股票一直持有', `<table class="bs"><caption>不计成本、信号次日生效，除非另外注明；每年换仓为前五年</caption><thead><tr><th>场景</th><th>前五年年回报</th><th>夏普</th><th>最大回撤</th><th>每年换仓</th><th>后五年年回报</th><th>夏普</th><th>最大回撤</th></tr></thead><tbody>
    ${walk.join('\n    ')}
  </tbody></table>
  <p class="f1-tn">1,280 个组合：前五年夏普比率超过 1 的 ${SUM.over1} 个，计入 0.1% 的成本后 ${SUM1.over1} 个；前五年夏普比率平均 ${sh(SUM.mI)}，后五年 ${sh(SUM.mO)}，两段的相关系数 ${sh(SUM.corr)}；前五年夏普比率的均方根 ${SUM.rms.toFixed(2)}</p>
  <table class="bs"><caption>前五年夏普比率最高的 10 个</caption><thead><tr><th>名次</th><th>股票</th><th>规则</th><th>前五年夏普</th><th>后五年夏普</th></tr></thead><tbody>
    ${top10}
  </tbody></table>
  <table class="bs"><caption>20 只股票一直持有</caption><thead><tr><th>股票</th><th>前五年年回报</th><th>夏普</th><th>最大回撤</th><th>后五年年回报</th><th>夏普</th></tr></thead><tbody>
    ${holds}
  </tbody></table>`)}
  <p class="pf-note">全部价格由固定种子的随机数生成，每天涨跌的平均为 0，任何规则都没有真实优势。现金不付利息。成本按每次买卖 0.1% 计，不计买卖价差变化和对价格的冲击。第 1 年只用来计算均线，不计成绩</p>
</figure>`;

/* ---------- 图 2：试得越多，最好的越好看（分步出点；折线由同一批结果算出） ---------- */
function fig2Svg(narrow) {
  const W = narrow ? 340 : 680, Hh = narrow ? 290 : 300;
  const X0 = narrow ? 40 : 60, X1 = narrow ? 318 : 650, Y0 = 18, Y1 = Hh - 52;
  const LMAX = Math.log10(1280);
  const x = N => X0 + Math.log10(N) / LMAX * (X1 - X0), y = v => Y1 - (v + 0.2) / 1.8 * (Y1 - Y0);
  const g = [];
  // 网格与坐标
  for (const v of [0, 0.5, 1, 1.5]) g.push(`<line class="${v === 1 ? 'ref' : v === 0 ? 'zero' : 'gl'}" x1="${X0}" x2="${X1}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="tk" x="${X0 - 6}" y="${f1(y(v) + 4)}" text-anchor="end">${v.toFixed(1)}</text>`);
  g.push(`<text class="rl" x="${X0 + 4}" y="${f1(y(1) - 6)}">夏普比率 1</text>`);
  for (const N of [1, 10, 100, 1000]) g.push(`<line class="xt" x1="${f1(x(N))}" x2="${f1(x(N))}" y1="${Y1}" y2="${Y1 + 5}"/><text class="tk" x="${f1(x(N))}" y="${Y1 + 19}" text-anchor="${N === 1 ? 'start' : 'middle'}">${num(N)}</text>`);
  g.push(`<text class="at" x="${f1((X0 + X1) / 2)}" y="${Hh - 10}" text-anchor="middle">尝试的次数（对数刻度）</text>`);
  // 分段：每一步画出一段
  const cuts = [1, ...D.F2_MARKS];
  for (let s = 1; s <= 4; s++) {
    const a = cuts[s - 1], b = cuts[s];
    let d = `M${f1(x(a))} ${f1(y(RB[a - 1]))}`;
    for (let N = a + 1; N <= b; N++) if (RB[N - 1] !== RB[N - 2]) d += `H${f1(x(N))}V${f1(y(RB[N - 1]))}`;
    d += `H${f1(x(b))}`;
    const pts = []; const lo = Math.max(2, a), steps = 40;
    for (let k = 0; k <= steps; k++) { const N = Math.exp(Math.log(lo) + (Math.log(b) - Math.log(lo)) * k / steps); pts.push(`${f1(x(N))} ${f1(y(D.emax(N, 5)))}`); }
    g.push(`<g data-s="${s}"><path class="em" d="M${pts.join('L')}"/><path class="rb" d="${d}"/></g>`);
  }
  // 点与标签
  const lab = (cls, X, Y, t, anc) => `<text class="${cls}" x="${f1(X)}" y="${f1(Y)}" text-anchor="${anc}">${t}</text>`;
  g.push(`<g data-s="1"><circle class="pt" cx="${f1(x(1))}" cy="${f1(y(RB[0]))}" r="4"/>${lab('vl', x(1) + 6, y(RB[0]) + 16, sh(RB[0]), 'start')}</g>`);
  D.F2_MARKS.forEach((N, k) => {
    const s = k + 1, end = narrow ? (N >= 640) : N === 1280, anc = end ? 'end' : 'middle', dx = end ? -6 : 0;
    const ys = y(RB[N - 1]), ye = y(D.emax(N, 5));
    g.push(`<g data-s="${s}" class="mk m${N}"><line class="vt" x1="${f1(x(N))}" x2="${f1(x(N))}" y1="${f1(ye)}" y2="${Y1}"/><circle class="pe" cx="${f1(x(N))}" cy="${f1(ye)}" r="4.5"/><circle class="pt" cx="${f1(x(N))}" cy="${f1(ys)}" r="5"/>` +
      lab('ve', x(N) + dx, ye - 10, D.emax(N, 5).toFixed(2), anc) + lab('vl', x(N) + dx, ys + 19, sh(RB[N - 1]), anc) +
      `<text class="nl" x="${f1(x(N) + (N >= 640 ? -6 : 6))}" y="${Y1 - 6}" text-anchor="${N >= 640 ? 'end' : 'start'}">${num(N)} 次</text></g>`);
  });
  // 45 次：公式说，五年数据大约试 45 次独立的设计，最好的就到 1
  const x45 = x(45), y45 = y(D.emax(45, 5));
  g.push(`<g data-s="2" class="m45"><circle class="p45" cx="${f1(x45)}" cy="${f1(y45)}" r="4"/>${lab('t45', x45 - 8, y45 - 9, '45 次约 ' + D.emax(45, 5).toFixed(2), 'end')}</g>`);
  return `<svg class="${narrow ? 'f2n' : 'f2w'}" viewBox="0 0 ${W} ${Hh}" aria-hidden="true">${g.join('')}</svg>`;
}
const at = N => RB[N - 1];
const firstBest = RB.findIndex(v => v === RB[RB.length - 1]) + 1;
const bestStock = U[firstBest - 1].j;
const steps2 = [
  { label: '试 10 次', what: `按股票顺序逐个尝试，1 号股票上的前 10 条规则，最好的夏普比率 ${sh(at(10))}；彼此独立的 10 次尝试，最好的期望约 ${D.emax(10, 5).toFixed(2)}。`, why: '每多试一次，就多一次碰巧晃得更高的机会。', learn: '到那时为止的最好成绩只会上升或不变，不会下降。' },
  { label: '试 64 次', what: `1 号股票的 64 条规则试完，最好 ${sh(at(64))}；独立尝试的期望约 ${D.emax(64, 5).toFixed(2)}，在 45 次时已经到 ${D.emax(45, 5).toFixed(2)}。`, why: '五年数据让夏普比率天生上下晃约 0.45，试几十次，总有一次晃得高。', learn: '只有五年数据时，几十次独立的尝试就足以挑出夏普比率 1 左右的成绩。' },
  { label: '试 640 次', what: `试到第 10 只股票为止，最好 ${sh(at(640))}。它在第 ${num(firstBest)} 次尝试时出现，来自 ${bestStock} 号股票，也就是开场那条规则。`, why: `${bestStock} 号股票恰好是前五年涨得最多的一只，顺着趋势做的规则在它身上显得格外聪明。`, learn: '实线一旦碰上一个特别好的组合，就停在那里。' },
  { label: '试 1,280 次', what: `20 只股票全部试完，最好仍是 ${sh(at(1280))}；独立尝试的期望约 ${D.emax(1280, 5).toFixed(2)}。`, why: '同一只股票上的规则彼此很像，有效的尝试次数少得多，所以实线在虚线下方。', learn: '最好的成绩主要取决于试了多少次，而不是规则有多好。' }
];
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t" data-steps="${attr(steps2)}">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">试得越多，最好的越好看</span><span class="kind model">模拟 · 近似公式</span></figcaption>
  <p class="pf-desc">纵轴是到那时为止前五年最好的夏普比率。点「下一步」</p>
  <div class="pf-stage f2">
    ${fig2Svg(false)}
    ${fig2Svg(true)}
    <ul class="f2-lg" aria-hidden="true"><li><i class="rb"></i>实线：图 1 里按股票顺序逐个尝试的实际结果</li><li><i class="em"></i>虚线：彼此独立的尝试、真实夏普比率为 0、五年数据时，最好成绩的期望（贝利等人的近似公式）</li></ul>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  ${tbl('表格：尝试次数与最好的夏普比率', `<table class="bs"><thead><tr><th>尝试次数</th><th>实际最好</th><th>独立尝试的期望</th></tr></thead><tbody>
    ${[...D.F2_ROWS, 45].sort((a, b) => a - b).map(N => `<tr><td class="n">${num(N)}</td><td class="n">${sh(at(N))}</td><td class="n">${N === 1 ? '—' : D.emax(N, 5).toFixed(2)}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">虚线假设尝试彼此独立；实验室里同一只股票上的规则高度相似，有效尝试次数少得多，所以实线在虚线下方</p>
</figure>`;

/* ---------- 图 3：一千只基金，十年之后（分步；方格由同一个模拟生成） ---------- */
const FS = D.funds(), YS = D.FUND_YEARS, AT = YS.map(k => FS.at(k));
const cells = FS.F.map(f => `<i${f.dead <= 10 ? ` data-d="${f.dead}"` : ''}></i>`).join('');
const sg2 = x => D.sg(x, 2);
const steps3 = AT.map((a, s) => {
  const p = s ? AT[s - 1] : { k: 0, closed: 0 }, nw = a.closed - p.closed;
  const span = p.k + 1 === a.k ? `第 ${a.k} 年` : `第 ${p.k + 1}–${a.k} 年`;
  return {
    label: `第 ${a.k} 年末`,
    what: `${span}里，又有 ${nw} 只基金的累计超额跌破 −10%，被关掉；还剩 ${a.alive} 只。`,
    why: s === 0 ? '第一年就跌破那条线的，是那一年运气最差的一批，被拿走的总是分布左边的那一截。' : s === 3 ? '关掉的基金不在名单上，它们差的那几年也跟着消失了。' : '时间越长，被删掉的差基金越多。',
    learn: `活着的 ${a.alive} 只平均每年超额 ${sg2(a.survAvg)} 个百分点；把关掉的算进来，全部基金只有 ${sg2(a.allAvg)}。`,
    k: a.k, alive: a.alive, surv: +a.survAvg.toFixed(4), all: +a.allAvg.toFixed(4), prev: p.k, nw
  };
});
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t" data-steps="${attr(steps3)}">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">一千只基金，十年之后</span><span class="kind model">模拟</span></figcaption>
  <p class="pf-desc">每格一只基金，没有一只有本事。点「下一步」看第 1、3、5、10 年末</p>
  <div class="pf-stage f3">
    <div class="f3-g" id="fig3-g" role="img" aria-label="1,000 个方格，每格一只基金；实心为还活着，空心为已关闭">${cells}</div>
    <div class="f3-r">
      <p class="f3-n"><b id="fig3-n">${AT[3].alive}</b><span>只还活着<small id="fig3-y">第 ${AT[3].k} 年末</small></span></p>
      <div class="f3-bars">
        <div class="f3-row sv"><p class="f3-l">今天还活着的基金，平均每年超额</p><div class="f3-t"><i class="f3-b" id="fig3-sb"></i><span class="f3-v" id="fig3-sv">${sg2(AT[3].survAvg)}</span></div></div>
        <div class="f3-row al"><p class="f3-l">全部基金（含已关闭）实际经历的年份，平均每年超额</p><div class="f3-t"><i class="f3-b" id="fig3-ab"></i><span class="f3-v" id="fig3-av">${sg2(AT[3].allAvg)}</span></div></div>
        <p class="f3-ax" aria-hidden="true"><span>0</span><span>+0.5</span><span>+1.0</span><span>+1.5 个百分点</span></p>
      </div>
      <ul class="f3-lg" aria-hidden="true"><li><i class="a"></i>还活着</li><li><i class="z"></i>已关闭</li><li><i class="nw"></i>这一步里新关闭的</li></ul>
    </div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  ${tbl('表格：四个年末', `<table class="bs"><thead><tr><th>年末</th><th>还活着</th><th>累计关闭</th><th>幸存者平均每年超额（个百分点）</th><th>全部基金平均（个百分点）</th></tr></thead><tbody>
    ${AT.map(a => `<tr><td class="n">${a.k}</td><td class="n">${a.alive}</td><td class="n">${a.closed}</td><td class="n">${sg2(a.survAvg)}</td><td class="n">${sg2(a.allAvg)}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">全部为模拟。每只基金每年的超额回报独立抽自平均 0、标准差 6% 的正态分布；累计超额跌破 −10% 即在当年末关闭。真实基金的关闭与合并不遵循一条固定的线</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S11-02 课文 v1 候选.md'),
  n: 2,
  q: '筛选和反复尝试怎样凭空制造出好看的结果？',
  goal: '能在随机数据上亲手「发现」一个好策略，并说出其中的四种偏差（数据窥探与过度拟合、幸存者偏差、前视偏差、忽略交易成本）',
  desc: 'MarketPilot S11-02：一份夏普比率 1.21 的五年回测，来自一只由随机数生成的股票，是 1,280 次尝试里最好的一次。在回测实验室里亲手试一条、64 条、1,280 条规则，再揭开后五年；看试验次数怎样抬高最好的成绩，前人替你做过的数据窥探，一千只模拟基金里的幸存者偏差，提前一天的前视偏差，以及交易成本。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创。全部价格、规则成绩和基金都由本课固定种子的随机数生成，没有使用任何真实的价格、指数、基金或公司数据；图 2 的虚线按贝利、博温、洛佩斯·德普拉多与朱（2014）的近似公式计算</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:2.5px solid var(--ink)"></span>墨黑实线：模拟价格；实验室里逐个尝试的最好成绩<br><span class="sw" style="border-top:2.5px dashed var(--vio2)"></span>紫色虚线：彼此独立的尝试的期望最好成绩<br><span class="sw" style="background:var(--lime);height:10px"></span>荧光：最好的那一个；当前选中的规则<br><span class="sw" style="height:10px;background:repeating-linear-gradient(45deg,var(--line) 0 3px,var(--bg) 3px 6px)"></span>灰色斜纹：还没揭开的后五年</div>
      <div><b>史实与模型</b>三张图全部是模拟：20 只股票的价格和 1,000 只基金的业绩都由固定种子的随机数生成，每天的涨跌、每年的超额回报平均都是 0，任何规则、任何基金都没有真实的本事。正文里沙利文等人、卡哈特等人的研究数字和 SEC、中国证监会的规定是真实的，只写在正文，没有画进图</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
