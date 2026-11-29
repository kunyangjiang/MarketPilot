// S03-04 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S03-04/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S03-04', 'data.js'), 'utf8'), box);
const D = box.window.S0304Data, usd = D.usd, pct = D.pct;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* 图 1：溢价、折价两段分步，各有一套控件 */
function fig1() {
  const run = (m, on) => `<div class="f1-run${on ? '' : ' idle'}"${on ? '' : ' hidden'} data-m="${m}"><p class="f1-rh">${m === 'cre' ? '溢价时：申购' : '折价时：赎回'}</p><div class="pf-now" aria-live="polite"></div>${ctrl}<ol class="pf-steps"></ol></div>`;
  const B = D.basket.map(x => `<tr><td>${x.n}</td><td class="n">${x.q.toLocaleString('en-US')} 股</td></tr>`).join('');
  return `<figure class="pf f1fig" id="fig1" data-mode="cre" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">申购与赎回：<span class="f1-tm">溢价时</span></span><span class="kind model">简化例子</span></figcaption>
  <div class="ctl"><span class="seg" role="group" aria-label="看哪一种情形"><button type="button" data-m="cre" aria-pressed="true">溢价 0.40%</button><button type="button" data-m="red" aria-pressed="false">折价 0.40%</button></span></div>
  <div class="pf-stage f1">
    <div class="f1-top">
      <p class="f1-px"><span>份额中间价 <b class="f1-mid"></b></span><span>篮子合每份 <b>${usd(D.NAV, 0, 2)}</b></span><span class="f1-pd"></span></p>
      <p class="f1-tot"><span>份额总数</span><b class="f1-tn"></b></p>
    </div>
    <div class="f1-grid">
      <div class="bx mkt" data-b="mkt"><p class="bx-h"><b>交易所</b><small>二级市场</small></p>
        <div class="f1-q"><span class="f1-qk">ETF 份额</span><span class="f1-qv" data-q="etf"></span><span class="f1-ps" data-p="etf"></span></div>
        <div class="f1-q"><span class="f1-qk">股票甲 · 乙 · 丙</span><span class="f1-qv" data-q="stk"></span><span class="f1-ps" data-p="stk"></span></div>
      </div>
      <div class="bx ap" data-b="ap"><p class="bx-h"><b>AP</b><small>授权参与人</small></p><dl class="bx-l"></dl></div>
      <div class="bx fund" data-b="fund"><p class="bx-h"><b>基金</b><small>一级市场</small></p><p class="bx-t"></p></div>
    </div>
    <ol class="f1-flows" aria-label="这一步的流向"></ol>
  </div>
  ${run('cre', true)}
  ${run('red', false)}
  <details class="tbl"><summary>表格：篮子与两种情形的账</summary><div class="tblw">
    <table class="bs"><caption>一个篮子（换 ${D.N.toLocaleString('en-US')} 份）</caption><thead><tr><th>股票</th><th>股数</th></tr></thead><tbody>${B}</tbody></table>
    <table class="bs"><caption>溢价 ${pct(D.prem)}：申购</caption><thead><tr><th>步骤</th><th>金额</th></tr></thead><tbody>
      <tr><td>买篮子（多付半个价差）</td><td class="n">${usd(-D.cr.buy, 1, 2)}</td></tr>
      <tr><td>申购费</td><td class="n">${usd(-D.FEE, 1, 2)}</td></tr>
      <tr><td>按买一 ${usd(D.cr.bid)} 卖出 ${D.N.toLocaleString('en-US')} 份</td><td class="n">${usd(D.cr.sell, 1, 2)}</td></tr>
      <tr><td>第 31 条费用</td><td class="n">${usd(-D.cr.fee31, 1, 2)}</td></tr>
      <tr class="tot"><td>净利润</td><td class="n">${usd(D.cr.net, 1, 2)}</td></tr>
    </tbody></table>
    <table class="bs"><caption>折价 ${Math.abs(D.disc).toFixed(2)}%：赎回</caption><thead><tr><th>步骤</th><th>金额</th></tr></thead><tbody>
      <tr><td>按卖一 ${usd(D.rd.ask)} 买进 ${D.N.toLocaleString('en-US')} 份</td><td class="n">${usd(-D.rd.buy, 1, 2)}</td></tr>
      <tr><td>赎回费</td><td class="n">${usd(-D.FEE, 1, 2)}</td></tr>
      <tr><td>卖出换回的股票（少拿半个价差）</td><td class="n">${usd(D.rd.sell, 1, 2)}</td></tr>
      <tr><td>第 31 条费用</td><td class="n">${usd(-D.rd.fee31, 1, 2)}</td></tr>
      <tr class="tot"><td>净利润</td><td class="n">${usd(D.rd.net, 1, 2)}</td></tr>
    </tbody></table>
  </div></details>
  <p class="pf-note">假设的股票 ETF，不对应任何真实基金。实线是钱，虚线是股票或份额</p>
</figure>`;
}

