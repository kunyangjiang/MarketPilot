// S11-04 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S11-04/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 1 的初始画面、图 2 的时间线、图 3 的初始读数和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S11-04', 'data.js'), 'utf8'), box);
const D = box.window.S1104Data, F = D.F1, n0 = D.n0, n1 = D.n1;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const stepParts = '<div class="pf-now" aria-live="polite"></div>\n  ' + ctrl + '\n  <ol class="pf-steps"></ol>';
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;
const seg = (k, lab, items, v0) => `<span class="sg"><span class="sgl" id="${k}-l">${lab}</span><span class="seg" role="radiogroup" aria-labelledby="${k}-l">${items.map(([v, t]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === v0}" tabindex="${v === v0 ? 0 : -1}">${t}</button>`).join('')}</span></span>`;

/* ---------- 开场：形式 B，文字排版。同一个 +160 个基点，压在两本账的接缝上：一边账面变好，一边差一点清盘 ---------- */
const hero = `    <figure class="h114 card" aria-labelledby="h114-cap">
      <p class="h114-k" id="h114-cap"><span>英国，2022 年 9 月下旬</span><span>长期国债收益率，几天之内</span></p>
      <p class="h114-x"><b>+${F.shock}</b><span>个基点</span></p>
      <div class="h114-two">
        <div class="h114-p">
          <p class="h114-w">确定给付型养老金</p>
          <p class="h114-v up">账面变好</p>
          <p class="h114-s">承诺的现值降得比手里的资产多。8 月，资产不够付承诺的计划占两成多，一年前是四成多</p>
        </div>
        <div class="h114-p">
          <p class="h114-w">替养老金管钱的 LDI 基金</p>
          <p class="h114-v dn">差一点清盘</p>
          <p class="h114-s">9 月 27 日晚，几家管理人告诉英格兰银行：多只基金的净值会跌到零以下</p>
        </div>
      </div>
      <p class="h114-f"><b>9 月 28 日上午</b>英格兰银行宣布买入长期国债</p>
      <p class="h114-src">数字与时间取自英格兰银行 2022 年 10 月给议会下院财政委员会的信和 12 月的《金融稳定报告》</p>
    </figure>`;

/* ---------- 图 1：养老金计划和它的 LDI 基金（分步，三步） ---------- */
const s1 = D.svg1(1, false), s1n = D.svg1(1, true);
const t1 = (cap, head, rows) => `<table class="bs"><caption>${cap}</caption><thead><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr><td>${r[0]}</td>${r.slice(1).map(v => `<td class="n">${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">养老金计划和它的 LDI 基金</span><span class="kind">假设的账</span></figcaption>
  <p class="pf-desc">单位百万英镑，都是本课假设的数。修正久期都按 20，价格变动按久期线性估算</p>
  <div class="pf-stage f1">
    <svg class="f1w" id="fig1-w" viewBox="${s1.vb}" role="img" aria-label="养老金计划与基金甲的账表">${s1.inner}</svg>
    <svg class="f1n" id="fig1-n" viewBox="${s1n.vb}" role="img" aria-label="养老金计划与基金甲的账表">${s1n.inner}</svg>
    <ul class="f1-lg" aria-hidden="true"><li><i class="lb"></i>负债</li><li><i class="gr"></i>增长型资产</li><li><i class="pl"></i>押给银行的债券</li><li><i class="fr"></i>基金自有的债券</li><li><i class="eq"></i>基金的本钱</li><li><i class="gh"></i>虚框：上一步的大小</li></ul>
  </div>
  ${stepParts}
  ${tbl('表格：三步的账（单位：百万英镑）', `<div class="f1-tbs">
    ${t1('起点', ['', '计划', '基金甲'], [['负债 / 回购借款', n0(F.s1.liab), n0(F.s1.repo)], ['资产 / 金边债券', n0(F.s1.assets), n0(F.s1.gilts)], ['其中增长型', n0(F.s1.growth), '—'], ['基金甲的净值', n0(F.s1.stake), n0(F.s1.eq)], ['杠杆', '—', '2 倍'], ['收益率缓冲', '—', n0(F.s1.buf) + ' 个基点']])}
    ${t1('收益率升 ' + F.shock + ' 个基点', ['', '计划', '基金甲'], [['负债 / 回购借款', n0(F.s2.liab), n0(F.s2.repo)], ['资产 / 金边债券', n0(F.s2.assets), n0(F.s2.gilts)], ['其中增长型', n0(F.s2.growth), '—'], ['基金甲的净值', n0(F.s2.stake), n0(F.s2.eq)], ['银行追缴的抵押品', '—', n0(F.s2.call)], ['杠杆', '—', '约 ' + n1(F.s2.lev) + ' 倍'], ['收益率缓冲', '—', '约 ' + n0(F.s2.buf) + ' 个基点']])}
    ${t1('拉回 2 倍杠杆的两条路', ['', '补钱', '卖债'], [['养老金汇来的现金', n0(F.inj.cash), '0'], ['卖出的债券', '0', n0(F.sell.sold)], ['金边债券', n0(F.inj.gilts), n0(F.sell.gilts)], ['回购借款', n0(F.inj.repo), n0(F.sell.repo)], ['基金甲的净值', n0(F.inj.eq), n0(F.sell.eq)], ['计划的增长型资产', n0(F.inj.growth), n0(F.s2.growth)], ['对冲比例', Math.round(F.inj.hedge * 100) + '%', n1(F.sell.hedge * 100) + '%']])}
  </div>`)}
  <p class="pf-note">第 3 步右边的两本小账放大一倍画，虚框是第 2 步的 136。回购折扣率假设为零：借款额等于押给银行的债券市值。因为凸性，按修正久期线性估算会略微高估跌幅</p>
</figure>`;

/* ---------- 图 2：2022 年 9 月 22 日至 2023 年 1 月 12 日（静态时间线） ---------- */
const cell = e => `<li class="f2-c">
        <p class="f2-d">${e.d}${e.w ? `<small>${e.w}</small>` : ''}</p>
        ${e.n.map(([v, u, l]) => `<p class="f2-n"><span class="f2-v"><b>${v}</b>${u ? `<span>${u}</span>` : ''}</span><small>${l}</small></p>`).join('\n        ')}
        <p class="f2-t">${e.t}</p>
        <p class="f2-s">${e.src}</p>
      </li>`;
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">2022 年 9 月 22 日至 2023 年 1 月 12 日</span><span class="kind">英格兰银行文件</span></figcaption>
  <p class="pf-desc">只放英格兰银行文件里写明的单个数字，每一格下面是出处；不画收益率曲线</p>
  <div class="pf-stage f2">
    ${D.PH.map((p, i) => `<section class="f2-ph f2-ph${i}" aria-label="${p}">
      <h3 class="f2-h">${p}</h3>
      <ol class="f2-row">
      ${D.TL.filter(e => e.ph === i).map(cell).join('\n      ')}
      </ol>
    </section>`).join('\n    ')}
  </div>
  <p class="pf-note">买入从 9 月 28 日到 10 月 14 日，共 ${D.buyDays} 个工作日。基点和金额是英格兰银行文件里的数；「至少 500 亿」是把基金管理人的说法按字面加起来的推算，不是实际成交。金额单位英镑</p>
</figure>`;

/* ---------- 图 3：一起卖的时候（交互模型） ---------- */
const d0 = D.sim(D.DEF.L, D.DEF.s0, D.DEF.phi, D.DEF.k, D.DEF.back);
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">一起卖的时候</span><span class="kind model">模型</span></figcaption>
  <p class="pf-desc">一只假设的基金：本钱 100，按起始杠杆借钱买长期金边债券。收益率先升一截，它每一轮都把杠杆拉回原样；许多同类基金同时这样卖，卖出又推高收益率</p>
  <div class="ctl f3-ctl">
    ${seg('fig3-l', '起始杠杆（收益率缓冲）', D.LS.map(L => [String(L), L + ' 倍（' + D.bufLab(L) + '）']), String(D.DEF.L))}
    <label class="rng f3-s">收益率先升多少<span class="val" id="fig3-sv">${D.DEF.s0} 个基点</span><input type="range" id="fig3-s" min="0" max="200" step="10" value="${D.DEF.s0}"></label>
    ${seg('fig3-p', '养老金能及时补上的比例', D.PHIS.map(p => [String(p), Math.round(p * 100) + '%']), String(D.DEF.phi))}
    ${seg('fig3-k', '同类基金每卖出持仓的 1%，长端收益率再升', D.KS.map(k => [String(k), k + ' 个基点']), String(D.DEF.k))}
    <span class="sg f3-b"><span class="sgl" id="fig3-b-l">央行兜底买入</span><button type="button" class="sw3" id="fig3-b" role="switch" aria-checked="false" aria-labelledby="fig3-b-l"><i></i><span>关</span></button></span>
  </div>
  <div class="pf-stage f3">
    <p class="f3-cap">基金的净值，逐轮（右边是按当时的价格算的收益率缓冲）</p>
    <ol class="f3-bars" id="fig3-bars"></ol>
    <div class="f3-tw"><table class="bs f3-t"><thead><tr><th>轮</th><th>要补<span class="lg">的钱</span></th><th>补上<span class="lg">的钱</span></th><th>卖出<span class="lg">的债券</span></th><th><span class="lg">因一起卖</span>多升<span class="lg">（基点）</span></th><th><span class="lg">剩下的</span>净值</th></tr></thead><tbody id="fig3-rows"></tbody></table></div>
  </div>
  <dl class="outs f3-outs" aria-live="polite">
    <div><dt>银行追缴</dt><dd id="fig3-o1">${n1(d0.call)}</dd></div>
    <div><dt>合计补钱</dt><dd id="fig3-o2">${n1(d0.inj)}</dd></div>
    <div><dt>合计卖出</dt><dd id="fig3-o3">${n1(d0.sold)}</dd></div>
    <div><dt>因一起卖多升（基点）</dt><dd id="fig3-o4">${n1(d0.extra)}</dd></div>
    <div><dt>最后净值</dt><dd id="fig3-o5">${n1(d0.E)}</dd></div>
  </dl>
  <p class="verdict" id="fig3-say"></p>
  ${tbl('表格：各档组合的读数', `<table class="bs"><caption>收益率先升 160 个基点，养老金不补钱：按杠杆与影响系数</caption><thead><tr><th>杠杆</th><th>每卖 1% 再升（基点）</th><th>合计卖出</th><th>多升（基点）</th><th>最后净值</th></tr></thead><tbody>
    ${D.tabA.map(r => `<tr><td class="n">${r.L} 倍</td><td class="n">${r.k}</td><td class="n">${n1(r.sold)}</td><td class="n">${n1(r.extra)}</td><td class="n">${n1(r.E)}</td></tr>`).join('\n    ')}
    <tr><td class="n">4 倍</td><td class="n">任意</td><td colspan="3">净值为负</td></tr>
  </tbody></table>
  <table class="bs"><caption>2 倍杠杆，先升 160 个基点，每卖 1% 再升 1 个基点：按养老金及时补上的比例</caption><thead><tr><th>及时补上</th><th>合计补钱</th><th>合计卖出</th><th>多升（基点）</th><th>最后净值</th></tr></thead><tbody>
    ${D.tabB.map(r => `<tr><td class="n">${Math.round(r.phi * 100)}%</td><td class="n">${n1(r.inj)}</td><td class="n">${n1(r.sold)}</td><td class="n">${n1(r.extra)}</td><td class="n">${n1(r.E)}</td></tr>`).join('\n    ')}
  </tbody></table>
  <table class="bs"><caption>2 倍杠杆，养老金不补钱，每卖 1% 再升 1 个基点：按收益率先升多少</caption><thead><tr><th>先升（基点）</th><th>追缴</th><th>合计卖出</th><th>多升（基点）</th><th>最后净值</th></tr></thead><tbody>
    ${D.tabC.map(r => `<tr><td class="n">${r.s0}</td><td class="n">${n1(r.call)}</td><td class="n">${n1(r.sold)}</td><td class="n">${n1(r.extra)}</td><td class="n">${n1(r.E)}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">模型：每轮按修正久期 20 线性估算价格变动；卖出对收益率的影响系数是假设，不是估计。累计变动很大时，线性近似明显高估跌幅，读数只看方向和量级。打开「央行兜底买入」时，卖出不再推高收益率</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S11-04 课文 v1 候选.md'),
  n: 4,
  q: '怎样用全课程的工具还原一次事件？',
  goal: '能按「谁持有什么、用什么钱持有、谁被迫行动、谁出手干预」拆解一个新案例',
  desc: 'MarketPilot S11-04：2022 年 9 月英国金边债券与 LDI 基金的危机。收益率上升让确定给付型养老金账面变好，替它们管钱的 LDI 基金却差一点清盘；按基点量的收益率缓冲、保证金追缴、补钱还是卖债、同类基金一起卖的放大，英格兰银行限时限量的买入，以及事后加厚的缓冲和新的借款工具。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创排版与示意。开场和图 2 的日期与数字取自英格兰银行公开文件（坎利夫致议会下院财政委员会的信，2022 年 10 月 5 日与 18 日；《金融稳定报告》，2022 年 12 月；《季度公报》，2023 年），都是单个数字，没有画出任何收益率、价格或汇率的走势；图 1、图 3 的养老金计划和基金是本课的假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid #c9ced8"></span>灰色：负债、借款<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：押给银行、被追缴的债券<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：基金的本钱<br><span class="sw" style="border-top:2px dashed var(--ink)"></span>虚框：上一步的大小</div>
      <div><b>史实与模型</b>开场和图 2 的日期、基点和金额取自英格兰银行文件。图 1 的养老金计划、基金甲和 ${F.shock} 个基点下的账是本课的假设；图 3 是教学模型，杠杆、补钱比例和「每卖 1% 再升几个基点」都是假设，读数不是对 2022 年的估计</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
