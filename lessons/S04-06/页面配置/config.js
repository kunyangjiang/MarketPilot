// S04-06 课程页配置：课文之外的部分（开场、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S04-06/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S04-06', 'data.js'), 'utf8'), box);
const D = box.window.S0406Data, f2 = D.f2, usd = D.usd, pc = D.pc, pcs = D.pcs;
const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const vA = D.value(D.A), vM = D.value(D.MID), vB = D.value(D.B);

/* 图 1 的一行输入 */
const IN = [['g', '前 5 年增长率'], ['m', '税后利润率'], ['r', '折现率'], ['gt', '终值增长率']];
function f1Rows() {
  return IN.map(([k, n], i) => `<div class="f1-row" data-s="${i + 2}"><p class="f1-a"><b>${pcs(D.A[k])}</b><span>${D.REASON.A[k]}</span></p>
      <p class="f1-in">${n}</p>
      <p class="f1-b"><b>${pcs(D.B[k])}</b><span>${D.REASON.B[k]}</span></p></div>`).join('\n      ');
}
function fig1() {
  return `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">同一家公司，两份假设</span><span class="kind model">假设的例子</span></figcaption>
  <p class="pf-desc">甲和乙拿到的事实一模一样，只在四个输入上各差一点</p>
  <div class="pf-stage f1">
    <div class="f1-head"><p class="f1-hd a">分析师甲</p><p class="f1-hd c">两人都同意的事实</p><p class="f1-hd b">分析师乙</p></div>
    <div class="f1-body">
      <div class="f1-fact" data-s="1"><p>今年收入 $100 亿</p><p>没有借债，共 5 亿股</p><p>新投资的回报率 15%</p></div>
      <div class="f1-rows">
      ${f1Rows()}
      </div>
    </div>
    <div class="f1-res" data-s="6">
      <div class="a"><p class="v">${usd(vA.ps)}</p><p class="s">每股价值 · 市盈率 ${vA.pe.toFixed(1)} 倍</p></div>
      <div class="c"><p class="s">甲是乙的两倍多</p></div>
      <div class="b"><p class="v">${usd(vB.ps)}</p><p class="s">每股价值 · 市盈率 ${vB.pe.toFixed(1)} 倍</p></div>
    </div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：甲、中间情景、乙</summary><div class="tblw">${scenTable()}</div></details>
  <p class="pf-note">教学模型：新投资回报率 15%，5 亿股；所有数字都是假设</p>
</figure>`;
}
function scenTable() {
  const row = (t, f) => `<tr><td>${t}</td><td class="n">${f(D.A, vA)}</td><td class="n">${f(D.MID, vM)}</td><td class="n">${f(D.B, vB)}</td></tr>`;
  return `<table class="bs"><thead><tr><th></th><th>分析师甲</th><th>中间情景</th><th>分析师乙</th></tr></thead><tbody>
    ${row('前 5 年增长率', s => pcs(s.g))}${row('税后利润率', s => pcs(s.m))}${row('折现率', s => pcs(s.r))}${row('终值增长率', s => pcs(s.gt))}
    ${row('公司价值（亿美元）', (s, v) => f2(v.v))}${row('每股价值', (s, v) => usd(v.ps))}${row('终值占比', (s, v) => pc(v.share))}${row('按明年利润算的市盈率', (s, v) => v.pe.toFixed(1) + ' 倍')}
  </tbody></table>`;
}

