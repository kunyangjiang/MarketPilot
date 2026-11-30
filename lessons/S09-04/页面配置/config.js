// S09-04 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S09-04/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、图 1 与各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S09-04', 'data.js'), 'utf8'), box);
const D = box.window.S0904Data, num = D.num;
const f1 = x => x.toFixed(1);
const p2 = x => x.toFixed(2) + '%';
const G = D.groups, AAA = G[5];

/* ---------- 开场：形式 B，文字排版。装进去的房贷与换回来的 79.35% ---------- */
const hero = `    <figure class="h94 card" aria-labelledby="h94-cap">
      <p class="h94-k"><span>GSAMP Trust 2006-NC2</span><span>2006 年第二季度发行</span></p>
      <div class="h94-io">
        <div class="h94-in">
          <p class="h94-l">装进信托的房贷</p>
          <ul>
            <li><b>${num(D.GS.loans)}</b><span>笔次级房贷</span></li>
            <li><b>$8.81 亿</b><span>本金合计</span></li>
            <li><b>2/28</b><span>一半以上的金额：头两年固定，之后每半年重设</span></li>
            <li><b>0</b><span>笔带抵押贷款保险</span></li>
          </ul>
        </div>
        <div class="h94-out">
          <p class="h94-l">换回的债券里，评为 AAA 的</p>
          <p class="h94-n">${AAA.pct.toFixed(2)}<i>%</i></p>
          <div class="h94-bar" aria-hidden="true"><span style="width:${AAA.pct}%"></span></div>
          <p class="h94-s">五档高级债券。标准普尔与穆迪的评级完全一致</p>
        </div>
      </div>
      <p class="h94-q" id="h94-cap">一批月供即将跳升的次级房贷，近八成的钱换到了最高评级</p>
      <p class="h94-src">数字取自这笔交易向美国证券交易委员会备案的招股说明书</p>
    </figure>`;

