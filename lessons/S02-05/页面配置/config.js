// S02-05 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S02-05/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 2 的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S02-05', 'data.js'), 'utf8'), box);
const D = box.window.S0205Data, usd = D.usd;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* 开场：1923 年 3 月 20 日《晚星报》第 1 版局部（LOC IIIF，原尺寸裁切：标题、副题与电讯首段） */
const LOC_PAGE = 'https://www.loc.gov/resource/sn83045462/1923-03-20/ed-1/?sp=1';
const IIIF = 'https://tile.loc.gov/image-services/iiif/service:ndnp:dlc:batch_dlc_armstrong_ver02:data:sn83045462:00280657281:1923032001:0198';
const CLIP = IIIF + '/3200,4580,760,1070/full/0/default.jpg';

/* 图 1：同一个组件出现两次，默认模式不同 */
function fig1(id, mode) {
  const lab = id === 'fig1' ? '图 1' : '图 1（续）';
  const pressed = m => String(m === mode);
  const run = m => `<div class="f1-run${m === mode ? '' : ' idle'}" data-m="${m}"><p class="f1-rh">${m === 'margin' ? '融资买入' : '卖空'}</p><div class="pf-now" aria-live="polite"></div>${ctrl}<ol class="pf-steps"></ol></div>`;
  return `<figure class="pf f1fig" id="${id}" data-mode="${mode}" aria-labelledby="${id}-t">
  <figcaption class="pf-hd"><span class="flab">${lab}</span><span id="${id}-t">钱和股票在哪里：<span class="f1-tm">${mode === 'margin' ? '融资买入' : '卖空'}</span></span><span class="kind model f1-kind">${mode === 'margin' ? '假设 · 虚构的数字' : '虚构的数字'}</span></figcaption>
  <div class="ctl"><span class="seg" role="group" aria-label="看哪一种借法"><button type="button" data-m="margin" aria-pressed="${pressed('margin')}">融资买入：借钱</button><button type="button" data-m="short" aria-pressed="${pressed('short')}">卖空：借股票</button></span></div>
  <div class="pf-stage f1">
    <div class="f1-grid">
      <div class="bx acct" data-b="acct"><p class="bx-h"><b class="bx-n"></b><small class="bx-s"></small></p><dl class="bx-l"></dl></div>
      <div class="bx brk" data-b="brk"><p class="bx-h"><b class="bx-n">券商</b></p><p class="bx-t"></p></div>
      <div class="bx mkt" data-b="mkt"><p class="bx-h"><b class="bx-n"></b></p><p class="bx-t"></p></div>
      <div class="bx lnd" data-b="lnd"><p class="bx-h"><b class="bx-n">出借方</b></p><p class="bx-t"></p></div>
    </div>
    <ol class="f1-flows" aria-label="这一步的流向"></ol>
  </div>
  ${run('margin')}
  ${run('short')}
  <details class="tbl"><summary>表格：每一步之后的账户</summary><div class="tblw">
    <table class="bs"><caption>融资买入（小林的假设账户）</caption><thead><tr><th>步</th><th>发生了什么</th><th>钱</th><th>股票</th><th>欠券商</th><th>权益</th></tr></thead><tbody>
      <tr><td>1</td><td>自己的钱</td><td class="n">${usd(D.own)}</td><td class="n">0</td><td class="n">0</td><td class="n">${usd(D.own)}</td></tr>
      <tr><td>2</td><td>向券商借钱</td><td class="n">${usd(D.cost)}</td><td class="n">0</td><td class="n">${usd(D.loan)}</td><td class="n">${usd(D.cost - D.loan)}</td></tr>
      <tr><td>3</td><td>买入 ${D.N} 股，付给卖方 ${usd(D.cost)}</td><td class="n">0</td><td class="n">${D.N} 股（${usd(D.cost)}）</td><td class="n">${usd(D.loan)}</td><td class="n">${usd(D.cost - D.loan)}</td></tr>
      <tr><td>4</td><td>股票以街名记在券商处，作借款的抵押</td><td class="n">0</td><td class="n">${D.N} 股（${usd(D.cost)}）</td><td class="n">${usd(D.loan)}</td><td class="n">${usd(D.cost - D.loan)}</td></tr>
      <tr><td>5</td><td>权益占市值 ${Math.round((D.cost - D.loan) / D.cost * 100)}%；借 ${D.DAYS} 天的利息</td><td class="n" colspan="4">利息约 ${usd(D.interest)}</td></tr>
    </tbody></table>
    <table class="bs"><caption>卖空（周岚）</caption><thead><tr><th>步</th><th>发生了什么</th><th>现金</th><th>欠股票</th></tr></thead><tbody>
      <tr><td>1</td><td>下单卖空 ${D.SN} 股；券商确认可借</td><td class="n">0</td><td class="n">0</td></tr>
      <tr><td>2</td><td>买方付 ${usd(D.proceeds)}（锁在账户里）</td><td class="n">${usd(D.proceeds)}</td><td class="n">${D.SN} 股</td></tr>
      <tr><td>3</td><td>结算日：从出借方借来 ${D.SN} 股交给买方</td><td class="n">${usd(D.proceeds)}</td><td class="n">${D.SN} 股</td></tr>
      <tr><td>4</td><td>另交 ${usd(D.deposit)}；权益 ${usd(D.credit - D.proceeds)}</td><td class="n">${usd(D.credit)}</td><td class="n">${D.SN} 股</td></tr>
      <tr><td>5</td><td>借券费 ${usd(D.fee)}、股息替代款 ${usd(D.pil)} 付给出借方</td><td class="n">${usd(D.credit - D.fee - D.pil)}</td><td class="n">${D.SN} 股</td></tr>
      <tr><td>6</td><td>以 $${D.COVER_AT} 买回 ${D.SN} 股（${usd(D.coverCost)}），还给出借方</td><td class="n">${usd(D.endCash)}</td><td class="n">0</td></tr>
    </tbody></table>
  </div></details>
  <p class="pf-note">虚构数字，用于说明流向；实线是钱，虚线是股票。不代表任何具体券商</p>
</figure>`;
}

