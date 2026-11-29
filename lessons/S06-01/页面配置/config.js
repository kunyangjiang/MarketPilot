// S06-01 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S06-01/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 1 的卡片与三张图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S06-01', 'data.js'), 'utf8'), box);
const D = box.window.S0601Data, usd = D.usd, pct = D.pct;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const stepParts = '<div class="pf-now" aria-live="polite"></div>\n  ' + ctrl + '\n  <ol class="pf-steps"></ol>';

/* 图 1：两张日期卡，行由 data-s 按步亮出 */
const ROWS = [
  ['FOMC 的决定', d => `目标下调 ${D.CUT} 个百分点，到 ${d.to}%<small>${d.when}</small>`],
  ['市场事先料到了吗', d => d.exp],
  ['3 个月期国债收益率', d => `<span class="yl">${D.yld(d.b3)}</span>${D.chg(d.b3)}`],
  ['10 年期国债收益率', d => `<span class="yl">${D.yld(d.y10)}</span>${D.chg(d.y10)}`],
  ['美国股市（市值加权指数，一天）', d => `<b class="mv ${d.up ? 'up' : 'dn'}">${d.stock.replace(/^(\S+) ([\d.]+%)(.*)$/, '<i>$1</i> $2<i>$3</i>')}</b>`]
];
const card = (d, i) => `<div class="f1-day" data-d="${i}"><p class="f1-date">${d.date}</p><dl>${ROWS.map((r, k) =>
  `<div class="f1-r" data-s="${k + 1}"><dt>${r[0]}</dt><dd>${r[1](d)}</dd></div>`).join('')}</dl></div>`;

