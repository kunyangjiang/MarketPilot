// S07-01 课程页配置：课文之外的部分（开场原创图、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S07-01/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场图、账卡与表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S07-01', 'data.js'), 'utf8'), box);
const D = box.window.S0701Data, n = D.n, s = D.s, m = D.m;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* 五本账：看什么、规则、这一笔 */
const CARDS = [
  { who: '价值型', way: '按估值', side: 'buy', qty: D.vTrade, see: `价格 ${m(46)} 与自己的估值 $${D.V}`, rule: `想持有 ${n(D.K)} ×（${D.V} − 价格）股，最多 ${n(D.CAP)} 股，不卖空`, trade: `${n(D.v0)} → ${n(D.v1)}` },
  { who: '趋势型', way: '按过去的价格', side: 'sell', qty: -D.tTrade, see: `${m(46)} 与一个月前的 $50`, rule: `高于一个月前持有 ${n(D.TREND)} 股多头，低于持有 ${n(D.TREND)} 股空头`, trade: `${s(D.t0)} → ${s(D.t1)}` },
  { who: '指数基金', way: '按指数和资金', side: 'buy', qty: D.idxBuy, see: '当天有人申购，相当于基金规模的 1%', rule: '按指数比例买；价格变动本身不交易', trade: `${n(D.idx0)} → ${n(D.idx0 + D.idxBuy)}` },
  { who: '老股东', way: '需要现金', side: 'sell', qty: D.HOLDER, see: '下周要付一笔款', rule: '不判断价格贵不贵，要用钱就卖', trade: '' },
  { who: '做市商', way: '看自己的存货', side: 'buy', qty: D.mm, see: '前四笔加起来，卖出的比买进的多，差额它接下来', rule: '存货每多 1,000 股，两边报价一起下调 2 美分', trade: `报价 ${m(D.bid0)} / ${m(D.ask0)} → ${m(D.bid1)} / ${m(D.ask1)}` }
];
const sideTxt = c => (c.side === 'buy' ? '买' : '卖') + ' ' + n(c.qty) + ' 股';
const recon = `买进 ${n(D.vTrade)} + ${n(D.idxBuy)} + ${n(D.mm)} = ${n(D.buys)} 股，卖出 ${n(-D.tTrade)} + ${n(D.HOLDER)} = ${n(D.sells)} 股，两边相等`;

function card(c, i) {
  return `<div class="cd ${c.side}" data-s="${i + 1}"><p class="cd-h"><b>${c.who}</b><small>${c.way}</small><span class="cd-t ${c.side}">${sideTxt(c)}</span></p><dl class="cd-body"><div><dt>看的是什么</dt><dd>${c.see}</dd></div><div><dt>规则怎么说</dt><dd>${c.rule}</dd></div>${c.trade ? `<div><dt>${i === 4 ? '报价变化' : '持有变化'}</dt><dd class="mono">${c.trade}</dd></div>` : ''}</dl></div>`;
}

/* 开场：同一个 $46，买卖两栏等长（形式 D）。高度按股数 */
const buyParts = [['价值型', D.vTrade], ['指数基金', D.idxBuy], ['做市商', D.mm]];
const sellParts = [['趋势型', -D.tTrade], ['老股东', D.HOLDER]];
const part = (a, cls) => a.map(([k, v]) => `<li class="${cls}" style="flex:${v} 1 0"><span>${k}</span><b>${n(v)}</b></li>`).join('');

const rowsFig2 = D.months.slice(1).map((mo, i) => {
  const pm = D.months[i];
  return `      <tr><td class="n">${i}</td><td class="n">${m(mo.p)}</td><td class="n">${n(mo.v)}${mo.dv ? '（' + D.chg(mo.dv) + '）' : ''}</td><td class="n">${s(mo.t)}${mo.dt ? '（' + D.chg(mo.dt) + '）' : ''}</td><td class="n">${n(D.idx0)}</td></tr>`;
}).join('\n');

