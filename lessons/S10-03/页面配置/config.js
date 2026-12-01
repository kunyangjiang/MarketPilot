// S10-03 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S10-03/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、各图的默认画面与表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S10-03', 'data.js'), 'utf8'), box);
const D = box.window.S1003Data, num = D.num, snum = D.snum, usd = D.usd;
const f = n => (Math.round(n * 10) / 10).toFixed(1).replace(/\.0$/, '');

/* ---------- 开场：形式 D，原创教学图。同一家做市商两周的账，按 gamma 叠成两段台阶 ---------- */
function heroSvg(narrow) {
  const W = narrow ? 340 : 640, PW = W / 2, T = 44, SC = narrow ? 0.0115 : 0.0125;
  const y0 = T + 16 + 8000 * SC, y = v => y0 - v * SC;
  const bw = narrow ? 32 : 58, cx = narrow ? [27, 84, 140] : [62, 160, 258];
  const capY = y(-5000) + 38, H = capY + 34;
  const g = [];
  D.BOOK.forEach((b, i) => {
    const px = i * PW, c = b.call * D.GPER, p = b.put * D.GPER, net = c + p;
    g.push(`<text class="wk" x="${px + (narrow ? 6 : 14)}" y="22">${b.wk}</text>`);
    g.push(`<line class="z" x1="${px + 4}" x2="${px + PW - 4}" y1="${y0}" y2="${y0}"/>`);
    const bar = (k, a, z, cls, lab, c1, c2) => {
      const top = y(Math.max(a, z)), bot = y(Math.min(a, z)), x = px + cx[k] - bw / 2;
      g.push(`<rect class="${cls}" x="${f(x)}" y="${f(top)}" width="${bw}" height="${f(bot - top)}" rx="3"/>`);
      const upLab = z > a || (cls === 'net' && z > 0);
      g.push(`<text class="v ${cls}" x="${f(px + cx[k])}" y="${f(upLab ? top - 7 : bot + 16)}" text-anchor="middle">${lab}</text>`);
      g.push(`<text class="c1" x="${f(px + cx[k])}" y="${f(capY)}" text-anchor="middle">${c1}</text>`);
      if (c2) g.push(`<text class="c2" x="${f(px + cx[k])}" y="${f(capY + 17)}" text-anchor="middle">${c2}</text>`);
    };
    bar(0, 0, c, 'buy', snum(c), '买进看涨', num(b.call) + ' 张');
    bar(1, c, net, 'sell', snum(p), '卖出看跌', num(-b.put) + ' 张');
    bar(2, 0, net, 'net', snum(net), '净 gamma', '');
    // 台阶之间的虚线
    g.push(`<line class="st" x1="${f(px + cx[0] + bw / 2)}" x2="${f(px + cx[1] - bw / 2)}" y1="${f(y(c))}" y2="${f(y(c))}"/>`);
    g.push(`<line class="st" x1="${f(px + cx[1] + bw / 2)}" x2="${f(px + cx[2] - bw / 2)}" y1="${f(y(net))}" y2="${f(y(net))}"/>`);
  });
  g.push(`<line class="mid" x1="${PW}" x2="${PW}" y1="8" y2="${f(H - 6)}"/>`);
  return `<svg class="${narrow ? 'hkn' : 'hkw'}" viewBox="0 0 ${W} ${f(H)}" aria-hidden="true">${g.join('')}</svg>`;
}
const res = D.BOOK.map(b => {
  const net = (b.call + b.put) * D.GPER;
  return `<div class="hk-r"><p class="hk-w">${b.wk}<small>${b.who}</small></p><p class="hk-a">股价涨 $1<b>${net > 0 ? '卖出' : '买入'} ${num(Math.abs(net))} 股</b></p><p class="hk-d">${net > 0 ? '逆着价格' : '顺着价格'}</p></div>`;
}).join('');
const hero = `    <figure class="hk" aria-labelledby="hk-t">
      <div class="hk-hd"><span id="hk-t">同一个行权价，两本账</span><span class="hk-k">原创示意 · 数字为本课假设</span></div>
      ${heroSvg(false)}
      ${heroSvg(true)}
      <p class="sr">示意图：同一家做市商。第一周买进看涨期权 2,000 张、卖出看跌期权 750 张，净 gamma +5,000 股每美元，股价涨 $1 要卖出 5,000 股；第二周买进看涨 750 张、卖出看跌 2,000 张，净 gamma −5,000，股价涨 $1 要买入 5,000 股</p>
      <div class="hk-res">${res}</div>
      <p class="hk-src">北岭电池的期权做市商，期权的行权价都是 $50、三个月后到期；每张合约的 gamma 按 4 股每美元算，图中数字的单位是股每美元</p>
    </figure>`;

