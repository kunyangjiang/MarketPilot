// S10-02 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S10-02/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、图 2 的初始读数与表格视图、图 3 的时间线
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S10-02', 'data.js'), 'utf8'), box);
const D = box.window.S1002Data;

/* ---------- 开场：形式 B，文字排版。3 亿美元换 3 毫秒，放在一次眨眼的尺子上 ---------- */
const H = D.hero;
const blinkPct = (H.saved / H.blink * 100).toFixed(2) + '%';
const hero = `    <figure class="h12 card" aria-labelledby="h12-cap">
      <p class="h12-k" id="h12-cap"><span>2010 年，纽约到芝加哥，一条新光缆</span><span class="h12-tag">史实</span></p>
      <p class="h12-big"><span class="h12-a"><small>造价约</small><b>${H.cost}</b><i>亿美元</i></span><span class="h12-x">换</span><span class="h12-b"><b>${H.saved}</b><i>毫秒</i></span></p>
      <p class="h12-rt">两座城市之间一个来回<span class="h12-ms"><s>${H.before} 毫秒</s><span aria-hidden="true">→</span><b>${H.after} 毫秒</b></span></p>
      <div class="h12-ruler" role="img" aria-label="眨一下眼约 ${H.blink} 毫秒，省下的 ${H.saved} 毫秒不到它的百分之一">
        <div class="h12-bar"><i style="width:${blinkPct}"></i></div>
        <p class="h12-rl"><span>省下的<b>${H.saved} 毫秒</b></span><span>眨一下眼，约 ${H.blink} 毫秒</span></p>
      </div>
      <p class="h12-q">花几亿美元抢下来的，到底是什么？</p>
      <p class="h12-src">造价是论文开头引用的报道估计；眨眼的时长是约数</p>
    </figure>`;