module.exports = {
  md: path.join(__dirname, '..', 'S06-01 课文 v1 候选.md'),
  n: 1,
  q: '价格对消息的反应取决于什么？',
  goal: '能区分「消息好坏」与「是否超出预期」，并区分影响现金流的消息与影响折现率的消息',
  desc: 'MarketPilot S06-01：2001 年两次同样幅度的降息，股市一涨一跌。意外 = 实际 − 预期，异常回报与事件研究，鲍尔与布朗 1968 年的发现，以及现金流消息与折现率消息两条通道。',
  scripts: ['data.js'],
  hero: `    <figure class="cuts" aria-labelledby="cuts-t">
      <p class="cuts-k" id="cuts-t">2001 年 · 联邦基金利率目标</p>
      <p class="cuts-h">三次降息，每次都是 <b>0.5</b> 个百分点</p>
      <ol class="cuts-tl" aria-label="2001 年前三次降息">
        <li class="a"><span>1 月 3 日</span><b>6%</b><small>两次例会之间</small></li>
        <li class="m"><span>1 月 31 日</span><b>5.5%</b><small>例会</small></li>
        <li class="a"><span>3 月 20 日</span><b>5%</b><small>例会</small></li>
      </ol>
      <dl class="cuts-out">
        <div><dt>1 月 3 日 · 出乎意料</dt><dd>股市当天 <b><i>涨</i> 5.3%</b></dd></div>
        <div class="dn"><dt>3 月 20 日 · 大致料到</dt><dd>股市当天 <b><i>跌</i> 2%<i> 多</i></b></dd></div>
      </dl>
      <p class="cuts-src">FOMC 声明；股市为伯南克与库特纳（2004）报告的市值加权指数一日回报</p>
    </figure>`,
  credits: `  <p class="credits"><b>数据</b> 利率目标：联邦公开市场委员会 2001 年 1 月 3 日、1 月 31 日、3 月 20 日声明 · 国债收益率：美国财政部每日平价收益率曲线 · 股市一日回报：Bernanke 与 Kuttner（2004）报告的统计量 · 图 2 的读数：Ball 与 Brown（1968）· 开场与图均为原创排版</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：好消息组、价格<br><span class="sw" style="border-top:3px dashed var(--vio)"></span>紫色虚线：坏消息组、下跌<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>灰色虚线：起点、基准<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>开场和图 1 是 2001 年的真实记录：利率目标来自 FOMC 声明，国债收益率来自美国财政部，股市的两个数是伯南克与库特纳论文报告的统计量。图 2 只有第 0 个月的两个读数来自鲍尔与布朗的论文，线的形状是示意。图 3 和三家公司甲、乙、丙都是假设的教学例子</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">两次降息的那一天</span><span class="kind">史实</span></figcaption>
  <p class="pf-desc">同样下调 ${D.CUT} 个百分点。点「下一步」，两天同时亮出一行</p>
  <div class="pf-stage f1">
    <div class="f1-cards">${D.days.map(card).join('')}</div>
    <p class="f1-end" data-s="5">同样的降息，差别在于有没有料到</p>
  </div>
  ${stepParts}
  <details class="tbl"><summary>表格：两天的记录</summary><div class="tblw"><table class="bs"><thead><tr><th></th>${D.days.map(d => `<th scope="col">${d.date}</th>`).join('')}</tr></thead><tbody>
    <tr><th scope="row">FOMC 的决定</th>${D.days.map(d => `<td>目标下调 ${D.CUT} 个百分点，到 ${d.to}%（${d.when}）</td>`).join('')}</tr>
    <tr><th scope="row">市场事先料到了吗</th>${D.days.map(d => `<td>${d.exp}</td>`).join('')}</tr>
    <tr><th scope="row">3 个月期国债收益率</th>${D.days.map(d => `<td>${D.yld(d.b3)}，${D.chg(d.b3)}</td>`).join('')}</tr>
    <tr><th scope="row">10 年期国债收益率</th>${D.days.map(d => `<td>${D.yld(d.y10)}，${D.chg(d.y10)}</td>`).join('')}</tr>
    <tr><th scope="row">美国股市（市值加权指数，一天）</th>${D.days.map(d => `<td>${d.stock}</td>`).join('')}</tr>
  </tbody></table></div></details>
  <p class="pf-note">收益率：美国财政部每日平价收益率曲线，前一交易日与当日读数。股市：伯南克与库特纳论文报告的统计量，不是本站整理的价格序列</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">年报公布之前一年，价格已经分开了</span><span class="kind model">示意 · 论文读数</span></figcaption>
  <p class="pf-desc">扣掉大盘之后的累计表现，起点为 1；示意图，不是原论文数据的复制</p>
  <div class="pf-stage f2">
    <svg class="f2w" id="fig2-w" viewBox="0 0 640 320" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-n" viewBox="0 0 340 280" aria-hidden="true"></svg>
    <p class="f2-zoom" data-s="3">第 0 个月是年报公布的那个月：这个月没有异常的跳动</p>
    <p class="f2-msg" data-s="4">年度利润所含信息的 ${D.BB.share}，在公布月之前已经反映在价格里</p>
  </div>
  ${stepParts}
  <p class="pf-note">到公布月，好消息组扣掉大盘后累计约 +${((D.BB.good - 1) * 100).toFixed(1)}%，坏消息组约 −${((1 - D.BB.bad) * 100).toFixed(1)}%（鲍尔与布朗，1968；用净利润与第二种预期办法分组）</p>
  <details class="tbl"><summary>表格：论文报告的读数</summary><div class="tblw"><table class="bs"><thead><tr><th>分组</th><th>第 0 个月的累计表现</th><th>相当于</th></tr></thead><tbody>
    <tr><td>好消息组</td><td class="n">约 ${D.BB.good.toFixed(3)}</td><td class="n">约 +${((D.BB.good - 1) * 100).toFixed(1)}%</td></tr>
    <tr><td>坏消息组</td><td class="n">约 ${D.BB.bad.toFixed(3)}</td><td class="n">约 −${((1 - D.BB.bad) * 100).toFixed(1)}%</td></tr>
    <tr><td colspan="3">年度利润所含的信息，${D.BB.share}在公布月之前已经反映在价格里</td></tr>
  </tbody></table></div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">同一家公司，三种消息</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">假设：增长永续模型，数字只为说明道理</p>
  <div class="pf-stage f3">
    <div class="f3-chart">
      <svg class="f3w" id="fig3-w" viewBox="0 0 360 300" aria-hidden="true"></svg>
      <svg class="f3n" id="fig3-n" viewBox="0 0 340 150" aria-hidden="true"></svg>
    </div>
    <div class="f3-side">
      <p class="f3-tag" id="fig3-tag"></p>
      <dl class="f3-in" id="fig3-in"></dl>
      <p class="f3-p" id="fig3-p"></p>
    </div>
  </div>
  ${stepParts}
  <details class="tbl"><summary>表格：三种消息下的股价</summary><div class="tblw"><table class="bs"><thead><tr><th>情形</th><th>输入的变化</th><th>消息的类型</th><th>股价</th><th>相对起点</th></tr></thead><tbody>
    <tr><td>起点</td><td>每股收益 $6.00，增长率 7%（50% × 14%），折现率 10%</td><td>—</td><td class="n">${usd(D.cases[0].P)}</td><td class="n">—</td></tr>
    <tr><td>第一步</td><td>每股收益 $6.00 → $6.30</td><td>现金流消息</td><td class="n">${usd(D.cases[1].P)}</td><td class="n">${D.rel(D.cases[1].P)}</td></tr>
    <tr><td>第二步</td><td>在第一步之上，新投资回报率 14% → 13%，增长率 7% → ${pct(D.cases[2].g, 1)}</td><td>现金流消息</td><td class="n">${usd(D.cases[2].P)}</td><td class="n">${D.rel(D.cases[2].P)}</td></tr>
    <tr><td>第三步</td><td>回到起点，只有折现率 10% → 10.5%</td><td>折现率消息</td><td class="n">约 ${usd(D.cases[3].P)}</td><td class="n">约 ${D.rel(D.cases[3].P)}</td></tr>
    <tr><td colspan="5">第二步里，回报率降到 ${pct(D.roiStar, 1)}（增长率 ${pct(D.gStar, 2)}）时，股价正好回到 ${usd(D.P0)}</td></tr>
  </tbody></table></div></details>
</figure>`
  }
};
