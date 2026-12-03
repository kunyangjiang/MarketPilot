// S08-01 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S08-01/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场与各图的文字和表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S08-01', 'data.js'), 'utf8'), box);
const D = box.window.S0801Data, gbp = D.gbp, num = D.num, sgn = D.sgn;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 开场：形式 C，历史版画 + 那张换股单 ---------- */
const FILE = 'William_Hogarth%2C_The_South_Sea_Scheme%2C_1721%2C_NGA_30435.jpg';
const IMG = 'https://upload.wikimedia.org/wikipedia/commons/thumb/8/81/' + FILE + '/960px-' + FILE;
const PAGE = 'https://commons.wikimedia.org/wiki/File:' + FILE;
const NGA = 'https://purl.org/nga/collection/artobject/30435';
const hero = `    <figure class="ss" aria-labelledby="ss-cap">
      <span class="hkind">版画</span>
      <div class="ss-img"><img src="${IMG}" width="960" height="766"
           alt="霍加斯 1721 年的讽刺版画《南海计划》：伦敦街头，人群围着一架旋转木马式的转轮，背景有一根高柱"></div>
      <div class="ss-side">
        <p class="ss-k">1720 年 5 月 19 日的换股单<br><small>交出一份每年付 £${D.ANNUITY} 的长期年金，换到</small></p>
        <dl class="ss-n">
          <div><dt>${D.SHARES} 股 × £${D.PRICE}</dt><dd>${gbp(D.given)}</dd></div>
          <div><dt>债券和现金</dt><dd>${gbp(D.CASH)}</dd></div>
          <div class="up"><dt>一共</dt><dd>${gbp(D.offer)}</dd></div>
          <div class="mk"><dt>这份年金当天的市价</dt><dd>约 ${gbp(D.MKT)}</dd></div>
        </dl>
        <figcaption id="ss-cap"><a href="${PAGE}">霍加斯《南海计划》，蚀刻与雕版，1721 年 · National Gallery of Art</a></figcaption>
      </div>
    </figure>`;

/* ---------- 图 1：一份年金走进南海公司（分步） ---------- */
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">一份年金走进南海公司</span><span class="kind">史实条件 · 卖价为示意</span></figcaption>
  <p class="pf-desc">按 5 月 19 日的条件，把一份每年付 £${D.ANNUITY} 的长期年金走一遍。点「下一步」</p>
  <div class="pf-stage f1">
    <svg class="f1w" id="fig1-w" viewBox="0 0 760 352" aria-hidden="true"></svg>
    <svg class="f1n" id="fig1-n" viewBox="0 0 360 590" aria-hidden="true"></svg>
    <dl class="f1-tally">
      <div data-k="cred"><dt>债主拿到</dt><dd>—</dd></div>
      <div data-k="left"><dt>公司手里剩下</dt><dd>—</dd></div>
      <div data-k="cash"><dt>卖给买家收进</dt><dd>—</dd></div>
      <div data-k="gov"><dt>答应付给政府</dt><dd>—</dd></div>
    </dl>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：一份年金的账</summary><div class="tblw"><table class="bs"><thead><tr><th>项</th><th>股数</th><th>金额（每股按 £${D.PRICE}）</th></tr></thead><tbody>
    <tr><td>增发额度</td><td class="n">${D.AUTH}</td><td></td></tr>
    <tr><td>给债主：股票</td><td class="n">${D.SHARES}</td><td class="n">${gbp(D.given)}</td></tr>
    <tr><td>给债主：债券和现金</td><td></td><td class="n">${gbp(D.CASH)}</td></tr>
    <tr><td>债主拿到合计</td><td></td><td class="n">${gbp(D.offer)}</td></tr>
    <tr><td>公司剩下、卖给买家</td><td class="n">${D.left}</td><td class="n">${gbp(D.sold)}</td></tr>
    <tr><td>扣掉付给债主的 ${gbp(D.CASH)} 之后</td><td></td><td class="n">${gbp(D.net)}</td></tr>
    <tr><td>答应付给政府（全部债务收齐时）</td><td></td><td>${D.GOV}</td></tr>
  </tbody></table></div></details>
  <p class="pf-note">${D.SHARES} 股 + ${gbp(D.CASH)}、${D.AUTH} 股的额度是 1720 年的真实条件。每股 £${D.PRICE} 是为说明固定的价格，不代表剩下的股票实际全部按这个价卖出</p>