/* ---------- 图 1：对冲的回声（交互计算） ---------- */
const r0 = D.loop(D.G0, D.Q0), o0 = D.out1(r0);
const gLab = G => snum(G) + ' 股每美元';
const qLab = Q => Q === 0 ? '0 股' : (Q > 0 ? '买入 ' : '卖出 ') + num(Math.abs(Q)) + ' 股';
const st1 = [[5000], [-5000], [-10000]].map(([G]) => { const r = D.loop(G, 10000), o = D.out1(r); return `<tr><td class="n">${snum(G)}</td><td class="n">${D.gtxt(r.g)}</td><td${r.stops ? '' : ' class="n"'}>${o.x}</td><td>${o.t}</td></tr>`; }).join('');
const rd0 = (r, lab) => `<table class="bs"><caption>${lab}</caption><thead><tr><th>轮</th><th>做市商这一轮</th><th>累计变动</th></tr></thead><tbody><tr><td class="n">0</td><td>（外来买入 10,000 股）</td><td class="n">${usd(r.path[0], 2, true)}</td></tr>${r.trades.map((t, i) => `<tr><td class="n">${i + 1}</td><td>${D.trade(t, true)}</td><td class="n">${usd(r.path[i + 1], 4, true).replace(/(\.\d\d\d?)0+$/, '$1')}</td></tr>`).join('')}</tbody></table>`;
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">对冲的回声</span><span class="kind model">教学模型 · 数字均为假设</span></figcaption>
  <p class="pf-desc">拖动两个滑块（或用方向键），设定做市商的净 gamma 和一笔外来的买卖，看对冲交易一轮一轮回到价格上</p>
  <div class="ctl f1-ctl">
    <label class="rng" for="fig1-g">做市商的净 gamma <span class="val" id="fig1-gv">${gLab(D.G0)}</span><input type="range" id="fig1-g" min="${D.G_MIN}" max="${D.G_MAX}" step="${D.G_STEP}" value="${D.G0}" aria-valuetext="${gLab(D.G0)}"></label>
    <label class="rng" for="fig1-q">外来的买卖 <span class="val" id="fig1-qv">${qLab(D.Q0)}</span><input type="range" id="fig1-q" min="${D.Q_MIN}" max="${D.Q_MAX}" step="${D.Q_STEP}" value="${D.Q0}" aria-valuetext="${qLab(D.Q0)}"></label>
    <button type="button" data-a="reset" disabled>回到默认</button>
  </div>
  <dl class="outs f1-outs">
    <div><dt>外来买卖单独造成</dt><dd id="fig1-s">${o0.s}</dd></div>
    <div><dt>循环增益</dt><dd id="fig1-gg">${o0.g}</dd></div>
    <div><dt>乘数</dt><dd id="fig1-m">${o0.m}</dd></div>
    <div class="ox"><dt>最终变动</dt><dd id="fig1-x">${o0.x}</dd></div>
    <div><dt>做市商合计</dt><dd id="fig1-t2">${o0.t}</dd></div>
  </dl>
  <div class="pf-stage f1">
    <div id="fig1-svg">${D.svg1(r0, false)}${D.svg1(r0, true)}</div>
    <ol class="f1-rd" id="fig1-rd" aria-label="做市商每一轮的买卖与累计变动">${D.rounds1(r0)}</ol>
  </div>
  <p class="verdict" id="fig1-say" aria-live="polite">${o0.say}</p>
  <details class="tbl"><summary>表格：外来买入 10,000 股时的三种账</summary><div class="tblw"><table class="bs"><thead><tr><th>净 gamma（股每美元）</th><th>循环增益</th><th>最终变动</th><th>做市商合计</th></tr></thead><tbody>${st1}</tbody></table>
    ${rd0(r0, '净 gamma +5,000：逐轮')}${rd0(D.loop(-5000, 10000), '净 gamma −5,000：逐轮')}</div></details>
  <p class="pf-note">价格冲击固定为每 1,000 股 $0.10。循环增益 = −净 gamma × $0.0001；增益小于 1 时，最终变动 = 单独造成的变动 ÷（1 − 增益），做市商合计交易的股数 = 净 gamma × 最终变动，方向相反</p>
