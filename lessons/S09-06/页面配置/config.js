// S09-06 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S09-06/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、图 1、图 3 和图 2 的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S09-06', 'data.js'), 'utf8'), box);
const D = box.window.S0906Data, fmt = D.fmt;
const R = D.NETS.ring.Y, C = D.NETS.comp.Y;

/* ---------- 开场：形式 B，文字排版。把开场那道题排成一张题卡 ---------- */
const eA = 5, eB = 7;
const hero = `    <figure class="tq" aria-labelledby="tq-t">
      <div class="tq-hd"><span id="tq-t">先做一道题</span><span class="tq-k">数字为本课假设 · 亿美元</span></div>
      <p class="tq-set">甲、乙、丙三家一样大，每家借出 ${D.Y}、借入 ${D.Y}，收支相抵后各剩 <b>${D.BUF}</b></p>
      <ol class="tq-nets">
        <li><b>环形</b><span><i class="nw">甲→乙→丙→甲</i><br>各 ${fmt(R[0][1])}</span></li>
        <li><b>完全连接</b><span>每家欠另两家<br>各 ${fmt(C[0][1])}</span></li>
        <li><b>互不往来</b><span>三家之间<br>没有借贷</span></li>
      </ol>
      <div class="tq-shock">
        <p class="tq-l">甲的投资本该收回 ${D.A}，只收回</p>
        <div class="tq-alt">
          <p class="tq-n"><b>${D.A - eA}</b><small>少收 ${eA}</small></p>
          <p class="tq-or">还是</p>
          <p class="tq-n"><b>${D.A - eB}</b><small>少收 ${eB}</small></p>
        </div>
      </div>
      <p class="tq-q">哪一种借法下，倒下的机构最少？</p>
    </figure>`;

/* ---------- 图 1：三种借法（静态） ---------- */
const P1 = { pos: [[110, 34], [186, 158], [34, 158]], r: 22, bend: 9, lofs: 11, fs: 12, cw: 7.4 };
const mini = (k, i) => `<div class="f1-net"><p class="f1-h">${D.NETS[k].name}</p>
      <svg viewBox="0 0 220 190" aria-hidden="true">${D.netSvg(D.NETS[k].Y, Object.assign({ id: 'f1n' + i, label: (a, b) => fmt(D.NETS[k].Y[a][b]) }, P1))}${k === 'iso' ? '<text class="none" x="110" y="122" text-anchor="middle">没有借贷</text>' : ''}</svg></div>`;
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">三种借法</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">箭头从欠钱的一方指向被欠的一方，数字是欠款，单位亿美元</p>
  <div class="pf-stage f1">
    ${D.NET_KEYS.map(mini).join('\n    ')}
  </div>
  <p class="f1-say">三家一样大；被冲击的只有甲</p>
  <p class="sr">环形：甲欠乙 ${fmt(R[0][1])}，乙欠丙 ${fmt(R[1][2])}，丙欠甲 ${fmt(R[2][0])}。完全连接：每家欠另外两家各 ${fmt(C[0][1])}。互不往来：三家之间没有借贷</p>
</figure>`;

/* ---------- 图 2：在这个模型里，三家机构怎样付款（交互，画面由 lesson.js 画） ---------- */
const seg = (k, lab, vals, v0, f) => `<div class="sg"><span class="sgl" id="fig2-${k}-l">${lab}</span><span class="seg" role="group" aria-labelledby="fig2-${k}-l" data-k="${k}">${vals.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === v0}">${f(v)}</button>`).join('')}</span></div>`;
const ruleLab = s => (s ? '优先于同业' : '与同业按比例分');
const cell = (r, i) => `${fmt(r.rep[i].inter)} / ${fmt(r.rep[i].outside)}`;
const tbl2 = s => `<table class="bs"><thead><tr><th>借法</th><th>甲少收</th><th>甲</th><th>乙</th><th>丙</th><th>违约</th><th>外部少拿</th></tr></thead><tbody>
    ${D.NET_KEYS.filter(k => s || k !== 'iso').map(k => D.SHOCKS.map((e, n) => { const r = D.at(k, e, s);
      return `<tr${n === 0 ? ' class="grp"' : ''}><td>${n === 0 ? D.NETS[k].name : ''}</td><td class="n">${e}</td><td class="n">${cell(r, 0)}</td><td class="n">${cell(r, 1)}</td><td class="n">${cell(r, 2)}</td><td>${r.who || '无'}</td><td class="n">${fmt(r.loss)}</td></tr>`; }).join('\n    ')).join('\n    ')}
  </tbody></table>`;
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">在这个模型里，三家机构怎样付款</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选借法、甲少收多少和外部债务的位置，看三家怎样付款，单位亿美元</p>
  <p class="f2-as"><b>在这个模型中</b>三家一样大；冲击只打在甲的投资收入上；一天之内同时结清；没有甩卖，没有挤兑，没有人临时撤回借款</p>
  <div class="ctl f2-ctl">
    ${seg('net', '借法', D.NET_KEYS, D.NET_DEF, k => D.NETS[k].name)}
    ${seg('e', '甲少收', D.SHOCKS, D.E_DEF, String)}
    ${seg('s', '外部债务', ['1', '0'], '1', v => ruleLab(v === '1'))}
  </div>
  <div class="pf-stage f2">
    <div class="f2-net"><svg id="fig2-net" viewBox="0 0 340 300" aria-hidden="true"></svg></div>
    <div class="f2-st">
      <p class="f2-h">违约家数随甲少收的变化</p>
      <svg id="fig2-st" viewBox="0 0 340 236" aria-hidden="true"></svg>
      <ul class="f2-lg" aria-hidden="true"><li><i class="lr"></i>环形</li><li><i class="lc"></i>完全连接</li><li><i class="lp"></i>当前选择</li></ul>
    </div>
  </div>
  <dl class="outs">
    <div><dt>违约家数</dt><dd id="fig2-d">—</dd></div>
    <div><dt>外部债权人一共少拿</dt><dd id="fig2-l">—</dd></div>
  </dl>
  <p class="verdict" id="fig2-say" aria-live="polite"></p>
  <details class="tbl"><summary>表格：外部债务优先于同业时</summary><div class="tblw">${tbl2(true)}</div></details>
  <details class="tbl"><summary>表格：外部债务与同业按比例分时</summary><div class="tblw">${tbl2(false)}</div></details>
  <p class="pf-note">箭头上是同业欠款的「实付 / 应付」，圆点旁是外部债权人的「实付 / 应得 ${D.V}」。表格里的格子是这家机构的「同业实付 / 外部实付」。互不往来没有同业债权人，两种规则结果相同，第二张表不重复</p>
