// S10-04 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字与事件只有一份：site/lessons/S10-04/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、时间轴和两张图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S10-04', 'data.js'), 'utf8'), box);
const D = box.window.S1004Data;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 开场：形式 B，文字排版。两个大字：卖照常，买被划掉；底下一行三个收盘与盘中价 ---------- */
const hero = `    <figure class="h104 card" aria-labelledby="h104-cap">
      <p class="h104-k"><span>2021 年 1 月 28 日 · 星期四</span><span class="h104-tag">史实</span></p>
      <div class="h104-w">
        <p class="h104-s"><b>卖</b><span>照常</span></p>
        <p class="h104-b"><b>买</b><span>暂停</span></p>
      </div>
      <p class="h104-lead" id="h104-cap">开盘以后，Robinhood 的用户发现，GameStop 等十几只股票只能卖，不能买</p>
      <dl class="h104-px">
        ${D.HERO.map((h, i) => `<div${i === D.HERO.length - 1 ? ' class="hi"' : ''}><dt>${h.d}<small>${h.w}</small></dt><dd>${h.p}${h.p2 ? `<small>${h.p2}</small>` : ''}</dd></div>`).join('\n        ')}
      </dl>
      <p class="h104-src">GameStop 的股价取自 SEC 工作人员 2021 年 10 月的报告</p>
    </figure>`;

