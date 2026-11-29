// S03-06 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S03-06/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 3、图 4 的静态 SVG 与各图的表格视图
// 图 4 只画 EIA 自己调查的库欣库存；2020 年 4 月 20 日的价格只以 CFTC 报告里的单个数字出现，不画任何价格序列
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S03-06', 'data.js'), 'utf8'), box);
const D = box.window.S0306Data, usd = D.usd, px = D.px, wan = D.wan;
const f1 = v => v.toFixed(1);

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 图 3：基差一天天收窄（宽屏、窄屏各一份） ---------- */
function fig3(W, H, L, R, narrow) {
  const T = 34, B = H - (narrow ? 104 : 70), LO = 57, HI = 60;
  const n = D.CONV.length, x = i => L + i * (R - L) / (n - 1), y = v => B - (v - LO) / (HI - LO) * (B - T);
  const g = [];
  for (const v of [57, 58, 59, 60]) g.push(`<line class="g" x1="${L - 10}" x2="${R + 10}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="ax" x="${L - 16}" y="${f1(y(v) + 4)}" text-anchor="end">$${v}</text>`);
  // 基差竖条
  D.CONV.forEach(([, s, f], i) => { if (f > s) g.push(`<rect class="bs3" x="${f1(x(i) - 5)}" y="${f1(y(f))}" width="10" height="${f1(y(s) - y(f))}" rx="2"/>`); });
  const pts = k => D.CONV.map((r, i) => `${f1(x(i))},${f1(y(r[k]))}`).join(' ');
  g.push(`<polyline class="lf" points="${pts(2)}"/><polyline class="ls" points="${pts(1)}"/>`);
  D.CONV.forEach(([lab, s, f], i) => {
    const last = i === n - 1;
    g.push(`<circle class="pf3" cx="${f1(x(i))}" cy="${f1(y(f))}" r="4.5"/>`);
    if (!last) g.push(`<circle class="ps3" cx="${f1(x(i))}" cy="${f1(y(s))}" r="4.5"/>`);
    g.push(`<text class="xl" x="${f1(x(i))}" y="${B + 24}" text-anchor="middle">${lab}</text>`);
    const b = Math.round((s - f) * 100) / 100, bt = b === 0 ? '$0' : px(b);
    if (narrow) {
      g.push(`<text class="vs" x="${f1(x(i))}" y="${B + 46}" text-anchor="middle">${px(s)}</text><text class="vf" x="${f1(x(i))}" y="${B + 66}" text-anchor="middle">${px(f)}</text>`);
      g.push(`<text class="bl3${b === 0 ? ' z' : ''}" x="${f1(x(i))}" y="${B + 86}" text-anchor="middle">${bt}</text>`);
    } else {
      g.push(`<text class="vf" x="${f1(x(i))}" y="${f1(y(f) - 11)}" text-anchor="middle">${px(f)}</text>`);
      if (!last) g.push(`<text class="vs" x="${f1(x(i))}" y="${f1(y(s) + 21)}" text-anchor="middle">${px(s)}</text>`);
      g.push(`<text class="bl3${b === 0 ? ' z' : ''}" x="${f1(x(i))}" y="${B + 46}" text-anchor="middle">基差 ${bt}</text>`);
    }
  });
  if (narrow) ['现货', '期货', '基差'].forEach((t, i) => g.push(`<text class="xl" x="4" y="${B + 46 + i * 20}">${t}</text>`));
  // 线名：写在第一个点的左边
  g.push(`<text class="nf" x="${f1(x(0) + 10)}" y="${f1(y(D.CONV[0][2]) - 16)}">期货（虚线）</text>`);
  g.push(`<text class="ns" x="${f1(x(0) + 10)}" y="${f1(y(D.CONV[0][1]) + 30)}">现货（实线）</text>`);
  return `<svg class="${narrow ? 'f3n' : 'f3w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}

/* ---------- 图 4：库欣的油罐（宽屏竖柱、窄屏横条各一份） ---------- */
const MAXW = 8000, C = D.CFTC;
const MONTH = { '01/03': '1 月', '02/07': '2 月', '03/06': '3 月', '04/03': '4 月', '05/01': '5 月' };
const flagT = ['4 月 20 日（星期一）', `5 月合约结算价 ${px(C.settle)}`, `与 6 月合约价差 ${px(C.spread)}`];
function fig4Wide() {
  const W = 640, H = 300, L = 54, R = 620, T = 26, B = 250;
  const n = D.CUSH.length, cw = (R - L) / n, bw = cw - 8, y = v => B - v / MAXW * (B - T);
  const g = [];
  for (const v of [0, 2000, 4000, 6000, 8000]) g.push(`<line class="g" x1="${L}" x2="${R}" y1="${f1(y(v))}" y2="${f1(y(v))}"/><text class="ax" x="${L - 8}" y="${f1(y(v) + 4)}" text-anchor="end">${v.toLocaleString('en-US')}</text>`);
  let hx = 0;
  D.CUSH.forEach(([d, k], i) => {
    const v = k / 10, xx = L + i * cw + 4, hl = d === D.HL;
    g.push(`<rect class="bar${hl ? ' hl' : ''}" x="${f1(xx)}" y="${f1(y(v))}" width="${f1(bw)}" height="${f1(B - y(v))}" rx="2"/>`);
    if (MONTH[d]) g.push(`<line class="tk" x1="${f1(xx)}" x2="${f1(xx)}" y1="${B}" y2="${B + 6}"/><text class="ax" x="${f1(xx)}" y="${B + 20}">${MONTH[d]}</text>`);
    if (hl) { hx = xx; g.push(`<text class="hv" x="${f1(xx + bw / 2)}" y="${f1(y(v) - 8)}" text-anchor="middle">${wan(k)}</text><text class="hd" x="${f1(xx + bw / 2)}" y="${B + 38}" text-anchor="middle">4/17</text>`); }
  });
  // 工作库容
  g.push(`<line class="cap" x1="${L}" x2="${R}" y1="${f1(y(D.CAP))}" y2="${f1(y(D.CAP))}"/><text class="capl" x="${R}" y="${f1(y(D.CAP) - 7)}" text-anchor="end">工作库容约 ${D.CAP.toLocaleString('en-US')} 万桶</text>`);
  // 小旗：4 月 17 日与 4 月 24 日两根柱子之间
  const fx = hx + bw + 4, fy = 62, bx0 = L + 14, bx1 = bx0 + 206;
  g.push(`<line class="flg" x1="${f1(fx)}" x2="${f1(fx)}" y1="${fy}" y2="${B}"/><line class="flg" x1="${bx1}" x2="${f1(fx)}" y1="${fy}" y2="${fy}"/>`);
  g.push(`<rect class="fbx" x="${bx0}" y="${fy - 18}" width="${bx1 - bx0}" height="70" rx="8"/>`);
  flagT.forEach((t, i) => g.push(`<text class="ft${i === 1 ? ' b' : ''}" x="${bx0 + 12}" y="${fy + i * 20}">${t}</text>`));
  return `<svg class="f4w" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}
