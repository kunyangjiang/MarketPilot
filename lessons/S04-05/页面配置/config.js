// S04-05 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S04-05/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场图和各表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S04-05', 'data.js'), 'utf8'), box);
const D = box.window.S0405Data, Y = D.Y, yi = D.yi, pc = D.pc;
const m2 = x => '$' + x.toFixed(2);

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* 开场：原创教学图（形式 D）。同样明年赚 1 亿，四个价格；条长由模型直接算出 */
function hero() {
  const rows = [
    { t: 'A', s: '不再投资，利润全部分掉', v: D.value(0, 0) },
    { t: 'B', s: '再投资一半，新投资赚 15%', v: D.value(0.5, 0.15), hi: true },
    { t: 'B', s: '再投资一半，新投资赚 10%', v: D.value(0.5, 0.10) },
    { t: 'B', s: '再投资一半，新投资赚 5%', v: D.value(0.5, 0.05), lo: true }
  ];
  const max = 20;
  return `    <figure class="same" aria-labelledby="same-t">
      <p class="same-k" id="same-t">明年都赚 <b>1 亿美元</b>，值多少</p>
      <ol class="same-r">
${rows.map(r => `        <li${r.hi ? ' class="hi"' : r.lo ? ' class="lo"' : ''}><span class="same-n"><b>${r.t}</b>${r.s}</span><span class="same-b"><i style="width:${(r.v / max * 100).toFixed(1)}%"></i></span><span class="same-v">${yi(r.v)}<small>亿</small></span></li>`).join('\n')}
      </ol>
      <p class="same-x">虚线：价值 10 亿，即不增长的 A</p>
      <figcaption class="same-src">教学模型 · 折现率 10% · 没有借债，不考虑税</figcaption>
    </figure>`;
}

/* 图 1 的表格视图 */
function tbl1() {
  const head = '<tr><th>再投资率 \\ 投资回报率</th>' + D.ROIS.map(r => `<th>${pc(r)}</th>`).join('') + '</tr>';
  const body = D.BS.map(b => `<tr><td>${pc(b)}</td>${D.ROIS.map(r => `<td class="n">${yi(D.value(b, r))}</td>`).join('')}</tr>`).join('');
  const all = D.BS.filter(b => b > 0).flatMap(b => D.ROIS.map(r => `<tr><td>${pc(b)}</td><td>${pc(r)}</td><td class="n">${pc(D.g(b, r))}</td><td class="n">${yi(D.value(b, r))}</td><td class="n">${yi(D.pvgo(b, r))}</td><td class="n">${yi(D.pe(b, r))} 倍</td><td class="n">第 ${D.cross(b, r)} 年</td></tr>`)).join('');
  return `<table class="bs"><caption>价值（亿美元，折现率 10%）</caption><thead>${head}</thead><tbody>${body}</tbody></table>
    <table class="bs"><caption>各组合的读数（再投资率为 0 时，B 就是 A：价值 10 亿、市盈率 10 倍）</caption><thead><tr><th>再投资率</th><th>投资回报率</th><th>g</th><th>价值（亿）</th><th>增长机会（亿）</th><th>市盈率</th><th>B 第一次不少于 A</th></tr></thead><tbody>${all}</tbody></table>`;
}
const seg = (id, lab, vals, def, key) => `<div class="f1-ctl"><span class="f1-cl" id="${id}-l">${lab}</span><span class="seg" role="group" aria-labelledby="${id}-l" id="${id}">${vals.map(v => `<button type="button" data-${key}="${v}" aria-pressed="${v === def}">${pc(v)}</button>`).join('')}</span></div>`;