/* ---------- 图 1：资本结构（一根纵向堆叠的条，左标垫在下面的比例，右标评级与占比） ---------- */
function stack(narrow) {
  const W = narrow ? 340 : 640, T = 44, Hb = narrow ? 380 : 440, base = T + Hb;
  const bx = narrow ? 128 : 262, bw = narrow ? 74 : 104;
  const lx = narrow ? 112 : 226, rx = narrow ? 218 : 404, gap = narrow ? 25 : 26;
  const y = v => base - v / 100 * Hb;
  // 标签位置：从底下往上排，至少隔 gap
  const want = G.map(g => y(g.below + g.pct / 2));
  const at = []; want.forEach((w, i) => at.push(i ? Math.min(w, at[i - 1] - gap) : Math.min(w, base + 6)));
  const out = [];
  out.push(`<text class="hd" x="${lx}" y="${T - 22}" text-anchor="end">下面垫着</text>`);
  out.push(`<text class="hd" x="${rx}" y="${T - 22}">评级${narrow ? '' : ' · 档数'} · 占池子</text>`);
  G.forEach((g, i) => {
    const y0 = y(g.below + g.pct), y1 = y(g.below), mid = (y0 + y1) / 2, ly = at[i];
    const c = [];
    let acc = g.below;
    g.tr.forEach((t, k) => {
      const a = y(acc + t[2]), b = y(acc);
      c.push(`<rect class="tr" x="${bx}" y="${f1(a)}" width="${bw}" height="${f1(b - a)}"/>`);
      acc += t[2];
    });
    c.push(`<rect class="gb" x="${bx}" y="${f1(y0)}" width="${bw}" height="${f1(y1 - y0)}"/>`);
    c.push(`<path class="ld" d="M${lx + 5} ${f1(ly - 4)}L${bx - 12} ${f1(ly - 4)}L${bx - 2} ${f1(mid)}"/>`);
    c.push(`<path class="ld" d="M${bx + bw + 2} ${f1(mid)}L${bx + bw + 12} ${f1(ly - 4)}L${rx - 5} ${f1(ly - 4)}"/>`);
    const big = g.k === 'AAA';
    c.push(`<text class="lv${big ? ' big' : ''}" x="${lx}" y="${f1(ly + (big ? 2 : 0))}" text-anchor="end">${g.below ? p2(g.below) : '0'}</text>`);
    const rt = g.k === 'X' ? (narrow ? '超额抵押' : '超额抵押 · 无评级') : g.k + (narrow ? '' : ' · ' + g.n);
    c.push(`<text class="rv${big ? ' big' : ''}" x="${rx}" y="${f1(ly + (big ? 2 : 0))}">${rt} <tspan class="pc">${p2(g.pct)}</tspan></text>`);
    if (big) c.push(`<text class="in" x="${bx + bw / 2}" y="${f1(y0 + 26)}" text-anchor="middle">A-1</text><text class="in" x="${bx + bw / 2}" y="${f1(y1 - 12)}" text-anchor="middle">A-2D</text>`);
    const lab = `${g.k === 'X' ? '超额抵押，无评级' : g.k + '，' + g.n}，占池子 ${p2(g.pct)}，下面垫着 ${g.below ? p2(g.below) : '0'}`;
    out.push(`<g class="g1${big ? ' on' : ''}" data-g="${i}" tabindex="0" role="button" aria-label="${lab}">${c.join('')}</g>`);
  });
  out.push(`<line class="base" x1="${bx - 16}" x2="${bx + bw + 16}" y1="${base}" y2="${base}"/>`);
  // AAA 下面的 20.65% 用括号标出
  const yc = y(AAA.below);
  out.push(`<path class="br" d="M${bx - 22} ${f1(yc)}h-6V${base}h6"/>`);
  return `<svg class="${narrow ? 'f1n' : 'f1w'}" viewBox="0 0 ${W} ${base + 14}">${out.join('')}</svg>`;
}
const trRows = G.slice().reverse().map(g => g.tr.slice().map(t => `<tr><td>${t[0]}</td><td>${g.k === 'X' ? '无评级' : g.rate}</td><td class="n">$${num(t[1])}</td><td class="n">${p2(t[2])}</td><td class="n">${D.spread(t[3])}</td></tr>`).join('')).join('\n    ');
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">同一份招股说明书里的资本结构</span><span class="kind">真实交易</span></figcaption>
  <p class="pf-desc">自下而上：最先亏钱的在最下面。指向或点一段，看它由哪几档组成</p>
  <div class="pf-stage f1">
    ${stack(false)}
    ${stack(true)}
    <div class="f1-tip" id="fig1-tip" aria-live="polite"></div>
  </div>
  <details class="tbl"><summary>表格：十七档的金额、评级与票面差额</summary><div class="tblw"><table class="bs"><thead><tr><th>档</th><th>评级</th><th>金额</th><th>占池子</th><th>票面差额（相对一个月 LIBOR，百分点）</th></tr></thead><tbody>
    ${trRows}
    <tr class="tot"><td>合计</td><td></td><td class="n">$${num(D.GS.total)}</td><td class="n">100.00%</td><td></td></tr>
  </tbody></table></div></details>
  <p class="pf-note">2006 年第二季度发行，池子 ${num(D.GS.loans)} 笔、约 $8.81 亿；标准普尔与穆迪对每一档的评级一致。数字取自该交易的招股说明书</p>
