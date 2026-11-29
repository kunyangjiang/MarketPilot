// S05-04 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S05-04/data.js；这里用 vm 读同一个文件，生成开场和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S05-04', 'data.js'), 'utf8'), box);
const D = box.window.S0504Data, usd = D.usd, n1 = D.n1, n2 = D.n2;
const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const cost = D.cost.toFixed(2), loan = D.loan.toFixed(2);

/* 开场：原创教学图（形式 D）。两个看法，同一个价 */
const hero = `    <figure class="h54" aria-labelledby="h54-cap">
      <p class="h54-k" aria-hidden="true">行权价 $50 的看涨期权 · 三个月后到期<span>股价 $60 或 $40</span></p>
      <div class="h54-two" aria-hidden="true">
        <div class="h54-v"><p class="h54-who">认为九成会涨到 $60</p><p class="h54-pr">$${cost}</p></div>
        <div class="h54-v"><p class="h54-who">认为只有一成会涨到 $60</p><p class="h54-pr">$${cost}</p></div>
      </div>
      <p class="h54-eq" aria-hidden="true"><b>半股</b>股票<span>＋</span>借款<b>$${loan}</b><em>两种结果下都和期权分毫不差</em></p>
      <p class="h54-note" aria-hidden="true">教学模型 · 股价、利率都是假设</p>
      <figcaption class="sr" id="h54-cap">假设股价三个月后涨到 $60 或跌到 $40，利率 1%。不论认为上涨的概率是九成还是一成，行权价 $50 的看涨期权今天都值约 $${cost}：用半股股票加 $${loan} 的借款，就能在两种结果下复制它。教学模型</figcaption>
    </figure>`;

/* 图 1 的表格视图 */
const T1 = `<table class="bs"><thead><tr><th>三个月后</th><th>半股股票</th><th>归还借款</th><th>组合合计</th><th>看涨期权</th></tr></thead><tbody>
      <tr><td>股价 $${D.PU}</td><td class="n">${usd(D.stk[0])}</td><td class="n">−$${D.debt}</td><td class="n">${usd(D.stk[0] - D.debt)}</td><td class="n">${usd(D.pay[0])}</td></tr>
      <tr><td>股价 $${D.PD}</td><td class="n">${usd(D.stk[1])}</td><td class="n">−$${D.debt}</td><td class="n">${usd(D.stk[1] - D.debt)}</td><td class="n">${usd(D.pay[1])}</td></tr>
    </tbody></table>
    <table class="bs"><caption>今天的成本</caption><thead><tr><th>买半股</th><th>借来的钱</th><th>自己出</th></tr></thead><tbody><tr><td class="n">$${D.half * D.S0}</td><td class="n">$${loan}（$${D.debt} ÷ 1.01）</td><td class="n">$${cost}</td></tr></tbody></table>`;

/* 图 2 的表格视图 */
const T2 = `<table class="bs"><thead><tr><th>节点</th><th>股价</th><th>看涨 delta</th><th>看跌 delta</th></tr></thead><tbody>
      <tr><td>起点</td><td class="n">$${D.S0}</td><td class="n">约 ${n2(D.DC[0])}</td><td class="n">约 ${n2(D.DP[0])}</td></tr>
      <tr><td>三个月后涨到 $${D.PU}</td><td class="n">$${D.PU}</td><td class="n">${n2(D.DC[1])}（$${D.CALL_LEAF[0]} ÷ $${D.PU * D.U - D.PU * D.DN}）</td><td class="n">约 ${n2(D.DP[1])}</td></tr>
      <tr><td>三个月后跌到 $${D.PD}</td><td class="n">$${D.PD}</td><td class="n">${n2(D.DC[2])}</td><td class="n">${n2(D.DP[2])}</td></tr>
    </tbody></table>
    <table class="bs"><caption>六个月后到期时的期权价值（行权价 $50）</caption><thead><tr><th>股价</th><th>$${D.LEAF[0]}</th><th>$${D.LEAF[1]}</th><th>$${D.LEAF[2]}</th></tr></thead><tbody>
      <tr><td>看涨</td>${D.CALL_LEAF.map(v => `<td class="n">${usd(v)}</td>`).join('')}</tr>
      <tr><td>看跌</td>${D.PUT_LEAF.map(v => `<td class="n">${usd(v)}</td>`).join('')}</tr>
    </tbody></table>`;