/* 图 2：估值调节台 */
const grp = (k, name, vals, def) => `<div class="f2-g"><span class="f2-gl" id="fig2-${k}-l">${name}</span><span class="seg" role="radiogroup" aria-labelledby="fig2-${k}-l" id="fig2-${k}">${vals.map(v => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === def}" tabindex="${v === def ? 0 : -1}">${pcs(v)}</button>`).join('')}</span></div>`;
const sens = [['折现率', 'r', 0.08], ['税后利润率', 'm', 0.12], ['终值增长率', 'gt', 0.035], ['前 5 年增长率', 'g', 0.085]];
function sensTable() {
  const one = { r: 0.08, m: 0.12, gt: 0.035, g: 0.085 };
  const rows = [['折现率', 'r', '9% → 8%'], ['税后利润率', 'm', '11% → 12%'], ['终值增长率', 'gt', '2.5% → 3.5%'], ['前 5 年增长率', 'g', '7.5% → 8.5%']].map(([n, k, how]) => {
    const p = D.value({ ...D.MID, [k]: one[k] }).ps;
    return `<tr><td>${n}</td><td>${how}</td><td class="n">${usd(p)}</td><td class="n">+${pc(p / vM.ps - 1)}</td></tr>`;
  }).join('');
  return `<table class="bs"><caption>只动一个数，朝更乐观的方向挪一格</caption><thead><tr><th>只动这一个数</th><th>怎样动</th><th>每股价值</th><th>变化</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function fig2() {
  return `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">估值调节台</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">自己调四个数，看每股价值、终值占比和市盈率怎样变</p>
  <div class="ctl"><span class="seg" role="group" aria-label="一键切换情景" id="fig2-pre"><button type="button" data-p="A" aria-pressed="false">分析师甲</button><button type="button" data-p="MID" aria-pressed="true">中间情景</button><button type="button" data-p="B" aria-pressed="false">分析师乙</button></span></div>
  <div class="f2-gs">
    ${grp('g', '前 5 年增长率', D.G, D.MID.g)}
    ${grp('m', '税后利润率', D.M, D.MID.m)}
    ${grp('r', '折现率', D.R, D.MID.r)}
    ${grp('gt', '终值增长率', D.GT, D.MID.gt)}
  </div>
  <div class="pf-stage f2">
    <dl class="outs">
      <div class="big"><dt>每股价值</dt><dd id="fig2-ps"></dd></div>
      <div><dt>终值占比</dt><dd id="fig2-sh"></dd></div>
      <div><dt>市盈率（明年利润）</dt><dd id="fig2-pe"></dd></div>
      <div><dt>公司价值</dt><dd id="fig2-v"></dd></div>
    </dl>
    <div class="f2-bar" aria-hidden="true"><i class="p5" id="fig2-b1"></i><i class="tv" id="fig2-b2"></i></div>
    <p class="f2-key" aria-hidden="true"><span class="k-p5"></span>前 5 年<span class="k-tv"></span>终值</p>
  </div>
  <p class="verdict" id="fig2-st" aria-live="polite"></p>
  <details class="tbl"><summary>表格：三种情景与只动一个数</summary><div class="tblw">${scenTable()}${sensTable()}</div></details>
  <p class="pf-note">教学模型，所有数字都是假设：新投资回报率固定 15%，5 亿股；条长按全部 625 种组合里最大的公司价值（约 ${Math.round(D.MAXV)} 亿美元）画</p>
</figure>`;
}

/* 图 3：龙卷风图（分步） */
function tornTable() {
  const rows = D.TORNADO.map(t => `<tr><td>${t.name}（${pcs(t.loV)} / ${pcs(t.hiV)}）</td><td class="n">${usd(t.lo)}</td><td class="n">${usd(t.hi)}</td><td class="n">${usd(t.span)}</td></tr>`).join('');
  return `<table class="bs"><thead><tr><th>只动这一个数</th><th>用乙的值</th><th>用甲的值</th><th>两端相差</th></tr></thead><tbody>${rows}<tr class="tot"><td>四个数一起动</td><td class="n">${usd(D.ALL.lo)}</td><td class="n">${usd(D.ALL.hi)}</td><td class="n">${usd(D.ALL.hi - D.ALL.lo)}</td></tr></tbody></table>`;
}
function fig3() {
  return `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">一次只动一个数</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">其他三个数留在中间情景，每个数分别取乙的值和甲的值；竖线是中间情景的 ${usd(D.MIDPS)}</p>
  <div class="pf-stage f3">
    <svg class="f3w" id="fig3-w" viewBox="0 0 640 350" aria-hidden="true"></svg>
    <svg class="f3n" id="fig3-n" viewBox="0 0 340 440" aria-hidden="true"></svg>
    <p class="f3-key" aria-hidden="true"><span class="k-lo"></span>用乙的值<span class="k-hi"></span>用甲的值<span class="k-mid"></span>中间情景</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：用乙的值与用甲的值</summary><div class="tblw">${tornTable()}</div></details>
  <p class="pf-note">教学模型；横条越长，说明在这两位分析师的分歧之下，这个输入越能改变价值</p>
</figure>`;
}