</figure>`;

/* ---------- 图 3：两条不同的路（静态示意） ---------- */
const node = (x, y, n, c) => `<circle class="nd ${c || ''}" cx="${x}" cy="${y}" r="24"/><text class="nn ${c || ''}" x="${x}" y="${y + 6}" text-anchor="middle">${n}</text>`;
const mk = id => `<defs><marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 Z" class="ah"/></marker></defs>`;
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">两条不同的路</span><span class="kind model">示意</span></figcaption>
  <p class="pf-desc">左边靠借贷传过去，右边靠拿着同样的东西传过去</p>
  <div class="pf-stage f3">
    <div class="f3-p">
      <p class="f3-h">直接敞口</p>
      <svg viewBox="0 0 300 170" aria-hidden="true">${mk('f3a')}
        <path class="ed" d="M84,70 L212,70" marker-end="url(#f3a)"/>
        <text class="el" x="148" y="58" text-anchor="middle">借款</text>
        <text class="el hurt" x="148" y="96" text-anchor="middle">甲少还</text>
        ${node(56, 70, '甲', 'hit')}${node(244, 70, '乙', 'hurt')}
        <text class="ns" x="56" y="118" text-anchor="middle">出了事</text>
        <text class="ns hurt" x="244" y="118" text-anchor="middle">账受损</text>
      </svg>
      <p class="f3-say">要有借贷，才传得过去</p>
    </div>
    <div class="f3-p">
      <p class="f3-h">共同资产</p>
      <svg viewBox="0 0 300 170" aria-hidden="true">${mk('f3b')}
        <path class="nolink" d="M80,40 L220,40"/>
        <text class="ns" x="150" y="32" text-anchor="middle">没有借贷</text>
        <path class="ed" d="M66,62 L112,108" marker-end="url(#f3b)"/>
        <path class="ed hurt" d="M188,108 L234,62" marker-end="url(#f3b)"/>
        <rect class="bx" x="80" y="112" width="140" height="50" rx="8"/>
        <text class="bt" x="150" y="133" text-anchor="middle">同一种债券的市价</text>
        <text class="bt hurt" x="150" y="152" text-anchor="middle">② 下跌</text>
        <text class="st" x="76" y="132" text-anchor="end">① 甲卖出</text>
        <text class="st hurt" x="224" y="132" text-anchor="start">③ 丙受损</text>
        ${node(48, 40, '甲', 'hit')}${node(252, 40, '丙', 'hurt')}
      </svg>
      <p class="f3-say">不用有借贷，只要拿着同样的东西</p>
    </div>
  </div>
  <p class="sr">左栏直接敞口：甲借了乙的钱，甲少还，乙的账受损。右栏共同资产：甲和丙之间没有借贷，两家都持有同一种债券；甲卖出，市价下跌，丙按新价格记账，账受损</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S09-06 课文 v1 候选.md'),
  n: 6,
  q: '关联结构在什么条件下吸收冲击，在什么条件下传播冲击？',
  goal: '能用三家机构的手算例子说明损失如何传递，并说明「小冲击时更稳、大冲击时更险」是特定模型在特定条件下的结果',
  desc: 'MarketPilot S09-06：甲、乙、丙三家机构，三种借法，甲少收 5 和少收 7 时谁会倒下。环形一级一级传、完全连接在冲击越过缓冲合计时突然翻转；这个「稳健而脆弱」的结论在什么假设下成立；真实同业网络的模拟发现了什么；不借钱也会被共同资产和融资挤兑拖下水；中央对手方把风险搬到了哪里。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图为原创排版与示意，没有使用照片或任何价格、指数序列；甲、乙、丙的账面与冲击都是本课的教学假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:2.5px solid var(--ink)"></span>实线箭头：欠款付清<br><span class="sw" style="border-top:2.5px dashed var(--vio2)"></span>紫色虚线：少付<br><span class="sw" style="width:12px;height:12px;border-radius:50%;background:var(--vio)"></span>紫色圆点：违约</div>
      <div><b>史实与模型</b>甲、乙、丙和所有数字都是本课假设，单位亿美元。图 2 照阿西莫格鲁、奥兹达格拉尔与塔赫巴兹-萨利希 2015 年的模型缩成三家，结论只在模型的假设下成立；互不往来是参照，不在论文的比较范围里。图 3 是示意，不对应具体事件</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
