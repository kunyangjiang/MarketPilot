// S06-03 课程页配置：课文之外的部分（开场照片、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S06-03/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件生成表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S06-03', 'data.js'), 'utf8'), box);
const D = box.window.S0603Data, c$ = D.cents, usd2 = D.usd2;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const stepParts = '<div class="pf-now" aria-live="polite"></div>\n  ' + ctrl + '\n  <ol class="pf-steps"></ol>';

/* 开场：美国国会图书馆 FSA/OWI 馆藏的黑白照片，直接链接馆藏图像（LCCN 2017755115） */
const LOC_ITEM = 'https://www.loc.gov/pictures/item/2017755115/';
const IMG = 'https://tile.loc.gov/storage-services/service/pnp/fsa/8a41000/8a41400/8a41407r.jpg';

/* 图 3 的表：一定来 / 嫌贵会走 */
const AL = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6];
const row3 = a => {
  const s = D.sure(a), l = D.leave(a);
  const f = v => a === 0 ? '$' + Math.round(v) : usd2(v);
  const sure = '$' + Math.round(s.ask) + ' / $' + Math.round(s.bid) + ' / $' + Math.round(s.spread);
  const lv = l.open ? f(l.ask) + ' / ' + f(l.bid) + ' / ' + f(l.spread) : '停止报价';
  return `<tr><td class="n">${Math.round(a * 100)}%</td><td class="n">${sure}</td><td class="n">${lv}</td><td class="n">${l.open ? D.share(l.stay) : '0'}</td></tr>`;
};
const it = (a, n) => D.iter(a, n).map(v => usd2(v)).join(' → ');