/* 图 4：戴尔评估案的四个数（分步数轴） */
function fig4() {
  const rows = D.DELL.map(d => `<tr><td>${d.t}</td><td class="n">${usd(d.p)}</td><td>${d.note}</td></tr>`).join('');
  return `<figure class="pf" id="fig4" aria-labelledby="fig4-t">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">一家公司，四个数</span><span class="kind">史实 · 判决书</span></figcaption>
  <p class="pf-desc">戴尔评估案：每股价格，单位美元</p>
  <div class="pf-stage f4">
    <svg class="f4w" id="fig4-w" viewBox="0 0 640 230" aria-hidden="true"></svg>
    <svg class="f4n" id="fig4-n" viewBox="0 0 340 400" aria-hidden="true"></svg>
    <p class="f4-gap" id="fig4-gap" hidden>括号里是约 17.65 亿股乘以每股的差额。2017 年 12 月，特拉华州最高法院部分推翻了这份判定，发回重审</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：判决书里的四个数</summary><div class="tblw"><table class="bs"><thead><tr><th>什么</th><th>每股</th><th>说明</th></tr></thead><tbody>${rows}</tbody></table></div></details>
  <p class="pf-note">数据：特拉华州衡平法院 2016 年 5 月 31 日判决书（In re Appraisal of Dell Inc.）；只用判决书里的数，不画股价走势</p>
</figure>`;
}

module.exports = {
  md: path.join(__dirname, '..', 'S04-06 课文 v1 候选.md'),
  n: 6,
  q: '估值分歧是怎样产生的，又怎样变成交易？',
  goal: '能找出一份估值里最敏感的几个输入，并说明估值分歧是交易的来源之一而不是唯一来源',
  desc: 'MarketPilot S04-06：2016 年戴尔评估案里，两位专家用同一种方法给同一家公司估出每股 $28.61 与 $12.68。四个输入各差一点怎样叠成一倍的差距，哪几个数最敏感，以及为什么不是每一笔交易都来自估值分歧。',
  scripts: ['data.js'],
  hero: `    <figure class="crt" aria-labelledby="crt-t">
      <p class="crt-k" id="crt-t">特拉华州衡平法院 · 2016 年 5 月 31 日<br>In re Appraisal of Dell Inc.</p>
      <p class="crt-q">同一种方法，同一家公司，同一天</p>
      <dl class="crt-n">
        <div><dt>股东一方的专家</dt><dd>$28.61</dd></div>
        <div class="lo"><dt>公司一方的专家</dt><dd>$12.68</dd></div>
      </dl>
      <p class="crt-d">每股相差 126%，合计约 <b>280 亿美元</b></p>
      <figcaption class="crt-src">合并价 $13.75 · 法院判定 $17.62 · 数字取自判决书</figcaption>
    </figure>`,
  credits: `  <p class="credits"><b>数据</b> 特拉华州衡平法院 In re Appraisal of Dell Inc.（2016 年 5 月 31 日）与特拉华州最高法院 Dell, Inc. v. Magnetar（2017 年 12 月 14 日）的判决书，均为法院公开文书 · 假设的公司与两位分析师是教学例子 · 开场与图均为原创排版</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：甲、中间情景<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：乙、终值或压力<br><span class="sw" style="border-top:3px dashed var(--ink2)"></span>虚线：中间情景的 ${usd(D.MIDPS)}<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>图 1 至图 3 里的公司、甲和乙都是假设的，新投资回报率 15%、5 亿股也是为演示设的。开场和图 4 的数字来自戴尔评估案的判决书；判决书里的税、现金等分歧，不在这个简化模型里</div>`,
  figs: { 1: fig1(), 2: fig2(), 3: fig3(), 4: fig4() }
};