/* ---------- 图 1：两种做市商（静态对照表；手机上改为两张卡片，行名重复显示） ---------- */
const ROWS = [
  ['谁来做', '交易所指定，一只股票由一位专家负责', '自愿进场的自营公司，同一只股票上同时有许多家，在多个交易场所报价'],
  ['规则上的义务', '持续双边报价，协助维持公平有序的市场；规则一般不规定报价离市价多远', '一般没有；在完全电子化的 E-mini 期货市场里，没有任何做市义务'],
  ['更新报价', '人工录入，靠文员与软件补位', '程序在毫秒乃至更短的时间里改单、撤单'],
  ['存货', '用自己的存货吸收一时的买卖不平衡', '存货很小，多数日子收盘不留仓'],
  ['怎样赚钱', '价差，加上大厅里的结构性优势', '价差（扣除交易费用），减去持仓上的损失'],
  ['最怕什么', '比自己知道得多的对手', '比自己快的对手']
];
const COLS = ['传统的指定做市商', '高频做市商'];
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">两种做市商</span><span class="kind">史实 · 规则与研究</span></figcaption>
  <p class="pf-desc">同一门生意，换了一批人来做</p>
  <div class="pf-stage f1">
    <table class="f1-t"><thead><tr><th scope="col"><span class="vh">项目</span></th>${COLS.map((c, i) => `<th scope="col" class="c${i}">${c}</th>`).join('')}</tr></thead><tbody>
      ${ROWS.map((r, j) => `<tr${j === ROWS.length - 1 ? ' class="fear"' : ''}><th scope="row">${r[0]}</th><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('\n      ')}
    </tbody></table>
    <div class="f1-cards">
      ${COLS.map((c, i) => `<section class="f1-c c${i}" aria-label="${c}"><p class="f1-ch">${c}</p><dl>${ROWS.map((r, j) => `<div${j === ROWS.length - 1 ? ' class="fear"' : ''}><dt>${r[0]}</dt><dd>${r[i + 1]}</dd></div>`).join('')}</dl></section>`).join('\n      ')}
    </div>
    <p class="f1-same"><span>最怕的，其实是</span><b>同一种风险：别人先知道</b></p>
  </div>
  <p class="pf-note">依据 CFTC 与 SEC 联合报告对做市义务的说明、SEC 2010 年对高频交易的描述，以及亨德肖特等人、门克维尔德、基里连科等人的研究</p>
</figure>`;

/* ---------- 图 2：被抢先的代价（交互，本课模型；读数由 lesson.js 算，这里写入初值与表格视图） ---------- */
const B = D.calc(D.BASE.J, D.BASE.N, D.BASE.k, false);
const rng = (k, lab, vals, v0, fmt, desc) => `<label class="rng" for="fig2-${k}">${lab} <span class="val" id="fig2-${k}v">${fmt(v0)}</span><input type="range" id="fig2-${k}" min="0" max="${vals.length - 1}" step="1" value="${vals.indexOf(v0)}" aria-valuetext="${fmt(v0)}" aria-describedby="fig2-res"><span class="rng-s" aria-hidden="true">${vals.map(v => `<i>${fmt(v)}</i>`).join('')}</span></label>`;
const fmtJ = v => D.J$(v), fmtN = v => v + ' 家', fmtK = v => v + ' 件';
const LO = D.MID - 0.05, HI = D.MID + 0.05;
const pos = x => ((x - LO) / (HI - LO) * 100).toFixed(2) + '%';
const ticks = [];
for (let c = Math.round(LO * 100); c <= Math.round(HI * 100); c++) ticks.push(c / 100);
const tblRows = D.TK.flatMap(k => D.TJ.map(J => `<tr><td class="n">${k}</td><td class="n">${D.J$(J)}</td>${D.NS.map(N => `<td class="n">${D.calc(J, N, k, false).spread.toFixed(4)}</td>`).join('')}</tr>`)).join('\n    ');
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t" data-lo="${LO}" data-hi="${HI}">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">被抢先的代价</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">调消息的大小、来抢单的家数和消息的频率，看做市程序要报多宽的价差才不赚不亏</p>
  <div class="ctl fctl">
    ${rng('j', '每次公开消息，价值跳多少', D.JS, D.BASE.J, fmtJ)}
    ${rng('n', '来抢单的公司', D.NS, D.BASE.N, fmtN)}
    ${rng('k', '每 100 件事里，公开消息占几件', D.KS, D.BASE.k, fmtK)}
  </div>
  <div class="ctl"><span class="fg-l" id="fig2-m-l">撮合方式</span><span class="seg" role="group" aria-labelledby="fig2-m-l" id="fig2-m"><button type="button" data-v="0" aria-pressed="true">连续交易</button><button type="button" data-v="1" aria-pressed="false">分批竞价</button></span></div>
  <div class="pf-stage f2">
    <div class="f2-top">
      <p class="f2-sp"><span>不赚不亏的价差</span><b id="fig2-sp">${D.d4(B.spread)}</b></p>
      <p class="f2-p" id="fig2-p"></p>
    </div>
    <div class="f2-ax" aria-hidden="true">
      <div class="f2-line">${ticks.map(t => `<i class="f2-tk" style="left:${pos(t)}"><span>${t.toFixed(2)}</span></i>`).join('')}</div>
      <i class="f2-band" id="fig2-band" style="left:${pos(B.bid)};width:${(B.spread / (HI - LO) * 100).toFixed(2)}%"></i>
      <i class="f2-mid" style="left:${pos(D.MID)}"><span>中间价 ${D.d2(D.MID)}</span></i>
      <i class="f2-q bid" id="fig2-bid" style="left:${pos(B.bid)}"><span><small>买价</small><b id="fig2-bidv">${D.d4(B.bid)}</b></span></i>
      <i class="f2-q ask" id="fig2-ask" style="left:${pos(B.ask)}"><span><small>卖价</small><b id="fig2-askv">${D.d4(B.ask)}</b></span></i>
    </div>
    <p class="f2-qv" aria-hidden="true"><span>买价 <b id="fig2-bidm">${D.d4(B.bid)}</b></span><span>卖价 <b id="fig2-askm">${D.d4(B.ask)}</b></span></p>
    <div class="f2-bars">
      <div class="f2-row liq"><p class="f2-l"><b>普通投资者多付</b><span id="fig2-lf"></span></p><div class="f2-t"><i class="f2-b" id="fig2-lb"></i><span class="f2-v" id="fig2-lv"></span></div></div>
      <div class="f2-row snp"><p class="f2-l"><b>被抢先输掉</b><span id="fig2-sf"></span></p><div class="f2-t"><i class="f2-b" id="fig2-sb"></i><span class="f2-v" id="fig2-sv"></span></div></div>
    </div>
    <p class="f2-res" id="fig2-res" aria-live="polite"></p>
  </div>
  <div class="pf-ctrl"><button type="button" data-a="again">重来</button></div>
  <details class="tbl"><summary>表格：各档组合的价差（美元，连续交易）</summary><div class="tblw"><table class="bs"><thead><tr><th>公开消息 k</th><th>价值跳 J</th>${D.NS.map(N => `<th>${N} 家来抢</th>`).join('')}</tr></thead><tbody>
    ${tblRows}
  </tbody></table>
  <p class="f2-tn">分批竞价：所有格均为 0.0000。没有人来抢单时，做市程序从不亏，本模型里价差为零；来抢的公司越多，做市程序先到的机会越小，价差越宽，但有上限：来抢的家数趋于无穷时，半个价差等于 k × J ÷ 100。真实报价须取整到一美分，表中数字只用于比较</p></div></details>
  <p class="pf-note">本课的假设：做市程序两边各报 100 股，中间价 ${D.d2(D.MID)}；普通投资者买卖各半，与消息无关；做市程序和来抢的公司一样快，谁先到全凭运气；做市公司之间的竞争把报价压到不赚不亏。只含被抢先这一项成本，没有订单处理与存货成本，也不取整到一美分。分批竞价按布迪什等人的思路简化为被抢先的机会为零，忽略了消息恰好落在一批末尾时仍可能被抢先的情形</p>
</figure>`;

/* ---------- 图 3：那十几分钟（史实，静态时间线，两栏） ---------- */
const tl = list => `<ol class="tl">
        ${list.map(x => `<li${x.big ? ' class="big"' : ''}><span class="tl-t">${x.t}</span><div class="tl-b"><p class="tl-h">${x.h}</p>${x.p ? `<p class="tl-p">${x.p}</p>` : ''}</div></li>`).join('\n        ')}
      </ol>`;
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">那十几分钟</span><span class="kind">史实</span></figcaption>
  <p class="pf-desc">2010 年 5 月 6 日下午，纽约时间。节点间距不按时间比例，没有画任何价格曲线</p>
  <div class="pf-stage f3">
    <div class="f3-col em"><p class="f3-h">E-mini 期货<small>芝加哥</small></p>
      ${tl(D.emini)}
    </div>
    <p class="f3-link"><span>${D.link}</span></p>
    <div class="f3-col st"><p class="f3-h">股票<small>美国各交易场所</small></p>
      ${tl(D.stocks)}
    </div>
  </div>
  <details class="tbl"><summary>表格：两个市场的几个时刻</summary><div class="tblw"><table class="bs"><thead><tr><th>市场</th><th>时刻</th><th>发生了什么</th></tr></thead><tbody>
    ${D.emini.map(x => ['E-mini 期货', x]).concat(D.stocks.map(x => ['股票', x])).map(([m, x]) => `<tr><td>${m}</td><td class="n">${x.t}</td><td>${x.h}${x.p ? '：' + x.p : ''}</td></tr>`).join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">依据 CFTC 与 SEC 联合工作人员报告（2010 年 9 月 30 日）。报告里的时间是纽约时间</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S10-02 课文 v1 候选.md'),
  n: 2,
  q: '速度竞争给市场带来了哪些好处和代价？',
  goal: '能说明高频做市与传统做市的异同，并同时陈述正反两方面的证据',
  desc: 'MarketPilot S10-02：花约 3 亿美元把纽约到芝加哥的来回缩短 3 毫秒，抢的是什么？用北岭电池上的一个小模型，看连续交易里「被抢先」怎样单独撑起两美分的价差；再看速度竞赛的代价、价差变窄的证据、2010 年 5 月 6 日的闪崩，以及散户订单为什么因为「慢」而值钱。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创。开场的造价与通信时间是布迪什、克拉姆顿与沈（The High-Frequency Trading Arms Race，2015）开头引用的报道数字；图 2 的北岭电池报价、消息与抢单者都是本课的教学假设；图 3 的时刻与数字取自 CFTC 与 SEC 联合工作人员报告（Findings Regarding the Market Events of May 6, 2010，2010 年 9 月 30 日），没有画出任何价格、指数或成交量的走势</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="background:var(--ink);height:10px"></span>墨黑：不赚不亏的买价与卖价、普通投资者多付的钱<br><span class="sw" style="background:var(--vio2);height:10px"></span>紫色：被抢先输掉的钱<br><span class="sw" style="background:var(--lime);height:10px"></span>荧光：价差；时间线上最紧的时刻</div>
      <div><b>史实与模型</b>北岭电池是虚构的公司，图 2 的报价、每 100 件事的构成、消息大小和来抢的家数都是本课的假设，模型只含被抢先这一项成本，不代表任何真实股票的价差。图 1 依据交易所规则与研究文献的概括；开场与图 3 的数字取自论文引用的报道和 CFTC 与 SEC 的联合报告，只标单个数字，没有画曲线</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