module.exports = {
  md: path.join(__dirname, '..', 'S04-05 课文 v1 候选.md'),
  n: 5,
  q: '利润、自由现金流和增长，哪一个决定了公司值多少？',
  goal: '能解释为什么增长只有在回报高于资本成本时才创造价值，并说明市盈率与增长率、折现率的关系',
  desc: 'MarketPilot S04-05：同样赚 1 亿，公司可以值 6.67 亿，也可以值 20 亿。自由现金流、再投资与增长率，增长什么时候创造价值，市盈率在说什么，好公司为什么不等于好价格，以及回购怎样抬高每股收益却不抬高价值。',
  scripts: ['data.js'],
  hero: hero(),
  credits: `  <p class="credits"><b>说明</b> 开场与图均为原创示意，所有数字来自课文里写明假设的教学模型，不代表任何真实公司 · Ritter（2005）的统计量只在正文中以文字引用</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>实线：B 公司<br><span class="sw" style="border-top:3px dashed var(--ink2)"></span>虚线：A 公司（不增长）<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：价值低于 A、被划掉的错觉<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步、交叉的那一年</div>
      <div><b>史实与模型</b>A、B 两家公司和回购的那家公司都是假设的，1 亿利润、10% 的折现率、15% 的投资回报率都是为演示设的。正文里只有 SEC 对自由现金流的说明和 Ritter 2005 年的研究是真实的</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">同样赚 1 亿：再投资多少、赚回多少</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选 B 的再投资率和新投资的回报率，看它每年分给股东的现金和 A 谁先谁后</p>
  ${seg('fig1-b', '再投资率', D.BS, D.B0, 'b')}
  ${seg('fig1-r', '投资回报率', D.ROIS, D.ROI0, 'r')}
  <div class="pf-stage f1">
    <div class="f1-plot">
      <svg class="f1w" id="fig1-w" viewBox="0 0 640 300" aria-hidden="true"></svg>
      <svg class="f1n" id="fig1-n" viewBox="0 0 340 250" aria-hidden="true"></svg>
      <p class="f1-key" aria-hidden="true"><span class="k-b"></span>B 每年的自由现金流<span class="k-a"></span>A：每年 1 亿</p>
    </div>
    <dl class="f1-outs" id="fig1-outs">
      <div><dt>增长率 g</dt><dd id="fig1-g"></dd></div>
      <div><dt>B 的价值</dt><dd id="fig1-v"></dd></div>
      <div><dt>增长机会的现值</dt><dd id="fig1-p"></dd></div>
      <div><dt>市盈率（明年利润）</dt><dd id="fig1-pe"></dd></div>
      <div class="x"><dt>B 什么时候追上 A</dt><dd id="fig1-x"></dd></div>
    </dl>
  </div>
  <p class="verdict" id="fig1-st" aria-live="polite"></p>
  <details class="tbl"><summary>表格：九种组合</summary><div class="tblw">
    ${tbl1()}
  </div></details>
  <p class="pf-note">教学模型：明年利润 1 亿美元，折现率 10%，再投资率和投资回报率永远不变；A 的价值 10 亿</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">回购前后的一股</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">假设：无税，现金按面额计价，按每股价值回购</p>
  <div class="pf-stage f2">
    <div class="f2-bars" aria-hidden="true">
      <div class="f2-col real">
        <p class="f2-top" id="fig2-tot"></p>
        <div class="f2-bar"><div class="sg cash" id="fig2-cash"><span></span></div><div class="sg biz" id="fig2-biz"><span></span></div></div>
        <p class="f2-lab">一股</p>
      </div>
      <div class="f2-col ghost" id="fig2-gh">
        <p class="f2-top">约 $${Math.round(Y.ghost)}</p>
        <div class="f2-bar"><div class="sg gh"><span>如果仍按 ${Y.pe0.toFixed(1)} 倍市盈率</span></div></div>
        <p class="f2-lab">错觉</p>
      </div>
    </div>
    <dl class="f2-nums">
      <div data-k="n"><dt>股数</dt><dd id="fig2-n"></dd></div>
      <div data-k="eps"><dt>每股收益</dt><dd id="fig2-eps"></dd></div>
      <div data-k="pe"><dt>市盈率</dt><dd id="fig2-pe"></dd></div>
      <div data-k="v"><dt>每股价值</dt><dd id="fig2-v"></dd></div>
    </dl>
  </div>
  <p class="f2-aside" id="fig2-aside"></p>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：回购前后</summary><div class="tblw"><table class="bs"><thead><tr><th></th><th>回购前</th><th>回购后</th></tr></thead><tbody>
    <tr><td>股数</td><td class="n">${D.N0.toLocaleString('en-US')} 万</td><td class="n">${Y.n1.toLocaleString('en-US')} 万</td></tr>
    <tr><td>利润</td><td class="n">${Y.e0} 亿</td><td class="n">${D.E1} 亿</td></tr>
    <tr><td>每股里的生意</td><td class="n">${m2(Y.biz)}</td><td class="n">$${Y.v1}</td></tr>
    <tr><td>每股里的现金</td><td class="n">${m2(Y.cash)}</td><td class="n">0</td></tr>
    <tr><td>每股价值</td><td class="n">$${D.P0}</td><td class="n">$${Y.v1}</td></tr>
    <tr><td>每股收益</td><td class="n">${m2(Y.eps0)}</td><td class="n">${m2(Y.eps1)}</td></tr>
    <tr><td>市盈率</td><td class="n">约 ${Y.pe0.toFixed(1)} 倍</td><td class="n">${Y.pe1} 倍</td></tr>
  </tbody></table></div></details>
</figure>`
  }
};
