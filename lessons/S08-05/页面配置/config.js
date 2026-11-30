// S08-05 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S08-05/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 1 的九种组合表、图 2 的时间线与表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S08-05', 'data.js'), 'utf8'), box);
const D = box.window.S0805Data, num = D.num, usd = D.usd;

/* ---------- 开场：形式 B，文字排版叙事 ---------- */
const hero = `    <figure class="wk" aria-labelledby="wk-t">
      <div class="wk-hd"><span id="wk-t">一份周末发出的卖出指令</span><span class="wk-k">史实</span></div>
      <div class="wk-r">
        <p class="wk-d"><b>10 月 17 日</b><span>1987 年</span><span>星期六</span></p>
        <div class="wk-b"><p class="wk-w">一家机构收到顾问的通知：按周五的收盘价，周一应当卖掉手里剩下股票的</p><p class="wk-n">70%</p><p class="wk-s">没有新闻，只有价格</p></div>
      </div>
      <div class="wk-r mon">
        <p class="wk-d"><b>10 月 19 日</b><span>1987 年</span><span>星期一</span></p>
        <div class="wk-b"><p class="wk-w">道琼斯工业平均指数，一天之内</p><p class="wk-n">−508<i>点</i><small>−22.6%</small></p></div>
      </div>
      <p class="wk-src">依据《布雷迪报告》（1988 年 1 月）。报告说明，这份通知是一个极端的例子</p>
    </figure>`;

/* ---------- 图 1：卖得掉吗：一家与许多家（教学模型） ---------- */
const seg = (k, lab, vals, v0, f) => `<span class="f1-g"><span class="f1-gl" id="fig1-${k}-l">${lab}</span><span class="seg" role="group" aria-labelledby="fig1-${k}-l" data-k="${k}">${vals.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === v0}">${f(v)}</button>`).join('')}</span></span>`;
// 九种组合的终点：增益小于 1 时取循环的极限（与图方案的表一致），卖光时取上限
const ends = [];
for (const M of D.MS) for (const d of D.DS) {
  const r = D.run(M, d);
  const sold = r.out ? num(r.sold) + ' 份（全部卖光）' : '约 ' + num(r.g < 1 ? D.RULE * M * D.SHOCK / (1 - r.g) : r.sold) + ' 份';
  ends.push(`<tr><td class="n">${M}</td><td class="n">${num(d)}</td><td class="n">${D.gain(r.g)}</td><td class="n">${usd(r.own)}</td><td class="n">${usd(r.price)}</td><td>${sold}</td><td class="n">${r.rows.length}</td></tr>`);
}
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">卖得掉吗：一家与许多家</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选保险机构的家数和别人的承接能力，再点「下一轮」，一轮一轮往下走</p>
  <div class="ctl f1-ctl">
    ${seg('m', '保险机构', D.MS, D.M0, v => v + ' 家')}
    ${seg('d', '价格每多跌 $1，需要净卖出', D.DS, D.D0, v => num(v) + ' 份')}
  </div>
  <dl class="f1-vs">
    <div class="one"><dt>一家机构以为自己会让价格再跌</dt><dd id="fig1-own">$0.10</dd><small id="fig1-own-s">只算自己第一轮的 1,000 份</small></div>
    <div class="all"><dt>大家一起卖，价格实际再跌</dt><dd id="fig1-all">$0.00</dd><small id="fig1-all-s">从 $95 算起</small></div>
  </dl>
  <div class="pf-stage f1">
    <div class="f1-scale">
      <svg class="f1v" id="fig1-v" viewBox="0 0 210 440" aria-hidden="true"></svg>
      <svg class="f1h" id="fig1-h" viewBox="0 0 340 96" aria-hidden="true"></svg>
    </div>
    <div class="f1-r">
      <p class="f1-meta" id="fig1-meta"></p>
      <div class="f1-lw" id="fig1-lw" tabindex="0" role="region" aria-label="逐轮列表"><table class="bs f1-t"><thead><tr><th>轮</th><th>本轮卖出</th><th class="f1-c">累计卖出</th><th>轮末价格</th></tr></thead><tbody id="fig1-rows"></tbody></table></div>
      <p class="f1-res" id="fig1-res" hidden></p>
      <p class="f1-edge" id="fig1-edge" hidden>这一组里循环不会自己停，直到各家无股可卖</p>
    </div>
  </div>
  <p class="f1-live" id="fig1-live" aria-live="polite"></p>
  <div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一轮</button><button type="button" data-a="end">走到底</button><button type="button" data-a="again">重来</button><span class="cnt" id="fig1-cnt"></span></div>
  <details class="tbl"><summary>表格：九种组合最后停在哪里</summary><div class="tblw"><table class="bs"><thead><tr><th>保险机构</th><th>每跌 $1 需净卖出</th><th>循环增益</th><th>一家以为再跌</th><th>价格停在</th><th>全体累计卖出</th><th>轮数</th></tr></thead><tbody>
    ${ends.join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">教学模型，机构、规则和价格反应均为假设，没有人因为便宜而进场</p>
</figure>`;

