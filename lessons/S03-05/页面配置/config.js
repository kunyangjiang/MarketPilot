// S03-05 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S03-05/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成表格视图与静态图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S03-05', 'data.js'), 'utf8'), box);
const D = box.window.S0305Data, pct = D.pct;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';


/* 图 2 */
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig2-t">一桶原油去了哪里</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">炼油创造的价值归谁，消费需求怎样作用到持有者</p>
  <div class="pf-stage f2">
    <div class="f2-grid">
      <div class="bx inv" data-b="inv"><p class="bx-h"><b>投资者</b><small>持有原油</small></p><p class="f2-oil"></p><p class="f2-bill"></p></div>
      <div class="bx ref" data-b="ref"><p class="bx-h"><b>炼油厂</b></p><p class="bx-t"></p></div>
      <div class="bx oth" data-b="oth"><p class="bx-h"><b>其他炼油厂</b></p><p class="bx-t"></p></div>
    </div>
    <ol class="f2-flows" aria-label="这一步的流向"></ol>
    <p class="f2-tag"><span>价格牌</span><b></b></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：四步里的数字</summary><div class="tblw"><table class="bs"><thead><tr><th>步</th><th>价格牌</th><th>投资者的付款单</th><th>炼油厂</th></tr></thead><tbody>
    <tr><td>1</td><td class="n">$${D.OIL0}</td><td>还没有</td><td>还没有买</td></tr>
    <tr><td>2</td><td class="n">$${D.OIL0}</td><td class="n">$${D.OIL0}</td><td>产品总价高于 $${D.OIL0}，差额归炼油厂</td></tr>
    <tr><td>3</td><td class="n">$${D.OIL1}</td><td class="n">$${D.OIL0}</td><td>几家炼油厂都想买油</td></tr>
    <tr><td>4</td><td class="n">$${D.OIL1}</td><td class="n">$${D.OIL1}</td><td>差额仍留在炼油厂；持有者回报 $${D.oilGain}</td></tr>
  </tbody></table></div></details>
  <p class="pf-note">油价 $60、$63 是为了好算取的假设数，不是哪一天的报价</p>
</figure>`;

/* 图 2 的表格视图 */
const cellT = v => v === null ? '没有这一项' : pct(v);
const rows3 = [];
for (const k in D.modes) D.modes[k].scen.forEach(s => rows3.push(`<tr><td>${D.modes[k].name}：${s.name}</td>${D.SEG.map(([f]) => `<td class="n">${f === 'cf' && k === 'oil' ? '不显示' : cellT(s.seg[f])}</td>`).join('')}<td class="n">${pct(D.total(s.seg), false)}</td></tr>`));

module.exports = {
  md: path.join(__dirname, '..', 'S03-05 课文 v1 候选.md'),
  n: 5,
  q: '一种资产为什么有价值？持有它的投资者又是通过什么方式获得回报的？',
  goal: '能区分资产具有经济价值的原因与投资者实际获得回报的方式，并说明消费需求会影响价格，但不会直接成为持有者的回报',
  desc: 'MarketPilot S03-05：黄金不付息、不分红，持有还要付保管费，价格从哪里来。看金子的去向、一桶原油、实物与期货的一年账，以及 1934 年金元重新定义。',
  scripts: ['data.js'],
  hero: `    <figure class="vt" aria-labelledby="vt-cap">
      <div class="vt-hd">
        <svg class="vt-bar" viewBox="0 0 120 70" aria-hidden="true"><path d="M22 14h76l14 40H8z" fill="var(--lime)" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/><path d="M22 14l-4 12h84l-4-12" fill="none" stroke="var(--ink)" stroke-width="2.5"/><text x="60" y="46" text-anchor="middle" font-family="JetBrains Mono, monospace" font-weight="700" font-size="14" fill="var(--ink)">1 oz</text></svg>
        <div><p class="vt-k">思想实验 · 保险库里的一盎司金</p><p class="vt-n">$4,000</p></div>
      </div>
      <p class="vt-l">十年里，每一年它给你寄来的钱</p>
      <ol class="vt-y" aria-label="十年里每一年收到的钱">${Array.from({ length: 10 }, (_, i) => `<li><span>第 ${i + 1} 年</span><b>$0</b></li>`).join('')}</ol>
      <p class="vt-fee">不付利息，不分红，没有人向你交租。保管费要你来付，多半还要买保险</p>
      <p class="vt-q">十年后赚没赚钱，只取决于一件事：那时有人愿意出多少钱把它买走</p>
      <figcaption id="vt-cap">$4,000 是为了好算取的整数，不是哪一天的真实报价</figcaption>
    </figure>`,
  credits: `  <p class="credits"><b>说明</b> 开场与各图均为原创排版。黄金消费构成：美国地质调查局《矿产品摘要》（数据来自世界黄金协会），只在正文中引用 · 课内的金额、油价与回报都是假设的教学数字，不是任何一天的报价</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步、收到的钱<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：付出的、亏掉的</div>
      <div><b>史实与模型</b>开场的金条、图 1 的油价、图 2 的租金与金价都是假设的整数，只为看清结构，不是哪一天的真实报价。正文里 1933 至 1934 年的数字、美国地质调查局的消费构成和外汇局的储备数字是真实记录，图里不出现</div>`,
  figs: {
    1: fig2,
    2: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig3-t">同一笔 $${D.COST.toLocaleString('en-US')}，走哪几条路</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">选一种持有方式，看一年的回报由哪几段组成</p>
  <div class="ctl"><span class="seg" role="group" aria-label="持有方式" id="fig3-mode">${Object.keys(D.modes).map((k, i) => `<button type="button" data-m="${k}" aria-pressed="${i === 0}">${D.modes[k].name}</button>`).join('')}</span><span class="seg" role="group" aria-label="情景" id="fig3-scen"></span></div>
  <p class="f3-note" id="fig3-note"></p>
  <div class="pf-stage f3b">
    <svg class="f3w" id="fig3-w" viewBox="0 0 640 96" aria-hidden="true"></svg>
    <svg class="f3n" id="fig3-n" viewBox="0 0 340 96" aria-hidden="true"></svg>
    <dl class="f3-segs" id="fig3-segs"></dl>
    <p class="f3-tot"><span>一年的回报</span><b id="fig3-tot"></b></p>
  </div>
  <p class="sr" id="fig3-out" aria-live="polite"></p>
  <p class="pf-note">所有数字都是假设，只为看清结构。期货一行假设每张合约到期价格等于现货、价格结构全年不变，原因在下一课讲；国库券利息来自国库券，不画在原油的回报里</p>
  <details class="tbl"><summary>表格：五种情景</summary><div class="tblw"><table class="bs"><thead><tr><th>持有方式 / 情景</th>${D.SEG.map(s => '<th>' + s[1] + '</th>').join('')}<th>合计</th></tr></thead><tbody>${rows3.join('')}</tbody></table></div></details>
</figure>`
  }
};