module.exports = {
  md: path.join(__dirname, '..', 'S06-03 课文 v1 候选.md'),
  n: 3,
  scripts: ['data.js'],
  q: '交易双方信息不对等时，价格和流动性会怎样？',
  goal: '能用逆向选择解释买卖价差的一部分来源，并说明信息不对称严重时市场为何可能消失',
  desc: 'MarketPilot S06-03：做市商分不清来成交的是知情者还是流动性交易者，只能对所有人多收一点。阿克洛夫的二手车市场，逆向选择，一百个来客的计数模型，价差里哪些会回去、哪些不会，以及知情者多到一定程度时市场为何会消失。',
  hero: `    <figure class="shot lot" style="margin:0" aria-labelledby="lot-cap">
      <span class="hkind">历史照片</span>
      <img src="${IMG}" width="640" height="452"
           alt="一处二手车行，两名男子站在一辆打开引擎盖的旧车旁察看，招牌上写着 We buy and sell used cars">
      <p class="lot-chip"><small>二手车行</small>车主知道的，买主只能看外表</p>
      <a class="credit" href="${LOC_ITEM}">Library of Congress</a>
      <figcaption class="sr" id="lot-cap">二手车行，美国密西西比州克拉克斯代尔，约 1939 年 10 月，Marion Post Wolcott 摄，美国国会图书馆馆藏。照片只作开场氛围，与课文中的例子无关。</figcaption>
    </figure>`,
  credits: `  <p class="credits"><b>照片来源</b> 二手车行，美国密西西比州克拉克斯代尔，约 1939 年 10 月 · Marion Post Wolcott 摄 · 美国国会图书馆，农业安全管理局与战时新闻局黑白照片集，条目 2017755115 · 馆藏记录：No known restrictions · <a href="${LOC_ITEM}">原始馆藏条目</a>。照片只作开场氛围，不是课文所讲的例子；课内各图为原创教学模型，北岭电池是虚构的。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：知情者、成交<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：价差、退出的人<br><span class="sw" style="border-top:3px dashed var(--ink2)"></span>斜纹：不再卖的车、离开的人<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>图 1 的数字按阿克洛夫（1970）的例子换算成美元，逐轮推演是本课的演示。图 2、图 3 是教学模型：股票值 $60 或 $40、知情者比例、流动性交易者的价格上限都是假设，结构借自格洛斯滕与米尔格罗姆（1985），并不是论文里的原式。照片是真实的历史照片，与课文里的例子无关</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">二手车市场一轮一轮缩小</span><span class="kind model">教学模型 · 阿克洛夫的例子</span></figcaption>
  <p class="pf-desc">车主心里的价值在 $0 到 $2,000 之间均匀分布，买方愿付车主心里价值的 1.5 倍；点「下一步」，看买方一轮一轮重新出价</p>
  <div class="pf-stage f1">
    <p class="f1-lab">车主心里值多少</p>
    <div class="strip" id="fig1-strip"><div class="strip-cars"></div><div class="strip-out" id="fig1-outbar"></div><div class="strip-marks" id="fig1-marks"></div></div>
    <p class="strip-ax" aria-hidden="true"><span>$0</span><span>$1,000</span><span>$2,000</span></p>
    <dl class="outs f1-out">
      <div><dt>买方出价</dt><dd id="fig1-bid"></dd></div>
      <div><dt>还肯卖的车</dt><dd id="fig1-share"></dd></div>
      <div><dt>这些车的平均价值</dt><dd id="fig1-avg"></dd></div>
      <div><dt>买方愿付</dt><dd id="fig1-pay"></dd></div>
    </dl>
    <p class="f1-end" id="fig1-end" hidden>每一轮，买方愿付的都只有上一轮出价的四分之三，一直缩向零</p>
  </div>
  ${stepParts}
  <details class="tbl"><summary>表格：四轮出价</summary><div class="tblw"><table class="bs"><thead><tr><th>轮次</th><th>买方出价</th><th>还肯卖的车</th><th>占全部车的比例</th><th>这些车的平均价值</th><th>买方按平均价值愿付</th></tr></thead><tbody>${D.rounds.map(r => `
    <tr><td class="n">${r.k}</td><td class="n">${c$(r.bid)}</td><td class="n">车主心里值 $0–${c$(r.bid)}</td><td class="n">${D.share(r.share)}</td><td class="n">${c$(r.avg)}</td><td class="n">${c$(r.pay)}</td></tr>`).join('')}
  </tbody></table></div></details>
  <p class="pf-note">每一轮：出价 = 0.75 × 上一轮出价，第 1 轮 = 1.5 × $1,000。第 10 轮的出价约 $112.63</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一百个来客里，谁在买</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">股票明天值 $60 或 $40，各一半，今天按公开信息值 $50。每天来 100 人，知情者占 <span id="fig2-pc">20%</span></p>
  <div class="ctl"><label class="tg" id="fig2-tgw" hidden><input type="checkbox" id="fig2-ten"> 看知情者占 10% 的情形</label></div>
  <p class="f2-key" aria-hidden="true"><span class="ks inf">●</span>知情者<span class="ks liq">□</span>流动性交易者<span class="ks">▲</span>买<span class="ks">▼</span>卖</p>
  <div class="pf-stage f2">
    <div class="f2-days">
      <div class="f2-d" data-d="good"><h4>好消息的日子<small>股票值 $60</small></h4><div class="gridp" id="fig2-g-good"></div><p class="f2-c" id="fig2-c-good"></p></div>
      <div class="f2-d" data-d="bad"><h4>坏消息的日子<small>股票值 $40</small></h4><div class="gridp" id="fig2-g-bad"></div><p class="f2-c" id="fig2-c-bad"></p></div>
    </div>
    <div class="f2-calc" id="fig2-calc" aria-live="polite"></div>
  </div>
  ${stepParts}
  <details class="tbl"><summary>表格：两种日子里的买卖</summary><div class="tblw"><table class="bs"><thead><tr><th></th><th>好消息的日子（股票值 $60）</th><th>坏消息的日子（股票值 $40）</th></tr></thead><tbody>
    <tr><td>知情交易者 20 人</td><td>20 人买</td><td>20 人卖</td></tr>
    <tr><td>流动性交易者 80 人</td><td>40 人买，40 人卖</td><td>40 人买，40 人卖</td></tr>
    <tr><td>合计</td><td>60 人买，40 人卖</td><td>40 人买，60 人卖</td></tr>
    <tr><td>算出的报价</td><td colspan="2">卖价 = (60 × $60 + 40 × $40) ÷ 100 = $52；买价 = (40 × $60 + 60 × $40) ÷ 100 = $48；价差 $4</td></tr>
  </tbody></table></div></details>
  <p class="pf-note">教学模型：流动性交易者一半买、一半卖，与消息无关；做市商没有成本，同行竞争使他平均不赚不亏</p>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">知情者的比例与价差</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">调知情者的占比，看做市商的报价和还留下的流动性交易者</p>
  <div class="ctl">
    <span class="seg" role="group" aria-label="流动性交易者怎么反应" id="fig3-seg"><button type="button" data-m="sure" aria-pressed="false">一定来</button><button type="button" data-m="leave" aria-pressed="true">嫌贵会走</button></span>
  </div>
  <div class="ctl"><label class="rng" for="fig3-a">知情者占比 <span class="val" id="fig3-av">20%</span><input type="range" id="fig3-a" min="0" max="60" step="5" value="20" aria-describedby="fig3-v"></label></div>
  <div class="pf-stage f3">
    <svg id="fig3-ax" viewBox="0 0 400 132" aria-hidden="true"></svg>
    <dl class="outs f3-out">
      <div><dt>卖价</dt><dd id="fig3-ask"></dd></div>
      <div><dt>买价</dt><dd id="fig3-bid"></dd></div>
      <div><dt>价差</dt><dd id="fig3-sp"></dd></div>
      <div><dt>还留下的流动性交易者</dt><dd id="fig3-st"></dd></div>
    </dl>
    <p class="f3-key" aria-hidden="true"><span class="ks inf">●</span>知情者<span class="ks liq">□</span>留下的流动性交易者<span class="ks gone">□</span>离开的流动性交易者</p>
    <div class="ppl" id="fig3-ppl" aria-hidden="true"></div>
  </div>
  <p class="verdict" id="fig3-v" aria-live="polite"></p>
  <div class="ctl f3-walk" id="fig3-walk"><button type="button" class="wb" id="fig3-next">一步一步看：下一轮加价</button><button type="button" class="wb ghost" id="fig3-reset">回到最后的结果</button><span class="wk" id="fig3-wk"></span></div>
  <details class="tbl"><summary>表格：不同知情者占比下的报价</summary><div class="tblw">
    <table class="bs"><caption>两种流动性交易者</caption><thead><tr><th>知情者占比</th><th>一定来：卖价 / 买价 / 价差</th><th>嫌贵会走：卖价 / 买价 / 价差</th><th>还留下的流动性交易者</th></tr></thead><tbody>${AL.map(row3).join('')}</tbody></table>
    <table class="bs"><caption>「嫌贵会走」下一轮一轮加价：半价差（离 $50 的距离）</caption><thead><tr><th>知情者占比</th><th>每一轮的半价差</th></tr></thead><tbody>
    <tr><td class="n">20%</td><td>${it(0.2, 4)} → … → $2.50（停下）</td></tr>
    <tr><td class="n">50%</td><td>${it(0.5, 5)} → … 一直逼近 $10.00（停不下来，停止报价）</td></tr>
    </tbody></table>
  </div></details>
  <p class="pf-note">教学模型：股票值 $60 或 $40，各一半；每人一股；做市商无成本、竞争使他平均不赚不亏。「嫌贵会走」时，每个流动性交易者的价格上限在 $0 到 $10 之间均匀分布。50% 只是这组假设算出来的门槛，真实市场没有这样的数</p>
</figure>`
  }
};