/* ---------- 图 2：10 月 19 日这一天（史实，静态时间线） ---------- */
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">10 月 19 日这一天</span><span class="kind">史实</span></figcaption>
  <p class="pf-desc">美国东部时间。节点间距不按时间比例，节点之间也没有连成价格曲线</p>
  <div class="pf-stage f2">
    <ol class="tl">
      ${D.day.map(x => `<li${x.big ? ' class="end"' : ''}><span class="tl-t">${x.t}</span><div class="tl-b"><p class="tl-h">${x.h}</p><p class="tl-p">${x.p}</p>${x.v ? `<p class="tl-v"><span>道指</span><b>${x.v}</b>${x.big ? `<em>${x.big}</em>` : ''}</p>` : ''}</div></li>`).join('\n      ')}
    </ol>
  </div>
  <details class="tbl"><summary>表格：这一天的几个时刻</summary><div class="tblw"><table class="bs"><thead><tr><th>时刻</th><th>发生了什么</th><th>道指</th></tr></thead><tbody>
    ${D.day.map(x => `<tr><td>${x.t}</td><td>${x.h}。${x.p}</td><td class="n">${x.v ? x.v + (x.big ? '（' + x.big + '）' : '') : ''}</td></tr>`).join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">依据《布雷迪报告》第四章</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S08-05 课文 v1 候选.md'),
  n: 5,
  q: '对冲策略、市场结构与流动性怎样在一天之内相互作用？',
  goal: '能说明组合保险为什么要在下跌时卖出，以及这种卖出如何可能形成反馈，并列出其他被提出的成因及其争议',
  desc: 'MarketPilot S08-05：1987 年 10 月 19 日，道指一天下跌 22.6%。组合保险跌了就卖，许多家一起卖时形成循环；指数套利把期货的卖压搬到股票上，开不出盘和积压的下单系统让两个市场一度脱节；还有估值、心态与全球同跌等解释，以及事后的熔断。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创。图 1 的机构、持仓、规则与价格反应全部是本课的教学假设；开场与图 2 的日期、时刻和数字取自《布雷迪报告》（Report of the Presidential Task Force on Market Mechanisms，1988 年 1 月），没有画出任何价格或指数的走势</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink3)"></span>灰色：坏消息带来的 $5<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：保险机构卖出后多跌的部分<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：当前这一轮的价格</div>
      <div><b>史实与模型</b>图 1 是教学模型：一篮子股票、保险机构的家数、持仓、卖出规则和价格对卖单的反应都是假设，模型里没有人因为便宜而进场，不能拿来推算 1987 年的跌幅有多少出自组合保险。开场和图 2 的日期、时刻与数字取自《布雷迪报告》，图 2 只标报告给出的几个数，节点之间没有连成曲线</div>`,
  figs: { 1: fig1, 2: fig2 }
};