/* 图 3 的表格视图：看跌、看涨各自在上涨、下跌后的三种做法 */
const hold = h => h === 0 ? '0 股' : (h > 0 ? '持有 ' : '卖空 ') + n1(h) + ' 股';
const trade = (a, b) => { const x = b - a; return (x > 0 ? '买入 ' : '卖出 ') + n1(x) + ' 股'; };
const NAMES = { put: ['持有看跌期权，并做 delta 对冲', '卖出看跌期权，并做 delta 对冲', '没有期权，用股票加现金合成保护性看跌期权'], call: ['持有看涨期权，并做 delta 对冲', '卖出看涨期权，并做 delta 对冲', '没有期权，用股票加借款合成看涨期权'] };
const PURP = ['抵消', '抵消', '制造'];
function rows3() {
  const out = [];
  for (const type of ['put', 'call']) {
    const h = D.rows(type);
    for (const [mv, idx] of [['股价涨到 $60', 1], ['股价跌到 $40', 2]]) {
      for (let r = 0; r < 3; r++) {
        out.push(`      <tr><td>${type === 'put' ? '看跌' : '看涨'} · ${mv}</td><td>${NAMES[type][r]}</td><td>${PURP[r]}</td><td class="n">${hold(h[r][0])}</td><td class="n">${hold(h[r][idx])}</td><td>${trade(h[r][0], h[r][idx])}</td></tr>`);
      }
    }
  }
  return out.join('\n');
}