/* 图 2 的表格视图：与滑块用同一套公式 */
function rowsMargin() {
  const m = D.MM[0], line = D.margin(D.P0, m).line;
  return [50, 40, line, 30, 25, 15].map(p => {
    const r = D.margin(p, m);
    const st = p === line ? '追缴线' : r.state === 'call' ? `追缴：差 ${usd(r.gap)}；不补需卖 ${r.fix} 股` : r.state === 'zero' ? '权益归零' : r.state === 'neg' ? `倒欠 ${usd(-r.eq)}` : '正常';
    return `<tr><td class="n">${usd(p)}</td><td class="n">${usd(r.mv)}</td><td class="n">${usd(r.eq)}</td><td class="n">${usd(r.req)}</td><td>${st}</td></tr>`;
  }).join('');
}
function rowsShort() {
  const line = D.short(D.P0, false).line;
  return [40, 50, 55, line, 60, 75, 90].map(p => {
    const r = D.short(p, false);
    const st = p === line ? '追缴线' : r.state === 'call' ? `追缴：差 ${usd(r.gap)}；不补需回补 ${r.fix} 股` : r.state === 'zero' ? `另交的 ${usd(D.deposit)} 亏光` : r.state === 'neg' ? `倒欠 ${usd(-r.eq)}` : '正常';
    return `<tr><td class="n">${usd(p)}</td><td class="n">${usd(r.mv)}</td><td class="n">${usd(r.eq)}</td><td class="n">${usd(r.req)}</td><td>${st}</td></tr>`;
  }).join('');
}

