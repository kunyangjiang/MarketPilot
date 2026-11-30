// S09-01 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S09-01/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、图 1 与图 3 的条形和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S09-01', 'data.js'), 'utf8'), box);
const D = box.window.S0901Data, f2 = D.f2, num = D.num;
const pct = (v, max) => (v / max * 100).toFixed(2) + '%';

/* ---------- 开场：形式 B，文字排版叙事。两天并排，下面是三个家底数字 ---------- */
const V = D.SVB;
const hero = `    <figure class="sv" aria-labelledby="sv-t">
      <div class="sv-hd"><span id="sv-t">硅谷银行的最后两天</span><span class="sv-k">史实</span></div>
      <div class="sv-days">
        <div class="sv-day"><p class="sv-d"><b>3 月 9 日</b><span>2023 年 · 星期四</span></p><p class="sv-w">客户要求提走的存款</p><p class="sv-n"><small>约</small>${V.out}<i>亿美元</i></p></div>
        <div class="sv-day end"><p class="sv-d"><b>3 月 10 日</b><span>星期五</span></p><p class="sv-w">一早，加州金融保护与创新厅关闭了这家银行，联邦存款保险公司接管</p></div>
      </div>
      <p class="sv-lead">把 ${V.out} 亿放进它的家底里看</p>
      <dl class="sv-cmp">
        <div><dt>存款总额</dt><dd><b>${num(V.dep)}</b><i>亿</i></dd><small>一天被要走的，接近四分之一</small></div>
        <div><dt>权益资本</dt><dd><b>${num(V.eq)}</b><i>亿</i></dd><small>${V.out} 亿接近它的三倍</small></div>
        <div class="hi"><dt>资产</dt><dd><b>${num(V.assets)}</b><i>亿</i></dd><small>却拿不出现金</small></div>
      </dl>
      <p class="sv-src">依据联储事后审查与监察长办公室报告。资产与权益是 2022 年底的数字</p>
    </figure>`;