module.exports = {
  md: path.join(__dirname, '..', 'S07-01 课文 v1 候选.md'),
  n: 1,
  q: '市场参与者在目标、期限和约束上有哪些差别？',
  goal: '能描述价值型、趋势型、做市型和被动型参与者各自的决策规则与约束',
  desc: 'MarketPilot S07-01：同一个 $46，价值型买、趋势型卖、指数基金买、老股东卖、做市商接下差额。四类参与者各自看什么、能等多久、被什么卡住，以及谁急着成交。',
  scripts: ['data.js'],
  hero: `    <figure class="h71 card" aria-labelledby="h71-cap">
      <p class="h71-k" id="h71-cap">北岭电池收盘前，同一个 <b>$46</b></p>
      <div class="h71-cols" role="img" aria-label="买进 ${n(D.buys)} 股：价值型 ${n(D.vTrade)}、指数基金 ${n(D.idxBuy)}、做市商 ${n(D.mm)}；卖出 ${n(D.sells)} 股：趋势型 ${n(-D.tTrade)}、老股东 ${n(D.HOLDER)}。两边相等">
        <div class="h71-col"><p class="h71-ch"><span>买进</span><b>${n(D.buys)} 股</b></p><ul class="h71-st">${part(buyParts, 'buy')}</ul></div>
        <div class="h71-eq" aria-hidden="true">=</div>
        <div class="h71-col"><p class="h71-ch"><span>卖出</span><b>${n(D.sells)} 股</b></p><ul class="h71-st">${part(sellParts, 'sell')}</ul></div>
      </div>
      <p class="h71-sum">每一笔成交都有一买一卖；差出来的 ${n(D.mm)} 股，由做市商接下</p>
      <p class="h71-src">假设的例子，只在本课成立</p>
    </figure>`,
  credits: `  <p class="credits">开场图与课内各图均为原创示意，数字全是为这一课设的假设；北岭电池是虚构的公司。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="background:var(--ink)"></span>实心：买<br><span class="sw" style="background:var(--card);border:1.5px solid var(--ink)"></span>空心：卖<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：价值型<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>两张图的价格、持仓、股数都是假设的教学数字，不是任何真实市场的数据。买与卖用文字和实心、空心区分，不靠红绿</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">同一个 $46，五本账</span><span class="kind model">假设</span></figcaption>
  <p class="pf-desc">假设，只在本课成立。逐本翻开，看每一本账的规则和这一笔</p>
  <div class="pf-stage f1c">
    ${CARDS.map(card).join('\n    ')}
    <p class="f1-rec" data-s="5"><b>对账</b>${recon}</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">假设的数字：北岭电池已发行 ${n(D.SHARES_OUT)} 股，指数基金持有每家成分公司 1.5%</p>
  <details class="tbl"><summary>表格：五本账</summary><div class="tblw">
    <table class="bs"><thead><tr><th>这一本账看什么</th><th>规则</th><th>这一笔</th></tr></thead><tbody>
${CARDS.map(c => `      <tr><td>${c.who}：${c.see}</td><td>${c.rule}</td><td>${sideTxt(c)}${c.trade ? '（' + c.trade + '）' : ''}</td></tr>`).join('\n')}
    </tbody></table>
    <p class="pf-note">${recon}</p>
  </div></details>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">同一条价格路径，三种持仓</span><span class="kind model">假设</span></figcaption>
  <p class="pf-desc">价格路径是给定的假设，不讨论是谁推动的；做市商的存货几天内就回到零附近，按月看不出，所以不画</p>
  <div class="pf-stage f2c">
    <svg class="f2w" id="fig2-w" viewBox="0 0 640 420" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-nw" viewBox="0 0 340 440" aria-hidden="true"></svg>
    <p class="f2-key" aria-hidden="true"><span><i class="k-v"></i>价值型</span><span><i class="k-t"></i>趋势型</span><span><i class="k-i"></i>指数基金</span></p>
    <p class="f2-axn">横轴是月份：第 1 个月就是开场的 ${m(46)}，第 0 个月的价格是 $50</p>
    <p class="f2-hl" id="fig2-hl" hidden></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">假设：价值型估值 $${D.V}，每低 $1 多持有 ${n(D.K)} 股，上限 ${n(D.CAP)} 股，不卖空；趋势型回看一个月，持有 ±${n(D.TREND)} 股；指数基金 ${n(D.idx0)} 股不变</p>
  <details class="tbl"><summary>表格：七个月的价格与持仓</summary><div class="tblw">
    <table class="bs"><thead><tr><th>月份</th><th>价格</th><th>价值型持股</th><th>趋势型持仓</th><th>指数基金持股</th></tr></thead><tbody>
${rowsFig2}
    </tbody></table>
  </div></details>
</figure>`
  }
};
