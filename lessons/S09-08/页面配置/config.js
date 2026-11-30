// S09-08 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S09-08/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、两张图的初始读数和表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S09-08', 'data.js'), 'utf8'), box);
const D = box.window.S0908Data, f = D.f;
const pct = (v, max) => (v / max * 100).toFixed(2) + '%';

/* ---------- 开场：形式 B，文字排版。甲的董事会上两个方案，一张两栏的账：对整个社会、对老板，箭头方向相反 ---------- */
const H = D.hero;
const hero = `    <figure class="h98 card" aria-labelledby="h98-cap">
      <p class="h98-k" id="h98-cap"><span>甲的董事会，一年以后</span><span class="h98-tag">简化例子</span></p>
      <p class="h98-lead">去年那一晚，有人送来了 5。<br>今天桌上摆着两个方案，规模一样</p>
      <div class="h98-m" role="table" aria-label="两个方案的平均结果，单位亿美元">
        <div class="h98-r h98-h" role="row"><span role="columnheader"></span><span role="columnheader">对整个社会<small>平均收回</small></span><span role="columnheader">对甲的老板<small>平均到手</small></span></div>
        <div class="h98-r" role="row"><span class="h98-p" role="rowheader"><b>稳的</b><small>一定收回 ${D.SAFE}</small></span><span class="h98-n" role="cell">${H.safeAvg}</span><span class="h98-n" role="cell">${H.ownSafe}</span></div>
        <div class="h98-r h98-x" role="row"><span class="h98-p" role="rowheader"><b>险的</b><small>${D.GOOD} 或 ${D.BAD}，各一半</small></span><span class="h98-n dn" role="cell">${H.riskyAvg}<em>少 ${H.socialGap}</em></span><span class="h98-n up" role="cell">${H.ownRisky}<em>多 ${H.ownGap}</em></span></div>
      </div>
      <p class="h98-q">社会少了 ${H.socialGap}，老板多了 ${H.ownGap}。差出来的 <b>${H.whoPays}</b>，由谁出？</p>
      <p class="h98-src">甲、乙、丙是假设的机构，单位亿美元</p>
    </figure>`;

/* ---------- 图 1：缓冲多厚，老板怎么选（读数由 lesson.js 算；这里先写入初值，静态版是四行的表） ---------- */
const seg = (k, lab, opts, v0) => `<div class="fg"><span class="fg-l" id="${k}-l">${lab}</span><span class="seg" role="group" aria-labelledby="${k}-l" data-k="${k}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(v0)}">${t}</button>`).join('')}</span></div>`;
const OWN_MAX = Math.max(...Object.values(D.ALL).map(s => Math.max(s.safe, s.risky)));
const bar = (k, name, sub) => `<div class="f1-row ${k}">
        <p class="f1-l"><b>${name}</b><span>${sub}</span><em class="f1-pk" id="fig1-pk-${k}" hidden>老板会选</em></p>
        <div class="f1-t"><i class="f1-b" id="fig1-b-${k}"></i><span class="f1-v" id="fig1-v-${k}"></span></div>
        <p class="f1-f" id="fig1-f-${k}"></p>
      </div>`;
const f1rows = D.BS.map(b => {
  const n = D.ALL[b + '-false'], p = D.ALL[b + '-true'];
  return `<tr><td class="n">${b}</td><td class="n">${n.safe}</td><td class="n">${n.risky}</td><td class="n">${p.risky}</td><td>${D.PICK[n.pick]}</td><td>${D.PICK[p.pick]}</td><td class="n">${n.defaults}</td><td class="n">${n.others}</td></tr>`;
}).join('\n    ');
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t" data-max="${OWN_MAX}">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">缓冲多厚，老板怎么选</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选缓冲的厚度和出借人的预期，看两个方案对甲的老板各值多少，单位亿美元</p>
  <div class="ctl fctl">
    ${seg('fig1-b', '三家的缓冲 b', D.BS.map(b => [b, String(b)]), D.BASE.b)}
    ${seg('fig1-p', '出借人的预期', [['0', '相信会被救，不要价'], ['1', '相信不会被救，按风险要价']], D.BASE.priced ? '1' : '0')}
  </div>
  <div class="pf-stage f1">
    <p class="f1-w" id="fig1-w"></p>
    <div class="f1-bars" style="--max:${OWN_MAX}">
      ${bar('safe', '稳的方案', '一定收回 ' + D.SAFE)}
      ${bar('risky', '险的方案', D.GOOD + ' 或 ' + D.BAD + '，各一半')}
    </div>
    <p class="f1-if">如果选了险的方案，又碰上坏年景（没有人送钱）</p>
    <dl class="f1-out">
      <div><dt>违约的机构</dt><dd id="fig1-d"><span class="f1-dots">${['甲', '乙', '丙'].map((x, i) => `<i id="fig1-dot-${i}">${x}</i>`).join('')}</span><b id="fig1-dn"></b></dd></div>
      <div><dt>别人（乙、丙与外部债权人）一共分担</dt><dd><b id="fig1-o"></b><small id="fig1-os"></small></dd></div>
    </dl>
    <p class="f1-res" id="fig1-res" aria-live="polite"></p>
  </div>
  <div class="pf-ctrl"><button type="button" data-a="again">重来</button></div>
  <details class="tbl"><summary>表格：四种缓冲、两种预期的全部结果</summary><div class="tblw"><table class="bs"><thead><tr><th>缓冲 b</th><th>稳的对老板</th><th>险的对老板（不要价）</th><th>险的对老板（要价）</th><th>老板会选（不要价）</th><th>老板会选（要价）</th><th>坏年景违约家数</th><th>坏年景别人分担</th></tr></thead><tbody>
    ${f1rows}
  </tbody></table></div></details>
  <p class="pf-note">在这个模型中：三家一样大，完全连接，每家欠另外两家各 ${D.Y / 2}；外部债务优先，一天结清；缓冲加厚的做法是少借外部的钱，外部债务为 ${D.A} − b；两种年景各一半，险的方案收回 ${D.GOOD} 或 ${D.BAD}；违约不另计损失</p>
</figure>`;