function fig4Tall() {
  const W = 360, L = 52, R = 346, T = 40, rh = 22, gap = 62;
  const x = v => L + v / MAXW * (R - L);
  const hi = D.CUSH.findIndex(r => r[0] === D.HL);
  const yy = i => T + i * rh + (i > hi ? gap : 0);
  const B = yy(D.CUSH.length - 1) + rh + 4, H = B + 30;
  const g = [];
  for (const v of [0, 4000, 8000]) g.push(`<line class="g" x1="${f1(x(v))}" x2="${f1(x(v))}" y1="${T - 6}" y2="${B}"/><text class="ax" x="${f1(x(v))}" y="${B + 16}" text-anchor="${v === 0 ? 'start' : v === MAXW ? 'end' : 'middle'}">${v.toLocaleString('en-US')}</text>`);
  D.CUSH.forEach(([d, k], i) => {
    const v = k / 10, hl = d === D.HL, top = yy(i);
    g.push(`<text class="ax${hl ? ' hd' : ''}" x="${L - 6}" y="${top + 15}" text-anchor="end">${d}</text>`);
    g.push(`<rect class="bar${hl ? ' hl' : ''}" x="${L}" y="${top + 2}" width="${f1(x(v) - L)}" height="${rh - 4}" rx="2"/>`);
    g.push(`<text class="bv${hl ? ' on' : ''}" x="${f1(x(v) - 5)}" y="${top + 15.5}" text-anchor="end">${wan(k)}</text>`);
  });
  g.push(`<line class="cap" x1="${f1(x(D.CAP))}" x2="${f1(x(D.CAP))}" y1="${T - 22}" y2="${B}"/><text class="capl" x="${f1(x(D.CAP) - 4)}" y="${T - 10}" text-anchor="end">工作库容约 ${D.CAP.toLocaleString('en-US')}</text>`);
  // 小旗：插在 4 月 17 日与 4 月 24 日两行之间
  const fy = yy(hi) + rh + 6;
  g.push(`<rect class="fbx" x="${L}" y="${fy}" width="${R - L}" height="${gap - 12}" rx="8"/>`);
  g.push(`<text class="ft b" x="${L + 10}" y="${fy + 20}">4 月 20 日 · ${flagT[1]}</text><text class="ft" x="${L + 10}" y="${fy + 38}">${flagT[2]}</text>`);
  return `<svg class="f4t" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}

/* ---------- 表格视图 ---------- */
const scenName = { down: '价格跌了', up: '价格涨了' };
const rows1 = ['down', 'up'].flatMap(sc => [true, false].map(h => {
  const r = D.hedge(sc, h), s = D.SCEN[sc];
  return `<tr><td>${scenName[sc]} · ${h ? '套保' : '不套保'}（期货 ${px(s.fut)}、本地 ${px(s.cash)}）</td><td class="n">${usd(r.sale)}</td><td class="n">${usd(r.futPL, true)}</td><td class="n">${usd(r.tot)}</td><td class="n">${px(r.per)}</td></tr>`;
})).join('');
const dayName = i => i === 0 ? '买入' : '第 ' + i + ' 天';
const rows2 = D.days.map((r, i) => `<tr><td>${dayName(i)}</td><td class="n">${px(r.p)}</td><td class="n">${i ? px(r.d, true) : '—'}</td><td class="n">${i ? usd(r.vm, true) : '—'}</td><td class="n">${r.call ? `${usd(r.pre)} → 补 ${usd(r.call)} → ${usd(r.bal)}` : usd(r.bal)}</td></tr>`).join('');
const rows3 = D.CONV.map(([lab, s, f]) => { const b = Math.round((s - f) * 100) / 100; return `<tr><td>${lab}</td><td class="n">${px(s)}</td><td class="n">${px(f)}</td><td class="n">${b === 0 ? '$0' : px(b)}</td></tr>`; }).join('');
const half = Math.ceil(D.CUSH.length / 2);
const rows4 = D.CUSH.slice(0, half).map((r, i) => {
  const o = D.CUSH[i + half];
  const c = ([d, k]) => `<td${d === D.HL ? ' class="hlr"' : ''}>2020/${d}</td><td class="n">${k.toLocaleString('en-US')}</td><td class="n">${wan(k)}</td>`;
  return `<tr>${c(r)}${o ? c(o) : '<td></td><td></td><td></td>'}</tr>`;
}).join('');

const peak = D.CUSH.reduce((a, r) => r[1] > a[1] ? r : a);
const hlRow = D.CUSH.find(r => r[0] === D.HL);
const md = d => +d.slice(0, 2) + ' 月 ' + +d.slice(3) + ' 日';

module.exports = {
  md: path.join(__dirname, '..', 'S03-06 课文 v1 候选.md'),
  n: 6,
  q: '一份未来交割的合约，怎样转移价格风险？',
  goal: '能用一个套保例子和一个保证金账户，说明期货怎样锁定价格、怎样每天结清盈亏，并解释 2020 年 4 月 20 日的负价格从哪里来',
  desc: 'MarketPilot S03-06：期货从远期合约演变而来。套期保值与基差、保证金与逐日盯市、到期收敛与持有成本，以及 2020 年 4 月 20 日 WTI 5 月合约为什么结算在每桶 −$37.63。',
  scripts: ['data.js'],
  hero: `    <figure class="tape" aria-labelledby="tape-t">
      <div class="tape-hd"><span id="tape-t">WTI 原油期货 · 2020 年 5 月交割</span><span class="tape-x">NYMEX · 每份 1,000 桶 · 美元/桶</span></div>
      <p class="tape-d">2020 年 4 月 20 日，星期一</p>
      <ol class="tape-rows">
        <li><span class="tm">前一天傍晚</span><span class="ev">开盘</span><b>${px(C.open)}</b></li>
        <li class="thin"><span class="tm">下午 2:08 前后</span><span class="ev">跌破零</span></li>
        <li><span class="tm">下午 2:29</span><span class="ev">盘中最低成交</span><b>${px(C.low)}</b></li>
        <li class="hit"><span class="tm">下午 2:30</span><span class="ev">当天结算价</span><b>${px(C.settle)}</b></li>
        <li class="nx"><span class="tm">4 月 21 日</span><span class="ev">到期结算</span><b>${px(C.expiry)}</b></li>
      </ol>
      <p class="tape-src">CFTC 工作人员中期报告，2020 年 11 月 23 日</p>
    </figure>`,
  credits: `  <p class="credits"><b>数据</b> 库欣原油周度库存：美国能源信息署（Source: U.S. Energy Information Administration，2026-11-18 发布）· 2020 年 4 月 20 日前后的价格：美国商品期货交易委员会工作人员中期报告（2020-11-23），只引用单个数字 · 开场与课内各图均为原创排版</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：价格、账上的钱<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：扣钱、追缴、压力<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步、基差、高亮<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：维持线、期货、公告</div>
      <div><b>史实与模型</b>开场的五个时刻和价格来自 CFTC 工作人员的报告。图 1 至图 3 是假设的例子，农户、炼油厂和所有价格都是为了好算取的整数，不是哪一天的真实报价。图 4 的库存是 EIA 公布的真实周度数据，图上的两个价格是 CFTC 报告里的单个数字</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">农户的两个秋天</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">${D.Q.toLocaleString('en-US')} 蒲式耳小麦；春天以 ${px(D.F0)} 卖出 12 月期货；秋天本地价比期货低 ${px(-D.BASIS)}</p>
  <div class="ctl f1-ctl">
    <span class="seg" role="group" aria-label="秋天的价格" id="fig1-sc"><button type="button" data-k="down" aria-pressed="true">价格跌了</button><button type="button" data-k="up" aria-pressed="false">价格涨了</button></span>
    <span class="seg" role="group" aria-label="是否套保" id="fig1-hg"><button type="button" data-k="1" aria-pressed="true">套保</button><button type="button" data-k="0" aria-pressed="false">不套保</button></span>
  </div>
  <div class="pf-stage f1">
    <p class="f1-px" id="fig1-px"></p>
    <div class="f1-bars" id="fig1-bars">
      <div class="br" data-r="sale"><span class="bk">卖粮收入</span><span class="bt"><i class="z"></i><i class="b"></i></span><b class="bv"></b></div>
      <div class="br" data-r="fut"><span class="bk">期货盈亏</span><span class="bt"><i class="z"></i><i class="b"></i></span><b class="bv"></b></div>
      <div class="br tot" data-r="tot"><span class="bk">合计</span><span class="bt"><i class="z"></i><i class="b"></i></span><b class="bv"></b></div>
    </div>
    <p class="f1-per" id="fig1-per"></p>
  </div>
  <p class="verdict">套保把两个秋天变成了同一个数</p>
  <p class="sr" id="fig1-out" aria-live="polite"></p>
  <details class="tbl"><summary>表格：四种组合</summary><div class="tblw"><table class="bs"><thead><tr><th>组合</th><th>卖粮收入</th><th>期货盈亏</th><th>合计</th><th>每蒲式耳</th></tr></thead><tbody>${rows1}</tbody></table></div></details>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一个期货账户的五天</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">炼油厂买入 1 份原油期货：${D.SIZE.toLocaleString('en-US')} 桶，${px(D.P0)}；初始保证金 ${usd(D.IM)}，维持保证金 ${usd(D.MM)}</p>
  <div class="pf-stage f2">
    <div class="f2g">
      <div class="f2c"><p class="k">每天的结算价（美元/桶）</p><svg id="fig2-p" viewBox="0 0 300 200" aria-hidden="true"></svg></div>
      <div class="f2c"><p class="k">账户余额与当天的变动保证金（美元）</p><svg id="fig2-b" viewBox="0 0 400 260" aria-hidden="true"></svg></div>
    </div>
    <dl class="f2-sum" id="fig2-sum">
      <div><dt>五天变动保证金合计</dt><dd>${D.days.slice(1).map((r, i) => (i ? (r.vm < 0 ? ' − ' : ' + ') + usd(Math.abs(r.vm)) : usd(r.vm))).join('')} = <b>${usd(D.vmSum)}</b></dd></div>
      <div><dt>从现金看</dt><dd>放进 ${usd(D.days[5].dep)}，剩下 ${usd(D.days[5].bal)}，差 <b>${usd(D.days[5].dep - D.days[5].bal)}</b></dd></div>
    </dl>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：六步的账户</summary><div class="tblw"><table class="bs"><thead><tr><th>天</th><th>结算价</th><th>比前一天</th><th>变动保证金</th><th>账户余额</th></tr></thead><tbody>${rows2}</tbody></table></div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">基差一天天收窄</span><span class="kind model">假设的数字</span></figcaption>
  <p class="pf-desc">同一地点、同一等级的原油；四个时点等距排列，示意，不按真实天数比例；荧光竖条是基差</p>
  <div class="pf-stage f3">${fig3(640, 300, 120, 600, false)}${fig3(360, 400, 78, 330, true)}</div>
  <p class="sr">现货与期货的差距从 60 天前的 −$1.20，到 30 天前的 −$0.60、10 天前的 −$0.20，到期时为零；两条线各自上下起伏。各点数值见下表</p>
  <p class="pf-note">价格本身可以涨可以跌，收窄的是两者之差</p>
  <details class="tbl"><summary>表格：四个时点</summary><div class="tblw"><table class="bs"><thead><tr><th>距到期</th><th>现货</th><th>期货</th><th>基差（现货 − 期货）</th></tr></thead><tbody>${rows3}</tbody></table></div></details>
</figure>`,
    4: `<figure class="pf" id="fig4" aria-labelledby="fig4-t">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">库欣的油罐，2020 年 1 月到 5 月</span><span class="kind">真实数据 · EIA 周度</span></figcaption>
  <p class="pf-desc">柱：每周末库欣的原油库存（万桶）；虚线：罐区工作库容；荧光柱是 4 月 17 日那一周</p>
  <div class="pf-stage f4">${fig4Wide()}${fig4Tall()}</div>
  <p class="sr">库欣原油库存 1 月初约 ${wan(D.CUSH[0][1])} 万桶，3 月下旬起快速上升，4 月 17 日那一周约 ${wan(hlRow[1])} 万桶，${md(peak[0])}那一周最高约 ${wan(peak[1])} 万桶；工作库容约 ${D.CAP.toLocaleString('en-US')} 万桶。4 月 20 日，5 月合约结算价 ${px(C.settle)}，与 6 月合约的价差 ${px(C.spread)}。各周数值见下表</p>
  <p class="pf-note f4-hl">4 月 17 日那一周：约 ${wan(hlRow[1])} 万桶，其中约 200 万桶还在管道等运输途中，罐区约 76% 已满（EIA 文章的口径）。周度库存含管道存量与在途原油，所以和「罐区约 76%」的算法不同</p>
  <p class="pf-note">库存：EIA，Cushing, OK Ending Stocks of Crude Oil（2026-11-18 发布）；工作库容：EIA 文章与库容调查；4 月 20 日的两个价格：CFTC 工作人员中期报告。只写单个数字，不画价格线</p>
  <details class="tbl"><summary>表格：2020 年各周库存</summary><div class="tblw"><table class="bs f4tb"><thead><tr><th>周末</th><th>千桶</th><th>万桶</th><th>周末</th><th>千桶</th><th>万桶</th></tr></thead><tbody>${rows4}</tbody></table></div></details>
</figure>`
  }
};