/* 图 2 的表格视图：与滑块用同一套公式 */
function cell(p, k) {
  const r = D.point(p, k), v = usd(r.net, 1, 2);
  if (r.act === 'cre') return '申购 ' + v;
  if (r.act === 'red') return '赎回 ' + v;
  if (Math.abs(r.cre - r.red) < 0.05) return '不动（' + v + '）';
  return '不动（' + (p < 0 ? '赎回 ' : '申购 ') + v + '）';
}
const lab = p => (p === 0 ? '0' : pct(p));
const rows2 = D.TABLE_PTS.map(p => `<tr><td class="n">${lab(p)}</td><td>${cell(p, 1)}</td><td>${cell(p, D.HARD)}</td></tr>`).join('');
const b1 = D.band(1), b5 = D.band(D.HARD);

/* 图 3：2020 年 3 月的时间线（文字与课文一致） */
const TL = [
  ['3 月上旬', '美国交易商从客户那里净买入的公司债金额减少（持续到 3 月 12 日）'],
  ['3 月 12 日', '公司债 ETF 折价骤升；当天波动率指数 VIX 达到 2008 年金融危机以来的最高值', 'hi'],
  ['3 月 15 日', '美联储开始大规模购买国债和机构抵押贷款支持证券；折价随后收窄', 'fed'],
  ['3 月 18 日', '美联储与财政部设立支持货币市场基金的贷款工具', 'fed'],
  ['3 月 19 日', '折价再度扩大：投资级 ETF 平均 <b>5.3%</b>，以短期债券为主的平均 <b>6.9%</b>', 'hi'],
  ['3 月 23 日<small>美东时间上午 8 点</small>', '美联储宣布两项公司信用工具，其中一项可以购买 ETF；折价回落，部分转为溢价', 'fed'],
  ['4 月 9 日', '可购买的范围扩展到高收益债 ETF', 'fed']
];

/* 图 4：四个滑块 */
const sl = (i, v) => `<label class="rng" for="fig4-s${i}">${D.TERMS[i]} <span class="val" id="fig4-v${i}">${v}%</span><input type="range" id="fig4-s${i}" min="0" max="5" step="0.5" value="${v}"></label>`;
const P1 = D.PRESETS.one, P2 = D.PRESETS.two, s1 = P1.reduce((a, b) => a + b), s2 = P2.reduce((a, b) => a + b);
const fmtP = v => (v === 0 ? '0' : v + '%');