/* ---------- 图 2：规则里的一个月，硅谷银行的两天（条长按金额，同一刻度；虚线是高质量流动性资产的水位） ---------- */
const hq = pct(D.HQLA, D.MAX);
const row = (k, lab, v, note) => `<div class="f2-row ${k}">
        <p class="f2-l"><span>${lab}</span><b id="fig2-v-${k}">${v === null ? '' : f(v)}</b><em id="fig2-n-${k}">${note || ''}</em></p>
        <div class="f2-t"><i class="f2-b" id="fig2-b-${k}"${v === null ? '' : ` style="width:${pct(Math.min(v, D.HQLA), D.MAX)}"`}></i><i class="f2-x" id="fig2-x-${k}"${v !== null && D.gap(v) ? ` style="left:${hq};width:${pct(D.gap(v), D.MAX)}"` : ' hidden'}><span>差 ${f(D.gap(v || 0))}</span></i></div>
      </div>`;
const C0 = D.COMPS[0];
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">规则里的一个月，硅谷银行的两天</span><span class="kind model">教学假设</span></figcaption>
  <p class="pf-desc">选河岸银行的存款构成，把它的高质量流动性资产和三种情景下要付出的现金放在同一把尺子上，单位亿美元</p>
  <div class="ctl fctl">
    ${seg('fig2-c', '存款构成', D.COMPS.map(c => [c.k, c.name]), C0.k)}
  </div>
  <div class="pf-stage f2" style="--hq:${hq}">
    <p class="f2-mix" id="fig2-mix"></p>
    <div class="f2-row hq">
      <p class="f2-l"><span>高质量流动性资产</span><b>${f(D.HQLA)}</b><em>准备金与金库现金 ${f(D.CASH)} + 国债按市价 ${f(D.SEC)}</em></p>
      <div class="f2-t"><i class="f2-b c" style="width:${pct(D.CASH, D.MAX)}"></i><i class="f2-b s" style="left:${pct(D.CASH, D.MAX)};width:${pct(D.SEC, D.MAX)}"></i></div>
    </div>
    ${row('rule', '规则假设的 30 天流出', C0.out, '够，覆盖率约 ' + C0.lcr + '%')}
    ${row('day', '一天被要求提走四分之一', D.DAY, D.DAY <= D.HQLA ? '够' : '')}
    ${row('two', '当天实际流出加次日预计，合计 85%', D.TWO, '')}
    <p class="f2-res" id="fig2-res" aria-live="polite"></p>
  </div>
  <div class="pf-ctrl"><button type="button" data-a="again">重来</button></div>
  <details class="tbl"><summary>表格：两种存款构成、三种情景</summary><div class="tblw"><table class="bs"><thead><tr><th>存款构成</th><th>规则假设的 30 天流出</th><th>一天被要求提走四分之一</th><th>实际加次日预计 85%</th></tr></thead><tbody>
    ${D.COMPS.map(c => `<tr><td>${c.name}</td><td class="n">${f(c.out)}（够，覆盖率约 ${c.lcr}%）</td><td class="n">${f(D.DAY)}（够）</td><td class="n">${f(D.TWO)}（差 ${f(D.gap(D.TWO))}）</td></tr>`).join('\n    ')}
  </tbody></table>
  <table class="bs"><caption>两种存款构成，以及规则假设的 30 天流走比例</caption><thead><tr><th>存款构成</th><th>存款</th><th>金额</th><th>30 天流走</th><th>流出</th></tr></thead><tbody>
    ${D.COMPS.map(c => c.parts.map((p, i) => `<tr><td>${i ? '' : c.name}</td><td>${p.n}</td><td class="n">${D.f1(p.v)}</td><td class="n">${p.r}%</td><td class="n">${f(p.v * p.r / 100)}</td></tr>`).join('')).join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">数字是教学假设，不计流入；国债按市价计，贷款不算。「一天四分之一」「实际加次日预计 85%」取自硅谷银行的事后报告：3 月 9 日被要求提走约 420 亿美元，约占存款的四分之一；85% 是当天实际流出加上管理层预计次日的流出，银行 3 月 10 日上午已被关闭，第二天的部分并没有真的付出。85% 对两种构成取同一个比例，只为对照规则的假设，不表示普通储户为主的银行会遭遇同样的挤兑</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S09-08 课文 v1 候选.md'),
  n: 8,
  q: '救助怎样改变事前的冒险激励？监管试图怎样应对？',
  goal: '能解释道德风险与「大而不能倒」，并说明资本和流动性要求的逻辑',
  desc: 'MarketPilot S09-08：危机那一晚送来的钱，会改变下一次每个人的算盘。用甲的董事会上两个方案，看有限责任、市场约束和救助预期怎样把冒险的好处留给老板；再看 1984 年大陆伊利诺伊与「大而不能倒」，以及资本要求、流动性覆盖率、大额敞口限额和可减记债务各管哪一段。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创示意。甲、乙、丙与河岸银行是虚构的机构，开场、图 1 与图 2 的资产负债、方案与存款构成都是本课的教学假设；图 2 里「一天四分之一」与「当天实际流出加次日预计 85%」两个比例取自联储的事后审查（Review of the Federal Reserve's Supervision and Regulation of Silicon Valley Bank，2023 年 4 月）与联储监察长办公室的报告，没有画出任何价格、利差或存款的走势</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="background:var(--ink);height:10px"></span>墨黑：稳的方案、高质量流动性资产、违约的机构<br><span class="sw" style="background:var(--vio2);height:10px"></span>紫色：险的方案<br><span class="sw" style="height:10px;border:1.5px solid var(--vio2);background:repeating-linear-gradient(45deg,var(--vio2) 0 1.5px,var(--pale) 1.5px 5px)"></span>紫色斜纹：付不出的部分<br><span class="sw" style="border-top:2px dashed var(--ink);border-radius:0;height:0"></span>虚线：高质量流动性资产的水位<br><span class="sw" style="background:var(--lime);height:10px"></span>荧光：老板会选的方案</div>
      <div><b>史实与模型</b>甲、乙、丙沿用讲金融网络时的三家机构，两个投资方案、缓冲 b 和出借人要不要价都是本课的假设，图 1 是教学模型，不代表任何真实银行的选择。河岸银行是虚构的银行，图 2 的两种存款构成和「不计流入」是假设；5%、10%、40% 的流走比例取自巴塞尔委员会的流动性覆盖率规则，「一天四分之一」和「实际加次日预计 85%」取自硅谷银行的事后报告，其中第二天的部分是管理层的预计。大陆伊利诺伊、隐性补贴等史实与估计只在正文转述，不画图</div>`,
  figs: { 1: fig1, 2: fig2 }
};