</figure>`;

/* ---------- 图 2、图 3 共用的组件：证券化分层瀑布图 ---------- */
const seg = (id, lab, k, vals, v0, f) => `<span class="sg"><span class="sg-l" id="${id}-${k}-l">${lab}</span><span class="seg" role="group" aria-labelledby="${id}-${k}-l" data-k="${k}">${vals.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === v0}">${f(v)}</button>`).join('')}</span></span>`;
const pc0 = v => Math.round(v * 100) + '%';
const B = D.BASE;
// 模式一：给定损失情景
function tower(id) {
  return `<div class="tw" id="${id}">
    <p class="mode"><b>给定损失情景</b>这里只回答：如果池子已经亏了这么多，各层各亏多少。亏多少的可能有多大，是下一种模式的问题</p>
    <div class="ctl tw-ctl">
      <label class="rng" for="${id}-L">池子已实现的损失率 <span class="val" id="${id}-Lv">${D.lpc(B.L)}</span><input type="range" id="${id}-L" min="0" max="${Math.round(D.L_MAX * 100)}" step="1" value="${Math.round(B.L * 100)}"></label>
      ${seg(id, '高级层以下的垫层', 'A', D.AS, B.A, pc0)}
      ${seg(id, '超额利差先吸收', 's', D.SS, B.s, v => v ? pc0(v) : '0')}
      <button type="button" class="tw-reset" data-a="reset">重置</button>
    </div>
    <div class="tw-body">
      <svg class="tw-svg" viewBox="0 0 300 392" aria-hidden="true"></svg>
      <div class="tw-out">
        <p class="tw-head"></p>
        <ul class="tw-rows"></ul>
        <p class="tw-sum"></p>
      </div>
    </div>
    <p class="sr" aria-live="polite"></p>
  </div>`;
}
// 模式二：损失分布
function distView(id) {
  return `<div class="ds" id="${id}">
    <p class="mode"><b>损失分布</b>模型中的相关性是简化参数（单因子模型），不代表评级机构当年使用的具体方法</p>
    <div class="ctl ds-ctl">
      ${seg(id, '单笔违约概率', 'p', D.PS, B.p, pc0)}
      <label class="rng" for="${id}-r">相关性 ρ <span class="val" id="${id}-rv">${D.rho(B.rho)}</span><input type="range" id="${id}-r" min="0" max="${Math.round(D.RHO_MAX / D.RHO_STEP)}" step="1" value="${Math.round(B.rho / D.RHO_STEP)}" aria-valuetext="${D.rho(B.rho)}"></label>
      ${seg(id, '高级层以下的垫层', 'A', D.AS, B.A, pc0)}
      ${seg(id, '超额利差先吸收', 's', D.SS, B.s, v => v ? pc0(v) : '0')}
      <span class="sg"><span class="sg-l">违约后损失程度</span><span class="fix">40%（固定）</span></span>
    </div>
    <div class="ds-act"><button type="button" class="pri" data-a="one">抽一个情景</button><button type="button" data-a="hundred">抽 100 个</button><button type="button" data-a="reset">重置</button></div>
    <div class="ds-chart"><svg class="ds-svg" aria-hidden="true"></svg></div>
    <p class="ds-draw" hidden><span class="ds-dt"></span><button type="button" class="pri" data-a="send">送进瀑布</button></p>
    <div class="tblw"><table class="bs ds-t"><thead><tr><th>层</th><th>受损概率</th><th>预期损失（占本层）</th><th>教学标尺</th></tr></thead><tbody></tbody></table></div>
    <dl class="outs ds-pool"></dl>
    <p class="verdict ds-req"></p>
    <p class="sr" aria-live="polite"></p>
  </div>`;
}