module.exports = {
  md: path.join(__dirname, '..', 'S02-05 课文 v1 候选.md'),
  n: 5,
  q: '卖空和融资买入的资金与证券是怎样流动的？',
  goal: '能逐步说明借券、卖出、回补的过程，并解释逼空为什么会发生',
  desc: 'MarketPilot S02-05：卖空是先借股票卖出、以后买回归还，融资买入是它的镜像。确认可借与交收失败，卖空账户的账，追缴与召回，逼空，以及 1923 年 Piggly Wiggly 的囤积。',
  scripts: ['data.js'],
  hero: `    <figure class="clip" aria-labelledby="clip-cap">
      <span class="hkind">报纸</span>
      <div class="clip-img"><img src="${CLIP}" width="760" height="1070"
           alt="1923 年 3 月 20 日《晚星报》头版局部，标题为 51-POINT ADVANCE IN PIGGLY WIGGLY，意为 Piggly Wiggly 上涨 51 点"></div>
      <div class="clip-side">
        <p class="clip-k">Piggly Wiggly 的股价<br>1923 年 3 月 20 日，星期二</p>
        <dl class="clip-n">
          <div><dt>前一天收盘</dt><dd>$72</dd></div>
          <div><dt>这天开盘</dt><dd>$92½</dd></div>
          <div class="up"><dt>中午刚过</dt><dd>$123</dd></div>
        </dl>
        <figcaption id="clip-cap"><a href="${LOC_PAGE}">《晚星报》1923 年 3 月 20 日头版（局部）· Library of Congress</a></figcaption>
      </div>
    </figure>`,
  credits: `  <p class="credits"><b>图片来源</b> 开场：《晚星报》（<em>Evening Star</em>，华盛顿）1923 年 3 月 20 日第 1 版局部，美联社电讯 · 美国国会图书馆 Chronicling America · 公有领域 · <a href="${LOC_PAGE}">原版面</a>。扫描原样呈现，只作裁切。课内各图为原创示意；北岭电池、小林、周岚都是虚构的。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>实线：钱<br><span class="sw" style="border-top:3px dashed var(--ink)"></span>虚线：股票<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：欠下的、追缴、倒欠<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>开场是 1923 年 3 月 20 日《晚星报》的真实版面。图 1、图 2 是假设的例子：北岭电池、周岚和小林借钱买的 400 股都是虚构的，$50 的股价、8% 的利率、3% 的借券费率也是为演示设的。图 2 是教学模型，维持要求用 FINRA 的最低值</div>`,
  figs: {
    1: fig1('fig1', 'short'),
    '1b': fig1('fig1b', 'margin'),
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">价格线：什么时候被追缴</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">拖动价格，看账户什么时候碰到维持线</p>
  <div class="ctl"><span class="seg" role="group" aria-label="看哪一个账户" id="fig2-seg"><button type="button" data-m="margin" aria-pressed="true">融资买入（小林的假设账户）</button><button type="button" data-m="short" aria-pressed="false">卖空（周岚）</button></span></div>
  <div class="ctl"><label class="rng" for="fig2-p">北岭电池的股价 <span class="val" id="fig2-pv">$50.00</span><input type="range" id="fig2-p" min="${D.MIN}" max="${D.MAX}" step="${D.STEP}" value="${D.P0}" aria-describedby="fig2-st"></label></div>
  <div class="ctl f2-tg">
    <label class="tg" data-m="margin"><input type="checkbox" id="fig2-m30"> 券商要求 30%</label>
    <label class="tg" data-m="short" hidden><input type="checkbox" id="fig2-fee"> 扣除 30 天借券费与股息替代款</label>
  </div>
  <div class="pf-stage f2">
    <svg class="f2w" id="fig2-w" viewBox="0 0 640 92" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-n" viewBox="0 0 340 92" aria-hidden="true"></svg>
    <p class="f2-key" aria-hidden="true"><span class="k-call"></span>追缴区<span class="k-neg"></span>权益为负<span class="k-now"></span>当前价格</p>
    <dl class="outs" id="fig2-outs">
      <div><dt id="fig2-mvk">市值</dt><dd id="fig2-mv"></dd></div>
      <div><dt>权益</dt><dd id="fig2-eq"></dd></div>
      <div><dt id="fig2-rqk">维持要求</dt><dd id="fig2-rq"></dd></div>
    </dl>
  </div>
  <p class="verdict" id="fig2-st" aria-live="polite"></p>
  <p class="pf-note">教学模型：利率、费率、要求比例均为假设；真实券商的要求可能更高，也可能不通知就卖出</p>
  <details class="tbl"><summary>表格：几个价格下的账户</summary><div class="tblw">
    <table class="bs"><caption>融资买入（维持要求 25%）</caption><thead><tr><th>价格</th><th>市值</th><th>权益</th><th>维持要求</th><th>状态</th></tr></thead><tbody>${rowsMargin()}</tbody></table>
    <table class="bs"><caption>卖空（维持要求 30%，不计借券费与股息替代款）</caption><thead><tr><th>价格</th><th>空头市值</th><th>权益</th><th>维持要求</th><th>状态</th></tr></thead><tbody>${rowsShort()}</tbody></table>
  </div></details>
</figure>`
  }
};