/* ---------- 图 1：变现的阶梯（条长按金额；资产合计 10.0，存款 9.0，同一刻度） ---------- */
const TOT = D.ladder[D.ladder.length - 1].cum;       // 10.0
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">变现的阶梯</span><span class="kind model">教学假设</span></figcaption>
  <p class="pf-desc">河岸银行的资产，按变成现金的快慢排成一条，单位亿美元。点一段，看它怎样变成现金</p>
  <div class="pf-stage f1">
    <p class="f1-top" style="--x:100%"><span>资产合计 ${TOT.toFixed(1)}，账面是存款的 ${D.ladder[2].cumPct}</span></p>
    <div class="f1-bar" role="group" aria-label="三类资产">
      ${D.ladder.map((s, i) => `<button type="button" class="f1-seg ${s.k}" data-i="${i}" aria-pressed="false" style="width:${pct(s.v, TOT)}" aria-label="${s.name}，${s.v.toFixed(1)} 亿"><b>${s.v.toFixed(1)}</b><span>${s.name}</span></button>`).join('')}
    </div>
    <div class="f1-dep" style="width:${pct(D.DEP, TOT)}">
      <span class="f1-dl">存款 ${D.DEP.toFixed(1)}</span>
      ${D.ladder.slice(0, 2).map(s => `<i class="f1-tk" style="left:${pct(s.cum, D.DEP)}"><em>${s.cumPct}</em></i>`).join('')}
    </div>
    <ol class="f1-key" aria-hidden="true">${D.ladder.map(s => `<li class="${s.k}"><i></i>${s.name}</li>`).join('')}</ol>
  </div>
  <p class="f1-say" id="fig1-say" aria-live="polite">点上面任一段</p>
  <details class="tbl"><summary>表格：三类资产怎样变成现金</summary><div class="tblw"><table class="bs"><thead><tr><th>资产</th><th>金额（亿）</th><th>怎样变成现金</th><th>累计占存款</th></tr></thead><tbody>
    ${D.ladder.map(s => `<tr><td>${s.full}</td><td class="n">${s.v.toFixed(1)}</td><td>${s.how}</td><td class="n">${s.cumPct}</td></tr>`).join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">刻度线标的是累计账面占存款的比例：最快的一层只够 ${D.ladder[0].cumPct}，卖完证券到 ${D.ladder[1].cumPct}</p>
</figure>`;

/* ---------- 图 2：提款潮计算器（读数由 lesson.js 算） ---------- */
const seg = (k, lab, vals, v0, f) => `<div class="f2-g"><span class="f2-gl" id="fig2-${k}-l">${lab}</span><span class="seg" role="group" aria-labelledby="fig2-${k}-l" data-k="${k}">${vals.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === v0}">${f(v)}</button>`).join('')}</span></div>`;
const rows = [];
for (const ps of D.PS) for (const pl of D.PL) D.PCTS.forEach((p, i) => {
  const r = D.at(p, ps, pl);
  rows.push(`<tr${i === 0 ? ' class="grp"' : ''}><td class="n">${D.pc(ps)}</td><td class="n">${D.pc(pl)}</td><td class="n">${p}%（${D.amt(p)}）</td><td class="n">${f2(r.bookS)}</td><td class="n">${f2(r.bookL)}</td><td class="n">${f2(r.loss)}</td><td class="n">${f2(r.bookEq)}</td><td class="n">${f2(r.mvEq)}</td><td class="n">${f2(r.shortfall)}</td></tr>`);
});
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">提款潮计算器</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选两种价格和这一天被提走的比例，看河岸银行怎样付款、还剩多少，单位亿美元</p>
  <div class="ctl f2-ctl">
    ${seg('ps', '证券市价占账面', D.PS, D.BASE.ps, D.pc)}
    ${seg('pl', '贷款急售价占账面', D.PL, D.BASE.pl, D.pc)}
    ${seg('p', '被提走的存款', D.PCTS, D.BASE.p, v => v + '%')}
  </div>
  <div class="pf-stage f2">
    <p class="f2-w" id="fig2-w"></p>
    <div class="f2-bar" aria-hidden="true">
      ${D.ladder.map(s => `<span class="f2-seg ${s.k}" style="width:${pct(s.v, TOT)}"><i id="fig2-u-${s.k}"></i></span>`).join('')}
    </div>
    <ol class="f2-key">
      ${D.ladder.map(s => `<li class="${s.k}"><i></i><span>${s.full.replace(/（.*）/, '')}</span><b id="fig2-k-${s.k}"></b></li>`).join('\n      ')}
    </ol>
    <dl class="f2-out">
      <div><dt>卖出证券（账面）</dt><dd id="fig2-bs"></dd></div>
      <div><dt>卖出贷款（账面）</dt><dd id="fig2-bl"></dd></div>
      <div class="ls"><dt>已实现的损失</dt><dd id="fig2-loss"></dd></div>
      <div><dt>账面权益</dt><dd id="fig2-be"></dd></div>
      <div class="mv"><dt>按市价的权益</dt><dd id="fig2-me"></dd></div>
      <div class="sf"><dt>缺口</dt><dd id="fig2-sf"></dd></div>
    </dl>
    <p class="f2-res" id="fig2-res" aria-live="polite"></p>
  </div>
  <div class="pf-ctrl"><button type="button" data-a="again">重来</button></div>
  <details class="tbl"><summary>表格：两种价格、七种提款比例的全部结果</summary><div class="tblw"><table class="bs f2-tb"><thead><tr><th>证券市价</th><th>贷款急售价</th><th>提款占存款</th><th>卖出证券（账面）</th><th>卖出贷款（账面）</th><th>已实现的损失</th><th>账面权益</th><th>按市价的权益</th><th>缺口</th></tr></thead><tbody>
    ${rows.join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">教学模型：当天必须付清，不能借钱；先付现金与准备金，再按市价卖证券，最后按急售价卖贷款；没有一笔贷款违约，证券没有信用风险</p>
</figure>`;

/* ---------- 图 3：提款有多快（条长按金额，同一刻度） ---------- */
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">提款有多快</span><span class="kind">史实</span></figcaption>
  <p class="pf-desc">三次大规模提款，条长按流出的金额，单位亿美元</p>
  <div class="pf-stage f3">
    <ul class="f3-l">
      ${D.runs.map(r => `<li${r.next ? ' class="sv3"' : ''}>
        <p class="f3-h"><b>${r.name}</b><span>${r.when} · 历时 ${r.days} 天</span></p>
        <div class="f3-t"><i class="f3-b" style="width:${pct(r.amt, D.RUN_MAX)}"></i>${r.next ? `<i class="f3-x" style="left:${pct(r.amt, D.RUN_MAX)};width:${pct(r.next, D.RUN_MAX)}"><span>管理层预计 3 月 10 日还有超过 ${num(r.next)} 亿</span></i>` : ''}<em class="f3-v" style="left:${pct(r.amt, D.RUN_MAX)}">约 <b>${num(r.amt)}</b> 亿</em></div>
        <p class="f3-d">平均每天约 <b>${r.perDay}</b> 亿</p>
      </li>`).join('\n      ')}
    </ul>
  </div>
  <details class="tbl"><summary>表格：三次提款</summary><div class="tblw"><table class="bs"><thead><tr><th>银行</th><th>时间</th><th>流出（亿美元）</th><th>历时</th><th>平均每天（亿美元）</th><th>口径</th></tr></thead><tbody>
    ${D.runs.map(r => `<tr><td>${r.name}</td><td>${r.when}</td><td class="n">约 ${num(r.amt)}</td><td class="n">${r.days} 天</td><td class="n">约 ${r.perDay}</td><td>${r.src}${r.next ? `；管理层预计 3 月 10 日还有超过 ${num(r.next)} 亿` : ''}</td></tr>`).join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">前两组是联储审查引用的估计；硅谷银行取监察长报告的约数，联储审查写作「超过 400 亿美元」。只有单个数字，没有画任何价格或存款的走势</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S09-01 课文 v1 候选.md'),
  n: 1,
  q: '流动性不足和资不抵债有什么区别？前者怎样变成后者？',
  goal: '能在一张银行资产负债表上演示期限错配，并说明贱卖资产如何侵蚀资本',
  desc: 'MarketPilot S09-01：2023 年 3 月 9 日，硅谷银行一天被要求提走约 420 亿美元存款，第二天被关闭。用一家假设的河岸银行，分清流动性不足与资不抵债，看借短放长的错配、债券的未实现亏损，以及被迫在一天内变现怎样把资本吃光。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创。河岸银行是虚构的银行，图 1、图 2 的资产负债表、价格与付款规则都是本课的教学假设；开场与图 3 的数字取自联储的事后审查（Review of the Federal Reserve's Supervision and Regulation of Silicon Valley Bank，2023 年 4 月）与联储监察长办公室的报告（Material Loss Review of Silicon Valley Bank，2023 年 9 月），没有画出任何价格或存款的走势</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="background:var(--ink);height:10px"></span>墨黑：现金与准备金<br><span class="sw" style="background:var(--ink2);height:10px"></span>深灰：证券<br><span class="sw" style="height:10px;border:1.5px solid var(--ink);background:repeating-linear-gradient(45deg,var(--ink3) 0 1.5px,var(--card) 1.5px 5px)"></span>斜纹：贷款<br><span class="sw" style="height:10px;border:1.5px dashed var(--vio2);background:var(--pale)"></span>紫色虚框：预计还会流出的部分<br><span class="sw" style="background:var(--lime);height:10px"></span>荧光：点中的那一段</div>
      <div><b>史实与模型</b>河岸银行是虚构的银行，图 1、图 2 的资产负债表、证券的市价、贷款的急售价和付款顺序都是假设：当天付清、不能借钱、没有违约，现实中卖出的钱未必当天到账，甩卖折价也没有固定的数，结果不能当成对硅谷银行的预测。开场和图 3 的数字取自联储事后审查与监察长报告，都是单个数字</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