module.exports = {
  md: path.join(__dirname, '..', 'S03-04 课文 v1 候选.md'),
  n: 4,
  q: '是什么力量把 ETF 的价格拉回资产净值？申赎套利在什么时候失灵？',
  goal: '能说明申购赎回套利如何让 ETF 价格通常贴近资产净值，并解释为什么折价和溢价不会被完全消除',
  desc: 'MarketPilot S03-04：ETF 有净值和市场价格两个价格。授权参与人的申购与赎回怎样把两者拉近，套利成本为什么留下一段无套利区间，以及 2020 年 3 月公司债 ETF 的 5% 折价为什么有两种读法。',
  scripts: ['data.js'],
  hero: `    <figure class="duo" aria-labelledby="duo-cap">
      <div class="duo-a">
        <p class="duo-k">平时<span>SEC 用 2018 年数据回测</span></p>
        <p class="duo-n">49<small>只</small></p>
        <p class="duo-t">2,046 只交易所交易基金里，份额价格连续超过 7 个交易日比持有的资产多值或少值 2% 以上、会触发披露的数量</p>
      </div>
      <div class="duo-b">
        <p class="duo-k">2020 年 3 月 19 日<span>欧洲和美国的投资级公司债 ETF</span></p>
        <p class="duo-n">5.3<small>%</small></p>
        <p class="duo-t">份额价格平均比账上的债券低这么多；以短期债券为主的那一部分，平均低 6.9%</p>
      </div>
      <figcaption id="duo-cap">SEC《交易所交易基金》最终规则（2019）· BIS Bulletin No. 6（2020）</figcaption>
    </figure>`,
  credits: `  <p class="credits"><b>数据</b> 开场与图 3：美国证券交易委员会 2019 年 ETF 规则；国际清算银行 BIS Bulletin No. 6（2020）与 BIS Quarterly Review（2021 年 3 月），只引用文字中的数字 · 开场与各图均为原创排版，图 1、图 2、图 4 的基金都是假设的</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>实线：钱<br><span class="sw" style="border-top:3px dashed var(--ink)"></span>虚线：股票、份额<br><span class="sw" style="border-top:8px solid var(--pale)"></span>浅紫：无套利区间<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步、当前位置</div>
      <div><b>史实与模型</b>开场和图 3 的日期与数字来自 SEC 和 BIS 的原文。图 1、图 2 的股票 ETF 与股票甲、乙、丙是假设的，图 2 是教学模型，没有计入价格冲击、时间风险和资金成本。图 4 的公司债 ETF 是示意，不对应任何真实 ETF 或任何一天</div>`,
  figs: {
    1: fig1(),
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">无套利区间</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">拖动溢价或折价，看 AP 会不会出手、能赚多少</p>
  <div class="ctl"><label class="rng" for="fig2-p">溢价 / 折价 <span class="val" id="fig2-pv">${pct(D.P0 / 100)}</span><input type="range" id="fig2-p" min="${D.MIN}" max="${D.MAX}" step="1" value="${D.P0}" aria-describedby="fig2-st"></label></div>
  <div class="ctl"><label class="tg"><input type="checkbox" id="fig2-hard"> 篮子更难买（三只股票的半个价差都放大到 ${D.HARD} 倍）</label></div>
  <div class="pf-stage f2">
    <svg class="f2w" id="fig2-w" viewBox="0 0 640 110" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-n" viewBox="0 0 340 118" aria-hidden="true"></svg>
    <p class="f2-key" aria-hidden="true"><span class="k-band"></span>无套利区间<span class="k-now"></span>当前的溢价或折价</p>
    <dl class="outs">
      <div><dt>AP 的动作</dt><dd id="fig2-act"></dd></div>
      <div><dt>净利润</dt><dd id="fig2-net"></dd></div>
      <div><dt>当前区间</dt><dd id="fig2-band"></dd></div>
    </dl>
  </div>
  <p class="verdict" id="fig2-st" aria-live="polite"></p>
  <p class="pf-note">假设的股票 ETF，数字不对应任何真实基金。模型没有计入价格冲击、时间风险和资金成本，真实的区间更宽</p>
  <details class="tbl"><summary>表格：九个点的结果</summary><div class="tblw">
    <table class="bs"><caption>无套利区间：约 ±${b1.up.toFixed(2)}%；篮子更难买时约 ±${b5.up.toFixed(2)}%</caption><thead><tr><th>溢价 / 折价</th><th>半个价差照常</th><th>篮子更难买</th></tr></thead><tbody>${rows2}</tbody></table>
  </div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">2020 年 3 月：折价的几次起落</span><span class="kind">史实 · 文字记录</span></figcaption>
  <p class="pf-desc">只摆日期和事件，不画价格曲线</p>
  <div class="pf-stage f3">
    <ol class="tl">
${TL.map(([d, t, c]) => `      <li${c ? ' class="' + c + '"' : ''}><p class="tl-d">${d}</p><p class="tl-t">${t}</p></li>`).join('\n')}
    </ol>
  </div>
  <p class="pf-note">5.3% 与 6.9% 的样本：欧洲和美国持有实物债券、资产超过 2 亿美元的公司债 ETF。来源：BIS Bulletin No. 6（2020 年 4 月 14 日）；BIS Quarterly Review 2021 年 3 月（Todorov）</p>
</figure>`,
    4: `<figure class="pf" id="fig4" aria-labelledby="fig4-t">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">同一个 5% 折价，两种读法</span><span class="kind model">示意模型</span></figcaption>
  <p class="pf-desc">每份净值 ${usd(D.NAVb, 0, 2)}，买一 ${usd(D.BIDb)}、卖一 ${usd(D.ASKb)}。AP 按卖一买进 ${D.NB.toLocaleString('en-US')} 份，花 ${usd(D.costB)}，付赎回费 ${usd(D.FEEB)}，换回按净值算 ${usd(D.navB)} 的债券</p>
  <div class="ctl"><span class="seg" role="group" aria-label="预设" id="fig4-seg"><button type="button" data-k="one" aria-pressed="true">读法一：套利受阻</button><button type="button" data-k="two" aria-pressed="false">读法二：净值陈旧</button></span></div>
  <div class="ctl f4-sl">${P1.map((v, i) => sl(i, v)).join('')}</div>
  <div class="pf-stage f4">
    <p class="f4-h">每份 ${usd(D.NAVb, 0, 2)} 的净值与 ${usd(D.ASKb)} 的买入价之间，差 <b>${usd(D.gapB)}</b>，拆成三段</p>
    <svg class="f4w" id="fig4-w" viewBox="0 0 640 92" aria-hidden="true"></svg>
    <svg class="f4n" id="fig4-n" viewBox="0 0 340 92" aria-hidden="true"></svg>
    <dl class="f4-parts" id="fig4-parts"></dl>
    <dl class="outs">
      <div><dt>四项合计</dt><dd id="fig4-sum"></dd></div>
      <div><dt>能变现</dt><dd id="fig4-real"></dd></div>
      <div><dt>AP 的净利润</dt><dd id="fig4-net"></dd></div>
    </dl>
  </div>
  <p class="verdict" id="fig4-st" aria-live="polite"></p>
  <p class="pf-note">示意，不对应任何真实 ETF 或任何一天。1% 的半个价差取 SEC 工作人员报告所引 3 月中旬投资级公司债价差（1.75 到 2 个百分点）的大约一半；其余参数都是假设。这张图只能说明两种读法各意味着什么，不能告诉你哪一种更对</p>
  <details class="tbl"><summary>表格：两种读法</summary><div class="tblw">
    <table class="bs"><thead><tr><th></th>${D.TERMS.map(t => '<th>' + t + '</th>').join('')}<th>能变现</th><th>净利润</th></tr></thead><tbody>
      <tr><td>读法一：套利受阻</td>${P1.map(v => '<td class="n">' + fmtP(v) + '</td>').join('')}<td class="n">${usd(D.realize(s1))}</td><td class="n">${usd(D.netB(s1), 1)}</td></tr>
      <tr><td>读法二：净值陈旧</td>${P2.map(v => '<td class="n">' + fmtP(v) + '</td>').join('')}<td class="n">${usd(D.realize(s2))}</td><td class="n">${usd(D.netB(s2), 1)}</td></tr>
    </tbody></table>
    <p class="tnote">四项合计 ${D.even.toFixed(2)}% 时盈亏平衡。盈亏平衡的卖一：读法一 ${usd(D.evenAsk(s1))}（中间价折价约 ${D.evenDisc(s1).toFixed(2)}%），读法二 ${usd(D.evenAsk(s2))}（约 ${D.evenDisc(s2).toFixed(2)}%）</p>
  </div></details>
</figure>`
  }
};
