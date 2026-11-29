// S03-02 课程页配置：课文之外的部分（开场排版、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S03-02/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场与表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S03-02', 'data.js'), 'utf8'), box);
const D = box.window.S0302Data, usd = D.usd;
const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const [pA, pB, pC, pD] = D.CDR.map(c => c.price);

/* 开场（形式 B）：一张国债的三个价格，合同上的钱不变 */
const hero = `    <figure class="nt" aria-labelledby="nt-t">
      <p class="nt-k" id="nt-t">一张 2 年期美国国债 · 编号 91282CDR9</p>
      <ol class="nt-p">
        <li><span class="d">2021 年 12 月 27 日 · 拍卖</span><b>${usd(pA)}</b></li>
        <li class="drop"><span class="d">2022 年 12 月 30 日 · 估算</span><b>约 ${usd(pB)}</b></li>
        <li><span class="d">2023 年 12 月 31 日 · 到期</span><b>${usd(pD, 0)}</b></li>
      </ol>
      <p class="nt-c">合同上的钱一分没变：每半年 $0.375，到期还 $100</p>
      <p class="nt-s">每 $100 面值的价格。拍卖价和到期偿付是官方数字；2022 年底的价格按当天财政部公布的收益率估算，不是成交价</p>
    </figure>`;

/* 图 1 表格视图 */
const f1rows = D.RATES.map(r => {
  const o = D.at(r), kind = r === 4 ? '等于面值' : r > 4 ? '低于面值（折价）' : '高于面值（溢价）';
  return `<tr><td class="n">${r}%</td><td class="n">${usd(o.a)}</td><td class="n">${usd(o.b)}</td><td class="n">${usd(o.price)}</td><td>${kind}</td></tr>`;
}).join('');
const f1rows2 = [5, 3].map(r => {
  const o = D.at(r);
  return `<tr><td class="n">${r}%</td><td>${r === 5 ? '少' : '多'} $1</td><td class="n">${usd(o.d1)} + ${usd(o.d2)} = ${usd(o.dsum)}</td><td class="n">${usd(100)} ${r === 5 ? '−' : '+'} ${usd(o.dsum)} = ${usd(o.price)}</td></tr>`;
}).join('');

/* 图 2 表格视图 */
const o5 = D.at(5), o3 = D.at(3);
const f2a = `<tr><td>今天</td><td class="n">${usd(o5.price)}</td><td class="n">${usd(o3.price)}</td></tr><tr><td>1 年后（刚收完第一笔票息）</td><td class="n">${usd(o5.p1)}</td><td class="n">${usd(o3.p1)}</td></tr><tr><td>到期</td><td class="n">${usd(100)}</td><td class="n">${usd(100)}</td></tr>`;
const f2b = D.CDR.map(c => `<tr><td>${c.k}</td><td class="n">${c.real ? '' : '约 '}${usd(c.price)}</td><td>${c.lab}${c.y ? '：按' + c.y : c.lab === '拍卖' ? '结果' : '偿付'}</td></tr>`).join('');

const tab = id => `<span class="seg" role="tablist" aria-label="看哪一种比法" id="${id}"><button type="button" role="tab" data-t="a" aria-selected="true">折回今天</button><button type="button" role="tab" data-t="b" aria-selected="false">和新债比</button></span>`;
const run = t => `<div class="f1-run${t === 'a' ? '' : ' idle'}" data-t="${t}"><div class="pf-now" aria-live="polite"></div>${ctrl}<ol class="pf-steps"></ol></div>`;

module.exports = {
  md: path.join(__dirname, '..', 'S03-02 课文 v1 候选.md'),
  n: 2,
  q: '现金流固定的合约，价格为什么会变？',
  goal: '能用一个数字例子说明债券价格与收益率为何反向变动',
  desc: 'MarketPilot S03-02：债券约定的是现金流，不是价格。同一串票息和本金，按不同的收益率折回今天，价格就不同；价格与收益率反向变动，持有到期的现金流不变，收益率不变时价格走向面值。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>数据</b> 开场与图 2 的真实国债 91282CDR9：美国财政部 2021 年 12 月 27 日 2 年期国债拍卖结果；2022 年 12 月 30 日与 2023 年 6 月 30 日的价格按财政部每日平价收益率估算 · 开场与课内各图均为原创排版，教学国债是假设的例子。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：合同上的钱、价格<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：少拿或多拿的票息、折价或溢价的部分<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：面值 $100、尚未折回的现值</div>
      <div><b>史实与模型</b>开场和图 2 的最后一步是真实国债 91282CDR9：拍卖价和到期偿付是官方数字，2022 年底、2023 年年中的价格是按当天财政部收益率估算的，不是成交价。2 年期、票面利率 4% 的国债是假设的教学例子，图 1 和图 2 前三步都用它</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">同一串现金流，换一个折现率</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">2 年期国债，票面利率 4% 不变：1 年后 $4，2 年后 $104</p>
  <div class="ctl">${tab('fig1-tab')}<span class="seg" role="group" aria-label="市场上同类国债的收益率" id="fig1-rate">${D.RATES.map(r => `<button type="button" data-r="${r}" aria-pressed="${r === 4}">${r}%</button>`).join('')}</span></div>
  <div class="pf-stage f1">
    <p class="f1-fix">票面利率 4%，不变</p>
    <ol class="f1-rows" id="fig1-rows" aria-label="按时间排列"></ol>
    <p class="f1-ck" id="fig1-ck" hidden></p>
  </div>
  ${run('a')}
  ${run('b')}
  <p class="pf-note">教学国债：收益率就是折现率，借款人一定按时付款</p>
  <details class="tbl"><summary>表格：三个收益率下的价格</summary><div class="tblw">
    <table class="bs"><caption>折回今天</caption><thead><tr><th>收益率</th><th>1 年后 $4 的现值</th><th>2 年后 $104 的现值</th><th>价格</th><th>相对面值</th></tr></thead><tbody>${f1rows}</tbody></table>
    <table class="bs"><caption>和新债比</caption><thead><tr><th>收益率</th><th>每年比新债</th><th>两笔折回今天</th><th>价格</th></tr></thead><tbody>${f1rows2}</tbody></table>
  </div></details>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">价格走向面值</span><span class="kind model" id="fig2-kind">简化例子</span></figcaption>
  <p class="pf-desc" id="fig2-desc">每 $100 面值的价格</p>
  <div class="pf-stage f2">
    <svg class="vw" id="fig2-w" viewBox="0 0 640 322" aria-hidden="true"></svg>
    <svg class="vn" id="fig2-n" viewBox="0 0 340 330" aria-hidden="true"></svg>
    <p class="f2-ax" id="fig2-axnote" hidden>纵轴范围已改变：95 到 101，别和前面的点直接比高低</p>
    <p class="f2-key" id="fig2-key" hidden><span class="k-s"></span>拍卖、到期<span class="k-h"></span>估算，不是成交价</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note f2-src" id="fig2-src" hidden>数据：美国财政部拍卖结果（2021-12-27）与每日平价收益率；估算方法见正文</p>
  <details class="tbl"><summary>表格：各时点的价格</summary><div class="tblw">
    <table class="bs"><caption>教学国债，收益率一直不变</caption><thead><tr><th>时点</th><th>收益率保持 5%</th><th>收益率保持 3%</th></tr></thead><tbody>${f2a}</tbody></table>
    <table class="bs"><caption>真实国债 91282CDR9（每 $100 面值）</caption><thead><tr><th>时点</th><th>价格</th><th>依据</th></tr></thead><tbody>${f2b}</tbody></table>
  </div></details>
</figure>`
  }
};