module.exports = {
  md: path.join(__dirname, '..', 'S05-04 课文 v1 候选.md'),
  n: 4,
  q: '能被复制的东西为什么必须和复制品同价？股价变动之后，复制组合需要怎样调整？',
  goal: '能用一期二叉树以股票加借款复制一份期权，说明多期里对冲比例为何随股价变化，并区分对冲已有的期权头寸与动态复制，解释两者买卖方向为什么可能相反',
  desc: 'MarketPilot S05-04：不预测涨跌，用股票和借款复制一份期权，价格必须等于复制成本；多走一步，delta 随股价变化，复制必须调整；期权多头与空头的对冲方向相反，合成保护性看跌期权为什么在下跌时卖出。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>说明</b> 开场与课内各图均为原创示意，数字是教学假设，不含任何真实价格或指数序列；北岭电池是虚构的。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：股价、持有的股票<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：借款、卖空、卖出<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：只有一步之内才对得上</div>
      <div><b>史实与模型</b>本课全部是教学模型：$50、涨跌 20%、每三个月利率 1%、行权价 $50 都是假设的，北岭电池是虚构的。图里不出现两期的期权价格，只显示到期价值和 delta。组合保险与 1987 年的事实见课文，不在图里</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">一期复制，一步一步搭</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">股价三个月后只有两种结果；看每一格能不能对上</p>
  <div class="pf-stage f1">
    <div class="g1" id="fig1-g" role="group" aria-label="复制表">
      <div class="c h" data-s="1"></div><div class="c h" data-s="1">今天</div><div class="c h" data-s="1">股价 $${D.PU}</div><div class="c h" data-s="1">股价 $${D.PD}</div>
      <div class="c lb" data-s="1">股价</div><div class="c" data-s="1">$${D.S0}</div><div class="c" data-s="1">$${D.PU}</div><div class="c" data-s="1">$${D.PD}</div>
      <div class="c lb al" data-s="2">看涨期权（到期值）</div><div class="c al" data-s="2">？</div><div class="c al" data-s="2">${usd(D.pay[0])}</div><div class="c al" data-s="2">${usd(D.pay[1])}</div>
      <div class="c lb" data-s="3">半股股票</div><div class="c" data-s="5">$${D.half * D.S0}</div><div class="c" data-s="3">${usd(D.stk[0])}</div><div class="c" data-s="3">${usd(D.stk[1])}</div>
      <div class="c lb vio" data-s="4">借款</div><div class="c vio" data-s="5">＋$${loan}</div><div class="c vio" data-s="4">−$${D.debt}</div><div class="c vio" data-s="4">−$${D.debt}</div>
      <div class="c lb sum al2" data-s="4">组合合计</div><div class="c sum al2" data-s="5">$${cost}</div><div class="c sum al2" data-s="4">${usd(D.stk[0] - D.debt)}</div><div class="c sum al2" data-s="4">${usd(D.stk[1] - D.debt)}</div>
    </div>
    <p class="f1-cost" data-s="5" id="fig1-cost">今天的成本：$${D.half * D.S0} − $${loan} = <b>$${cost}</b></p>
    <div class="f1-p" data-s="6" id="fig1-p">
      <label class="rng" for="fig1-r">上涨的概率 <span class="val" id="fig1-rv">50%</span><input type="range" id="fig1-r" min="10" max="90" step="5" value="50" aria-describedby="fig1-po"></label>
      <dl class="outs" id="fig1-po" aria-live="polite">
        <div><dt>按这个概率算出的平均到期值</dt><dd id="fig1-av"></dd></div>
        <div class="fix"><dt>复制成本</dt><dd>$${cost}</dd></div>
      </dl>
    </div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：两种结果与今天的成本</summary><div class="tblw">
    ${T1}
  </div></details>
  <p class="pf-note">教学模型：股价、涨跌幅度与利率都是假设</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">两期树：每个节点该持有多少股</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">每三个月涨 20% 或跌 20%；六个月后到期，行权价 $50；图里只显示到期价值和 delta</p>
  <p class="f-key" aria-hidden="true"><span class="k-d">持有多少股（delta）</span><span class="k-pay">到期时的期权价值</span></p>
  <div class="pf-stage f2">
    <p class="f2-ttl" id="fig2-ttl" aria-hidden="true"></p>
    <svg class="sw-w" id="fig2-w" viewBox="0 0 640 330" aria-hidden="true"></svg>
    <svg class="sw-n" id="fig2-n" viewBox="0 0 340 440" aria-hidden="true"></svg>
    <p class="sr" id="fig2-sr"></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：每个节点的股价与 delta</summary><div class="tblw">
    ${T2}
  </div></details>
  <p class="pf-note">教学模型：股价、涨跌幅度与利率都是假设；delta 保留两位小数</p>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">同一次涨跌，三种人怎样交易</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选期权和价格，再点「下一步」，三行依次亮起；1 张合约 = 100 股</p>
  <div class="ctl">
    <span class="seg" role="group" aria-label="看哪一种期权" id="fig3-t1"><button type="button" data-v="put" aria-pressed="true">看跌期权</button><button type="button" data-v="call" aria-pressed="false">看涨期权</button></span>
    <span class="seg" role="group" aria-label="股价怎么走" id="fig3-t2"><button type="button" data-v="down" aria-pressed="true">股价跌到 $${D.PD}</button><button type="button" data-v="up" aria-pressed="false">股价涨到 $${D.PU}</button></span>
  </div>
  <div class="pf-stage f3">
    <ol class="cards" id="fig3-c"></ol>
    <p class="sr" id="fig3-sr"></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：看跌、看涨，上涨、下跌</summary><div class="tblw">
    <table class="bs"><thead><tr><th>情形</th><th>做法</th><th>目的</th><th>起点</th><th>之后</th><th>交易</th></tr></thead><tbody>
${rows3()}
    </tbody></table>
  </div></details>
  <p class="pf-note">教学模型：股价、涨跌幅度与利率都是假设；股数保留一位小数</p>
</figure>`
  }
};