</figure>`;

/* ---------- 图 2：价格滑块（教学模型） ---------- */
const r0 = D.rows[D.DEF];
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">价格滑块：账面撑得住多少</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">假设的简化账本，不是南海公司的真实报表。拖动滑块，或用左右方向键换一个股价</p>
  <div class="ctl f2-ctl"><label class="rng" for="fig2-r">股价 <span class="val" id="fig2-rv">${gbp(r0.p)}</span><input type="range" id="fig2-r" min="0" max="${D.PRICES.length - 1}" step="1" value="${D.DEF}" aria-valuetext="${gbp(r0.p)}"></label>
    <span class="f2-ticks" aria-hidden="true">${D.PRICES.map(p => `<span>${gbp(p)}</span>`).join('')}</span></div>
  <div class="pf-stage f2">
    <div class="f2-cols" aria-hidden="true">
      <div class="f2-ax"><span style="bottom:100%">£1,000</span><span style="bottom:50%">£500</span><span style="bottom:0">£0</span></div>
      <div class="f2-col"><div class="f2-bar px" id="fig2-p"></div><p class="f2-lab">股价<b id="fig2-pv"></b></p></div>
      <div class="f2-col"><div class="f2-bar gp" id="fig2-g"><span id="fig2-gv"></span></div><div class="f2-bar bk" id="fig2-b"></div><p class="f2-lab">每股背后的资产<b id="fig2-bv"></b></p></div>
    </div>
    <div class="f2-who">
      <p class="f2-wh">和交换之前相比，三批人账上各多了或少了多少</p>
      ${[['old', '原股东', `${D.OLD} 股`], ['cred', '原债主', '交出 £10,000 债权'], ['buy', '股票买家', '付出现金']].map(([k, n, s]) => `<div class="f2-row" data-k="${k}"><p><b>${n}</b><small id="fig2-${k}s">${s}</small><span class="v" id="fig2-${k}v"></span></p><div class="trk"><i id="fig2-${k}b"></i></div></div>`).join('\n      ')}
      <p class="f2-sum">三项合计 <b>£0</b></p>
    </div>
  </div>
  <p class="verdict" id="fig2-say" aria-live="polite"></p>
  <details class="tbl"><summary>表格：五个股价下的账</summary><div class="tblw"><table class="bs"><thead><tr><th>股价</th><th>给债主的股数</th><th>卖给买家的股数</th><th>每股背后的资产</th><th>股价高出资产</th><th>原股东</th><th>原债主</th><th>股票买家</th></tr></thead><tbody>
    ${D.rows.map(m => `<tr><td class="n">${gbp(m.p)}</td><td class="n">${num(m.toCred)}</td><td class="n">${num(m.sold)}</td><td class="n">${gbp(m.backing)}</td><td class="n">${gbp(m.gap)}</td><td class="n">${sgn(m.old)}</td><td class="n">${sgn(m.cred)}</td><td class="n">${sgn(m.buy)}</td></tr>`).join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">全部为假设：交换前 ${D.OLD} 股、只有一笔值 £10,000 的年金；收进面值 £10,000 的国债，可增发 ${D.NEW} 股；按市价给原债主 £11,000 的股票，其余新股按同一价格卖出。每股背后的资产 = 45 + 股价 ÷ 2。不计贸易、付给政府的钱和股息</p>
</figure>`;

/* ---------- 图 3：1720 年的时间线（分步） ---------- */
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">1720 年的时间线</span><span class="kind">史实</span></figcaption>
  <p class="pf-desc">只在节点上写价格，不画价格曲线。点「下一步」，一条一条往下看</p>
  <div class="pf-stage f3">
    <ol class="tl">
      ${D.timeline.map((e, i) => `<li data-s="${i + 1}"><span class="tl-d">${e.d}</span><span class="tl-t">${e.price ? "股价" : e.t}${e.tag && !e.price ? `<em>${e.tag}</em>` : ''}</span>${e.price ? `<b class="tl-p">${e.tag.replace("股价", "")}</b>` : ''}</li>`).join('\n      ')}
    </ol>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">日期照录英国当时使用的旧历。认购写的是每股认购价，不是当天的市价</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S08-01 课文 v1 候选.md'),
  n: 1,
  q: '一个政府债务置换方案怎样变成了投机狂潮？',
  goal: '能复述南海方案的金融结构，并区分有史料支持的事实与后世的渲染',
  desc: 'MarketPilot S08-01：1720 年，南海公司让政府的债主交出国债换公司股票。两种国债、增发额度与换股条件、股价越高越划算的结构、高出资产的部分由谁承担、推高价格的手段、崩盘与善后，以及牛顿和麦凯故事的史料状况。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场：威廉·霍加斯（William Hogarth），<em>The South Sea Scheme</em>，蚀刻与雕版，1721 年 · National Gallery of Art, Washington, Rosenwald Collection, 1944.5.89 · CC0 · <a href="${NGA}">馆藏条目</a> · <a href="${PAGE}">Wikimedia Commons</a>。课内各图为原创示意；图 2 的账本是本课的教学假设，不是南海公司的真实报表。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：股票、股价、多出来的<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：给债主的、少掉的<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步<br><span class="sw" style="border-top:3px dashed var(--ink2)"></span>虚线箭头：钱；实线箭头：股票和债权<br>斜线：股价高出资产的部分</div>
      <div><b>史实与模型</b>开场是霍加斯 1721 年的版画。图 1 的换股条件（${D.SHARES} 股 + ${gbp(D.CASH)}、${D.AUTH} 股额度）和图 3 的日期、价格来自本课引用的研究；图 1 里每股 £${D.PRICE} 的卖价是为说明固定的。图 2 是假设的简化账本，不是南海公司的真实报表</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