</figure>`;

/* ---------- 图 2：gamma 挤向行权价（切换） ---------- */
const DAY0 = 90, MODE0 = 'g';
const seg = (k, lab, items) => `<span class="sg"><span class="sgl" id="${k}-l">${lab}</span><span class="seg" role="group" aria-labelledby="${k}-l">${items.map(([v, t, on]) => `<button type="button" data-v="${v}" aria-pressed="${on}">${t}</button>`).join('')}</span></span>`;
const read = (days, mode) => D.read2(days, mode).map(o => `<div><dt>股价 $${o.S}</dt><dd>${o.v}<small>${o.sub}${o.note ? ' · ' + o.note : ''}</small></dd></div>`).join('');
const Ss = []; for (let S = 40; S <= 60; S += 2.5) Ss.push(S);
const z5 = D.zone(5);
const t2 = `<table class="bs"><thead><tr><th>股价</th>${D.DAYS.map(d => `<th>gamma · ${d} 天</th>`).join('')}<th>增益 · 净多 1,250 张 · 5 天</th><th>增益 · 净空 1,250 张 · 5 天</th></tr></thead><tbody>${Ss.map(S => `<tr><td class="n">$${S.toFixed(S % 1 ? 1 : 0)}</td>${D.DAYS.map(d => `<td class="n">${D.gam(S, d).toFixed(1)}</td>`).join('')}<td class="n">${D.gtxt(D.gain(S, 5, 1), 2)}</td><td class="n">${D.gtxt(D.gain(S, 5, -1), 2)}</td></tr>`).join('')}</tbody></table>`;
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">gamma 挤向行权价</span><span class="kind model">模型结果</span></figcaption>
  <p class="pf-desc">期权定价常用模型，波动率 40%，利率 0，无股息。切换离到期的天数，看弯曲怎样挤到 $50；再把下栏换成做市商的循环增益</p>
  <div class="ctl f2-ctl">
    ${seg('fig2-d', '离到期', D.DAYS.map(d => [d, d + ' 天', d === DAY0]))}
    ${seg('fig2-m', '下栏', D.MODES.map(m => [m.k, m.lab, m.k === MODE0]))}
  </div>
  <div class="pf-stage f2">
    <div id="fig2-svg">${D.svg2(DAY0, MODE0, false)}${D.svg2(DAY0, MODE0, true)}</div>
    <p class="f2-key" aria-hidden="true"><span class="k-pay"></span>到期价值<span class="k-cur"></span>当前天数<span class="k-oth"></span>其余天数</p>
  </div>
  <dl class="outs f2-outs" id="fig2-read">${read(DAY0, MODE0)}</dl>
  <p class="sr" id="fig2-sr" aria-live="polite">${D.sr2(DAY0, MODE0)}</p>
  <details class="tbl"><summary>表格：每张合约的 gamma 与 5 天时的循环增益</summary><div class="tblw">${t2}</div></details>
  <p class="pf-note">gamma 单位是股每美元，每张合约 100 股；看跌期权的 gamma 与同条款的看涨相同。循环增益按每 1,000 股 $0.10 的价格冲击算。离到期 5 天、做市商净空 1,250 张时，增益超过 1 的区域约为 ${usd(z5[0], 1)} 到 ${usd(z5[1], 1)}</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S10-03 课文 v1 候选.md'),
  n: 3,
  q: '做市商的对冲交易怎样变成股票市场的买卖？',
  goal: '能说明做市商的净 gamma 头寸如何决定其对冲交易是抑制还是放大价格变动，并解释为什么这种效应时强时弱、难以准确测量',
  desc: 'MarketPilot S10-03：期权到期日，收盘价会向行权价扎堆，换一批人持有又会躲开。用一家做市商的两本账算出净 gamma，看一笔与消息无关的买单之后，对冲交易怎样一轮一轮回到价格上，为什么临近到期效应挤在行权价附近，以及研究者为什么很难量准它。',
  scripts: ['data.js'],
  hero,
  replace: [[
    '<ol class="flow"><li>循环增益 = −净 gamma × 每股挪动的价格</li><li>净多那一周：−(+5,000) × $0.0001 = −0.5</li><li>净空那一周：−(−5,000) × $0.0001 = +0.5</li></ol>',
    '<div class="fml"><p class="fml-h">循环增益 = −净 gamma × 每股挪动的价格</p><p><span>净多那一周</span>−(+5,000) × $0.0001 = <b>−0.5</b></p><p><span>净空那一周</span>−(−5,000) × $0.0001 = <b>+0.5</b></p></div>'
  ]],
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创示意。北岭电池与它的期权做市商是虚构的，张数、价格冲击与外来买卖都是本课的教学假设；图 2 是期权定价常用模型的计算结果，没有画出任何真实股票、期权或指数的价格、未平仓合约与 gamma</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="background:var(--ink)"></span>墨黑：买进、价格的逐轮轨迹、到期价值<br><span class="sw" style="background:var(--vio)"></span>紫色：卖出、外来买卖、当前天数的曲线、增益超过 1 的区域<br><span class="sw" style="border-top:2px dashed var(--ink2);border-radius:0;height:0"></span>虚线：最终变动、行权价、其余天数</div>
      <div><b>史实与模型</b>到期日收盘价扎堆、净 gamma 与波动的关系等研究结论只在正文转述，不进任何图。开场与图 1 是教学模型：做市商的账、每张 4 股每美元的 gamma、每 1,000 股 $0.10 的价格冲击都是假设。图 2 是期权定价常用模型的结果，波动率 40%、利率 0、无股息也是假设</div>`,
  figs: { 1: fig1, 2: fig2 }
};