/* ---------- 图 1：四条线上的三个星期（网格由数据生成；宽屏横排，窄屏竖排，用两组网格位置） ---------- */
const NL = D.LANES.length, ND = D.DAYS.length;
const pos = (wc, wr, nc, nr) => `style="--wc:${wc};--wr:${wr};--nc:${nc};--nr:${nr}"`;
const cells = new Map();
D.EVENTS.forEach(e => {
  const k = e.l + '-' + e.d + (e.to != null ? '-r' : '');
  if (!cells.has(k)) cells.set(k, []);
  cells.get(k).push(e);
});
const dot = e => `<button type="button" class="tl-e${e.t ? ' tm' : ''}${e.to != null ? ' rg' : ''}" data-i="${e.i}" data-l="${e.l}" tabindex="-1" aria-label="${e.when}，${D.LANES[e.l]}：${e.text}">${e.t ? `<span>${e.t}</span>` : ''}</button>`;
const gridItems = [];
gridItems.push(`<span class="tl-hl" aria-hidden="true" ${pos(D.HL + 2, '1 / -1', '1 / -1', D.HL + 2)}></span>`);
D.LANES.forEach((n, l) => gridItems.push(`<span class="tl-ln" data-l="${l}" aria-hidden="true" ${pos('2 / -1', l + 2, l + 2, '2 / -1')}></span>`));
gridItems.push(`<span class="tl-cn" aria-hidden="true" ${pos(1, 1, 1, 1)}></span>`);
D.DAYS.forEach(([m, d], i) => {
  const first = i === 0 || D.DAYS[i - 1][0] !== m;
  gridItems.push(`<span class="tl-d${i === D.HL ? ' hl' : ''}${first ? ' m1' : ''}" ${pos(i + 2, 1, 1, i + 2)}><i>${m} 月</i><b>${d}</b><em> 日</em></span>`);
});
D.LANES.forEach((n, l) => gridItems.push(`<button type="button" class="tl-lb" data-l="${l}" aria-pressed="false" ${pos(1, l + 2, l + 2, 1)}>${n}</button>`));
for (const [k, es] of cells) {
  const e = es[0], c = e.d + 2, c2 = (e.to != null ? e.to : e.d) + 3;
  const span = e.to != null ? `${c} / ${c2}` : c;
  gridItems.push(`<span class="tl-c${e.to != null ? ' rg' : ''}" data-l="${e.l}" ${pos(span, e.l + 2, e.l + 2, span)}>${es.map(dot).join('')}</span>`);
}
// 表格视图：一天一行，四栏；时刻或时段写在说明前面
const pre = e => e.to != null ? '至 ' + D.dayLab(e.to) + '：' : e.when === D.dayLab(e.d) ? '' : e.when.replace(D.dayLab(e.d), '').trim() + '：';
const lanesTbl = D.DAYS.map((_, i) => {
  const es = D.EVENTS.filter(e => e.d === i);
  if (!es.length) return '';
  return `<tr><td>${D.dayLab(i)}</td>${D.LANES.map((n, l) => `<td>${es.filter(e => e.l === l).map(e => pre(e) + e.text).join('<br>')}</td>`).join('')}</tr>`;
}).filter(Boolean).join('\n    ');
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">四条线上的三个星期</span><span class="kind">史实</span></figcaption>
  <p class="pf-desc">只列事件与官方文件中的单个数字，不是价格走势。点一个事件点看说明；点泳道名只看这一条线</p>
  <div class="pf-stage tl-s">
    <div class="tl-g" role="group" aria-label="2021 年 1 月 11 日至 2 月 5 日的交易日，四条泳道上的事件。用左右方向键在事件之间移动">
      ${gridItems.join('\n      ')}
    </div>
    <div class="tl-say" id="fig1-say" aria-live="polite"><p class="tl-p">点任一事件点，或用 Tab 进入后按左右方向键</p></div>
    <details class="tl-after"><summary>之后的听证会与三份文件</summary><ol>${D.AFTER.map(a => `<li><b>${a.when}</b><span>${a.what}</span></li>`).join('')}</ol></details>
  </div>
  <div class="pf-ctrl"><button type="button" data-a="again">重来</button></div>
  <details class="tbl"><summary>表格：按日期排列的四条线</summary><div class="tblw"><table class="bs tl-tb"><thead><tr><th>日期</th>${D.LANES.map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>
    ${lanesTbl}
  </tbody></table></div></details>
  <p class="pf-note">横轴只排交易日，周末和 1 月 18 日的休市日不占位置；灰底一列是开场那天。每个事件的出处在点开后的说明里</p>
</figure>`;

/* ---------- 图 2：一家券商的早晨（分步；条长按金额，同一刻度） ---------- */
const ticks = [0, 10, 20, 30, 40];
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一家券商的早晨</span><span class="kind">史实 · 约数</span></figcaption>
  <p class="pf-desc">数字均为约数，取自众议院金融服务委员会工作人员报告；其余部分由合计减去两项得出。单位亿美元，点「下一步」</p>
  <div class="pf-stage f2">
    <p class="f2-clk"><b id="fig2-time"></b><span id="fig2-when"></span></p>
    <div class="f2-plot" style="--max:${D.SCALE}">
      <div class="f2-ax" aria-hidden="true">${ticks.map(t => `<span style="left:${(t / D.SCALE * 100).toFixed(2)}%">${t}</span>`).join('')}${ticks.slice(1).map(t => `<i style="left:${(t / D.SCALE * 100).toFixed(2)}%"></i>`).join('')}</div>
      <div class="f2-row req">
        <p class="f2-l"><b>NSCC 的缴款要求</b><span id="fig2-rt"></span></p>
        <div class="f2-t" id="fig2-req"></div>
      </div>
      <div class="f2-row dep" id="fig2-deprow">
        <p class="f2-l"><b>已押在清算基金里</b><span id="fig2-dt"></span></p>
        <div class="f2-t" id="fig2-dep"></div>
      </div>
      <i class="f2-mk" id="fig2-mk" aria-hidden="true"></i>
    </div>
    <ul class="f2-key" id="fig2-key"></ul>
    <p class="f2-src" id="fig2-src"></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：五个时刻的账</summary><div class="tblw"><table class="bs"><thead><tr><th>步</th><th>时刻</th><th>缴款要求（亿美元）</th><th>已押</th><th>缺口</th></tr></thead><tbody>
    <tr><td class="n">1</td><td>1 月 28 日 5:11</td><td>波动部分约 ${D.VAR}、超额资本附加费约 ${D.ECP}、其余部分约 ${D.OTHER}，合计约 ${D.TOTAL}</td><td class="n">约 ${D.DEP}</td><td class="n">约 ${Math.round(D.TOTAL - D.DEP)}</td></tr>
    <tr><td class="n">2</td><td>7:15 至 8:15</td><td>附加费降到约 ${D.ECP2}；报告未给出新的总额</td><td class="n">约 ${D.DEP}</td><td class="n">—</td></tr>
    <tr><td class="n">3</td><td>9:11</td><td>附加费为零，总额约 ${D.BASE}</td><td class="n">约 ${D.DEP}</td><td class="n">约 ${D.WIRE}</td></tr>
    <tr><td class="n">4</td><td>10:00 前</td><td>约 ${D.BASE}</td><td class="n">约 ${D.DEP} + 电汇约 ${D.WIRE}</td><td class="n">0</td></tr>
    <tr><td class="n">5</td><td>1 月 29 日开盘前</td><td>约 ${D.NEXT}</td><td class="n">—</td><td class="n">—</td></tr>
  </tbody></table></div></details>
  <p class="pf-note">第 3 步起报告只给出总额，图里不再拆分。${D.DEP} + ${D.WIRE} 约为 14.3，与「约 ${D.BASE} 亿」的差别来自约数</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S10-04 课文 v1 候选.md'),
  n: 4,
  q: '这次事件中各种机制各起了多大作用？券商为什么限制买入？',
  goal: '能把事件拆成卖空、情绪推动的买盘、期权对冲和清算保证金四条线，并说明监管调查的结论与争议',
  desc: 'MarketPilot S10-04：2021 年 1 月 28 日早上，一家零售券商收到约 37 亿美元的清算缴款通知，几小时后 GameStop 等股票只能卖不能买。按卖空、买盘、期权、清算四条线读 SEC 与众议院的调查报告：回补推了多少、几十万个账户的买盘、说不清的 gamma 挤压，以及限制为什么落在买入一侧。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创排版与示意。事件与数字取自 SEC 工作人员报告（Staff Report on Equity and Options Market Structure Conditions in Early 2021，2021 年 10 月）与众议院金融服务委员会工作人员报告（Game Stopped，2022 年 6 月），都是单个数字，没有画出任何价格、成交量或空头比例的走势</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="height:12px;width:12px;border-radius:50%;border:2px solid var(--ink);background:var(--card)"></span>空心：卖空<br><span class="sw" style="height:12px;width:12px;border-radius:50%;background:var(--ink)"></span>墨黑：买盘、波动部分<br><span class="sw" style="height:12px;width:12px;border-radius:50%;background:var(--vio)"></span>紫色：期权<br><span class="sw" style="height:12px;width:12px;border-radius:3px;background:var(--vio2)"></span>深紫：清算与限制、超额资本附加费<br><span class="sw" style="height:10px;border:1.5px dashed var(--ink)"></span>虚框：缺口<br><span class="sw" style="background:var(--lime);height:10px"></span>荧光：选中的事件、电汇</div>
      <div><b>史实与模型</b>两张图只放官方文件里的事件和单个数字，没有假设的部分。图 2 的数字都是约数，其余部分由合计减去两项得出，7:15 至 8:15 那一步报告没有给出新的总额。正文里 100 万股、每股 $300 的例子和三道小题的数字是假设</div>`,
  figs: { 1: fig1, 2: fig2 }
};
