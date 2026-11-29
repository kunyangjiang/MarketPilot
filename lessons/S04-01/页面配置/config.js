// S04-01 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S04-01/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成三张图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S04-01', 'data.js'), 'utf8'), box);
const D = box.window.S0401Data, $ = x => D.money(x), pct = D.pct, rate = D.rate;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* 图 1 的表格视图：与课文第 2 节的表相同 */
const f1rows = D.flows.map(f => `<tr><td>${f.t} 年后${f.kind === 'prin' ? '（本金）' : ''}</td><td class="n">$${f.amt}</td><td class="n">${$(f.pv)}</td><td class="n">${$(f.cum)}</td></tr>`).join('');

/* 图 2：一个账户一个面板 */
function acct(k, a, title, sub) {
  const rows = D.account(a), c = a.cur;
  return `<div class="f2-run" data-k="${k}"${k ? ' hidden' : ''}>
    <p class="f2-rh">${title}</p>
    <div class="pf-stage f2">
      <p class="f2-hd"><b>${sub}</b><span>年利率 ${rate(a.r)}${a.g ? `，取款每年增长 ${rate(a.g)}` : '，每年取同样多'}</span></p>
      <div class="f2-tb" role="table" aria-label="${title}：每一年的账户">
        <div class="f2-r f2-th" role="row"><span role="columnheader">年份</span><span role="columnheader">年初余额</span><span role="columnheader">加上 ${rate(a.r)} 利息</span><span role="columnheader">取出</span><span role="columnheader">年末余额</span></div>
        <div class="f2-r f2-0" role="row" data-s="0"><span role="cell" class="y">存入</span><span role="cell" class="v">${D.money(a.bal, c)}</span><span role="cell"></span><span role="cell"></span><span role="cell" class="v end">${D.money(a.bal, c)}</span></div>
${rows.map(r => `        <div class="f2-r" role="row" data-s="${r.y}"><span role="cell" class="y">第 ${r.y} 年</span><span role="cell" class="v" data-l="年初">${D.money(r.start, c)}</span><span role="cell" class="v" data-l="加上利息">${D.money(r.up, c)}</span><span role="cell" class="v out" data-l="取出">${D.money(r.w, c)}<small>年初余额的 ${pct(r.rate, 0)}</small></span><span role="cell" class="v end" data-l="年末">${D.money(r.end, c)}<i class="bar" style="width:${(r.end / rows[rows.length - 1].end * 100).toFixed(1)}%"></i></span></div>`).join('\n')}
      </div>
    </div>
    <div class="pf-now" aria-live="polite"></div>
    ${ctrl}
    <ol class="pf-steps"></ol>
  </div>`;
}
const t2 = (a, cap) => { const c = a.cur; return `<table class="bs"><caption>${cap}</caption><thead><tr><th>年份</th><th>年初余额</th><th>加上利息</th><th>取出</th><th>年末余额</th></tr></thead><tbody>${D.account(a).map(r => `<tr><td>第 ${r.y} 年</td><td class="n">${D.money(r.start, c)}</td><td class="n">${D.money(r.up, c)}</td><td class="n">${D.money(r.w, c)}</td><td class="n">${D.money(r.end, c)}</td></tr>`).join('')}</tbody></table>`; };

/* 图 3：两排按钮与 6 × 6 的表格视图 */
const segBtns = (xs, x0, k) => xs.map((x, i) => `<button type="button" data-k="${i}" aria-pressed="${x === x0}">${rate(x)}</button>`).join('');
const f3head = D.GS.map(g => `<th>g = ${rate(g)}</th>`).join('');
const f3rows = D.RS.map(r => `<tr><td>${rate(r)}</td>${D.GS.map(g => { const s = D.twoStage(r, g); return `<td class="n">${pct(s.share)}<br><small>${D.money(s.total, '$', 0)}</small></td>`; }).join('')}</tr>`).join('');
const b0 = D.twoStage(D.R0, D.G0);

