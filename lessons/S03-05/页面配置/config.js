// S03-05 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S03-05/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成表格视图与静态图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S03-05', 'data.js'), 'utf8'), box);
const D = box.window.S0305Data, pct = D.pct;

/* ---------- 开场：铸币厂金库里的金条（权利记录见 docs/照片来源与权利记录.md）；照片上叠的是本课开头的思想实验 ---------- */
const PHOTO = 'https://upload.wikimedia.org/wikipedia/commons/thumb/c/c0/Photograph_of_a_vault_with_gold_bars_-_NARA_-_296609.jpg/1280px-Photograph_of_a_vault_with_gold_bars_-_NARA_-_296609.jpg';
const PAGE = 'https://commons.wikimedia.org/wiki/File:Photograph_of_a_vault_with_gold_bars_-_NARA_-_296609.jpg';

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
  hero: `    <figure class="ph has-photo" aria-labelledby="ph-sub">
      <span class="hkind">历史照片</span>
      <img class="ph-img" src="${PHOTO}" width="1280" height="997" alt="金库里沿墙码到顶的金条，屋顶吊着一盏灯">
      <span class="ph-shade" aria-hidden="true"></span>
      <p class="ph-date">思想实验 · 保险库里的一盎司金</p>
      <p class="ph-big">花 $4,000 买下，放十年<br>每一年它寄给你的钱：<em>$0</em></p>
      <p class="ph-sub" id="ph-sub">不付利息，不分红，保管费还要你来付。十年后赚没赚钱，只取决于那时有人愿意出多少钱把它买走</p>
      <figcaption class="ph-cap"><a href="${PAGE}" rel="noopener">旧金山铸币厂金库里的金条，约 1935 年 · 美国铸币局 · 美国国家档案馆</a></figcaption>
    </figure>`,
  credits: `  <p class="credits"><b>图片来源</b> 开场：旧金山铸币厂金库里的金条，约 1935 年 · 美国铸币局摄 · 美国国家档案馆，NAID 296609 · 公有领域 · <a href="${PAGE}">Wikimedia Commons</a>。照片只作缩放、裁切和去色。<b>说明</b> 各图均为原创排版。黄金消费构成：美国地质调查局《矿产品摘要》（数据来自世界黄金协会），只在正文中引用 · 课内的金额、油价与回报都是假设的教学数字，不是任何一天的报价</p>`,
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