const wfRows = [];
for (let L = 0; L <= 40; L += 2) { const w = D.waterfall(L / 100, 0, 0.2); wfRows.push(`<tr><td class="n">${L}%</td>${w.tr.map(t => `<td class="n">${D.wan(t.loss)}（${D.own(t.own)}）</td>`).join('')}<td class="n">${D.wan(w.eff)}</td></tr>`); }
{ const w = D.waterfall(0.12, 0.02, 0.2); wfRows.push(`<tr><td>12%，超额利差 2%</td>${w.tr.map(t => `<td class="n">${D.wan(t.loss)}（${D.own(t.own)}）</td>`).join('')}<td class="n">${D.wan(w.eff)}</td></tr>`); }
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">证券化分层瀑布图 · 给定损失情景</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">拖动滑块（或用左右方向键）设定池子亏了多少，看水位从地下室往上涨</p>
  <div class="pf-stage wf">
    ${tower('fig2-w')}
  </div>
  <details class="tbl"><summary>表格：垫层 20%、没有超额利差时，各层亏多少</summary><div class="tblw"><table class="bs"><thead><tr><th>池子损失率</th><th>次级层（$800 万）</th><th>中间层（$1,200 万）</th><th>高级层（$8,000 万）</th><th>三层合计</th></tr></thead><tbody>
    ${wfRows.join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">教学模型，池子、分层与金额均为假设。池子 $1 亿；次级层 0–8%，中间层 8% 到垫层厚度，高级层在垫层之上；超额利差先吸收的部分不落到本金上</p>
</figure>`;

const rhos = []; for (let k = 0; k <= Math.round(D.RHO_MAX / D.RHO_STEP); k++) rhos.push(Math.round(k * D.RHO_STEP * 100) / 100);
const dsRows = rhos.map(rho => { const r = D.dist(B.p, rho, B.A, B.s); return `<tr><td class="n">${D.rho(rho)}</td><td class="n">${D.pc(r.mean, 1)}</td><td class="n">${D.pc(r.q99, 1)}</td><td class="n">${D.prob(r.tr[1].hit, rho)}</td><td class="n">${D.prob(r.tr[2].hit, rho)}</td><td>${r.tr[2].rate}</td><td class="n">${D.etl(r.tr[0].etl)}</td><td class="n">${D.etl(r.tr[1].etl)}</td><td class="n">${D.etl(r.tr[2].etl)}</td><td class="n">${D.pc(r.req, 1)}</td></tr>`; }).join('\n    ');
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">证券化分层瀑布图 · 损失分布</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">改违约概率和相关性，看池子损失的分布和每一层受损的可能。抽到的情景可以送进瀑布，看它怎样逐层分配</p>
  <div class="ctl f3-mode"><span class="seg" role="group" aria-label="图的模式" id="fig3-mode"><button type="button" data-m="ds" aria-pressed="true">损失分布</button><button type="button" data-m="tw" aria-pressed="false">给定损失情景</button></span></div>
  <div class="pf-stage wf">
    ${distView('fig3-d')}
    <div class="f3-tw" hidden>
      ${tower('fig3-w')}
      <p class="f3-back"><button type="button" data-a="back">回到损失分布</button></p>
    </div>
  </div>
  <details class="tbl"><summary>表格：违约概率 15%、垫层 20%、没有超额利差时，相关性逐档的结果</summary><div class="tblw"><table class="bs"><thead><tr><th>ρ</th><th>池子平均损失</th><th>最坏 1% 的情景，损失至少</th><th>中间层受损概率</th><th>高级层受损概率</th><th>教学标尺下的高级层</th><th>次级层预期损失</th><th>中间层预期损失</th><th>高级层预期损失</th><th>AAA 需要的垫层</th></tr></thead><tbody>
    ${dsRows}
  </tbody></table></div></details>
  <p class="pf-note">教学模型：所有房贷同质，池子大到可以忽略个别随机性，只有一个共同因素。教学标尺：高级层受损概率不超过 0.19% 记 AAA，不超过 1.15% 记 AA，不超过 2.44% 记 A，不超过 7.26% 记 BBB，否则低于投资级；取自惠誉公司债十年违约概率，只用来读结果，不是评级机构的方法</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S09-04 课文 v1 候选.md'),
  n: 4,
  q: '资产池、分层和偿付顺序怎样重新分配风险？评级依赖的假设在哪里失效？',
  goal: '能用一个资产池的数字例子说明分层、偿付顺序与信用增级，区分高级分层的评级与底层贷款本身的信用质量，并指出违约相关性假设出错的后果',
  desc: 'MarketPilot S09-04：一批月供即将跳升的次级房贷，装进信托之后，79.35% 换到了 AAA。用一个 $1 亿的教学池子看资产池、分层、偿付顺序和信用增级，再用单因子模型看相关性假设一变，高级层的安全从哪里松动，以及 CDO 怎样把这个误差再放大一次。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创。开场与图 1 的数字取自 GSAMP Trust 2006-NC2 向美国证券交易委员会备案的招股说明书，经纽约联邦储备银行 2008 年的工作论文整理；图 2、图 3 的池子、分层、损失程度、相关性与评级标尺都是本课的教学假设，没有画出任何价格或指数的走势</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="background:var(--ink)"></span>墨黑：评级高的一段、受损概率<br><span class="sw" style="background:var(--pale);border:1.5px solid var(--vio2)"></span>紫色：水位、亏掉的钱、高级层受损的区域<br><span class="sw" style="border-top:2px dashed var(--ink2);border-radius:0;height:0"></span>虚线：每一层的起点<br><span class="sw" style="background:var(--lime)"></span>荧光：抽到的这一个情景</div>
      <div><b>史实与模型</b>开场与图 1 是真实交易：GSAMP Trust 2006-NC2 的资本结构，数字取自招股说明书。图 2、图 3 是教学模型，$1 亿的池子、三层结构、15% 的违约概率、40% 的损失程度和评级标尺都是假设；相关性 ρ 是单因子模型里的简化参数，不代表评级机构当年使用的方法，模型结果也不能拿来推算那笔交易的评级</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