module.exports = {
  md: path.join(__dirname, '..', 'S04-01 课文 v1 候选.md'),
  n: 1,
  q: '一串没有尽头的现金，凭什么只值一个有限的价钱？估值里有多少来自十年以后？',
  goal: '能把一串现金流逐笔折现加总，用永续、年金和增长永续的公式简化计算，并指出终值在估值里占多大一块',
  desc: 'MarketPilot S04-01：一串现金流的现值是每一笔现值之和。永续、年金、增长永续三条捷径，终值为什么常常占大头，以及英国 2015 年按面值赎回统一公债。',
  scripts: ['data.js'],
  hero: `    <figure class="csl" aria-labelledby="csl-t">
      <div class="csl-hd"><span id="csl-t">2½% 统一公债</span><span class="csl-no">CONSOLIDATED STOCK · 不定期限</span></div>
      <p class="csl-k">每 £100 面值，每年付息</p>
      <ol class="csl-strip" aria-label="每年 £2.50，一直付下去">
        <li>£2.50</li><li>£2.50</li><li>£2.50</li><li>£2.50</li><li>£2.50</li><li>£2.50</li><li>£2.50</li><li>£2.50</li><li>£2.50</li>
      </ol>
      <p class="csl-more">一直付下去，没有到期日</p>
      <dl class="csl-rows">
        <div><dt>英国政府按面值收回</dt><dd class="d">2015 年 7 月 5 日</dd></div>
        <div><dt>收回的价格</dt><dd>£100</dd></div>
      </dl>
      <p class="csl-src">英国财政部 2015 年 3 月 27 日公告；英国债务管理办公室公告</p>
    </figure>`,
  credits: `  <p class="credits"><b>资料</b> 开场：英国财政部、英国债务管理办公室 2014–2015 年公告，英国 2015 年《财政法》第 124 条 · 美国国债定价公式：美国联邦法规第 31 编第 356 部分附录 B · 开场与课内各图均为原创排版，图中的债券和现金流是假设的例子</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>墨黑：合同上的金额<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：折回今天的现值<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：已经折回今天的那一笔</div>
      <div><b>史实与模型</b>开场的统一公债和 2015 年的赎回是真实的。图 1 的 10 年期国债、图 2 的两个账户、图 3 的现金流都是假设的例子，折现率和增长率是为演示设的；图 3 是教学模型，按钮只取 36 种组合</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">一笔一笔折回今天</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">假设的 10 年期国债：面值 $100，票面利率 4%，每年付息，折现率 5%。每点一次「下一步」，最早的一笔折回今天，叠进左边的累加柱</p>
  <div class="pf-stage f1">
    <svg class="f1w" id="fig1-w" viewBox="0 0 640 300" aria-hidden="true"></svg>
    <svg class="f1n" id="fig1-n" viewBox="0 0 340 380" aria-hidden="true"></svg>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：每一笔的现值</summary><div class="tblw"><table class="bs"><thead><tr><th>到手时间</th><th>金额</th><th>按 5% 折回今天</th><th>累计</th></tr></thead><tbody>${f1rows}<tr class="tot"><td>合计</td><td class="n">$${D.contract}</td><td class="n">${$(D.price)}</td><td></td></tr></tbody></table></div></details>
  <p class="pf-note">累计按未四舍五入的现值相加，所以和表里两位小数逐个相加可能差 $0.01</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">永远取不完的账户</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">每年先加利息、再取出这一年的钱，看年末还剩多少</p>
  <div class="ctl"><span class="seg" role="group" aria-label="看哪一个账户" id="fig2-seg"><button type="button" data-k="0" aria-pressed="true">不增长</button><button type="button" data-k="1" aria-pressed="false">每年增长 3%</button></span></div>
  ${acct(0, D.A0, '不增长：每年取 £2.50', '账户 £50')}
  ${acct(1, D.A1, '每年增长 3%：第 1 年取 $100', '账户 $2,000')}
  <details class="tbl"><summary>表格：两个账户的前三年</summary><div class="tblw">
    ${t2(D.A0, '不增长（£50 × 5% = £2.50，取走后仍是 £50）')}
    ${t2(D.A1, '每年增长 3%（取走的是年初余额的 5%）')}
  </div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">终值占了多少</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">明年 $100，此后每年增长 g，折现率 r。前 10 年逐笔折现，第 10 年以后用增长永续算成终值，再折回今天</p>
  <div class="ctl f3-ctl">
    <div class="f3-g"><span class="f3-k" id="fig3-rk">折现率 r</span><span class="seg" role="group" aria-labelledby="fig3-rk" id="fig3-r">${segBtns(D.RS, D.R0)}</span></div>
    <div class="f3-g"><span class="f3-k" id="fig3-gk">增长率 g</span><span class="seg" role="group" aria-labelledby="fig3-gk" id="fig3-g">${segBtns(D.GS, D.G0)}</span></div>
  </div>
  <div class="pf-stage f3">
    <div class="f3-top"><span class="seg sm" role="group" aria-label="长条的长度" id="fig3-sc"><button type="button" data-k="0" aria-pressed="true">按比例</button><button type="button" data-k="1" aria-pressed="false">按金额</button></span><span class="f3-tot">合计 <b id="fig3-tot"></b></span></div>
    <div class="f3-bar" aria-hidden="true"><div class="f3-track" id="fig3-track"><i class="s1" id="fig3-s1"></i><i class="s2" id="fig3-s2"></i></div></div>
    <dl class="outs f3-outs">
      <div class="o1"><dt>前 10 年逐笔折现</dt><dd id="fig3-a"></dd></div>
      <div class="o2"><dt>终值折回今天</dt><dd id="fig3-b"></dd></div>
    </dl>
    <p class="f3-sub">各年现金流的现值与终值的现值（同一比例尺）</p>
    <svg class="f3w" id="fig3-w" viewBox="0 0 640 200" aria-hidden="true"></svg>
    <svg class="f3n" id="fig3-n" viewBox="0 0 340 190" aria-hidden="true"></svg>
  </div>
  <p class="verdict" id="fig3-st" aria-live="polite"></p>
  <p class="pf-note">默认 r = 8%、g = 3%：$100 ÷ (8% − 3%) = $2,000，其中前 10 年 ${$(b0.first)}，终值 ${$(b0.tv)} 折回今天是 ${$(b0.ptv)}。「按金额」时长条以 r = 6%、g = 5% 的 $10,000 为满格</p>
  <details class="tbl"><summary>表格：36 种组合的终值占比（括号下是总现值）</summary><div class="tblw"><table class="bs f3-tb"><thead><tr><th>r \\ g</th>${f3head}</tr></thead><tbody>${f3rows}</tbody></table></div></details>
</figure>`
  }
};
