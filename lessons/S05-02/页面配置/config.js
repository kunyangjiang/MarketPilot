// S05-02 课程页配置：课文之外的部分（开场图解、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S05-02/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成表格视图和静态内容，并与课文里的数字逐项复核
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S05-02', 'data.js'), 'utf8'), box);
const D = box.window.S0502Data;
const must = (name, cond) => { if (!cond) throw new Error('S05-02 数字与课文不符：' + name); };
const p2 = x => x.toFixed(2) + '%', sg = D.sgn;

/* ---- 复核：每个数字都要等于课文和数值核验脚本里的值 ---- */
must('图 1 波动率', D.order.map(k => D.stats(k).sd.toFixed(2)).join() === '30.00,0.00,21.21,25.98');
must('图 1 平均回报', D.order.every(k => Math.abs(D.stats(k).m - 10) < 1e-9));
must('图 2', D.RHO.map(r => D.vol2(r).toFixed(2)).join() === '0.00,10.61,15.00,18.37,21.21,23.72,25.98,28.06,30.00');
const T3 = { 0.1: '30.00,22.25,15.87,13.08,11.42,10.31,9.90', 0.2: '30.00,23.24,18.00,15.87,14.70,13.94,13.68', 0.4: '30.00,25.10,21.63,20.35,19.67,19.26,19.12' };
D.R3.forEach(r => must('图 3 ρ=' + r, D.N.map(n => D.vol3(n, r).toFixed(2)).join() === T3[r]));
must('图 3 下限', D.R3.map(r => D.floor(r).toFixed(2)).join() === '9.49,13.42,18.97');
must('图 3 自己的部分', D.N.map(n => +D.own(n, 0.2).toFixed(1)).join() === '720,360,144,72,36,14.4,7.2' && D.common(0.2).toFixed(0) === '180');
must('图 4', D.vT.toFixed(3) === '4.393' && D.vM.toFixed(3) === '0.623' && D.cT.toFixed(3) === '0.771' && D.cM.toFixed(3) === '0.415');

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const pc = v => sg(v) + '%';
const dot = v => `<i class="dt ${v > 0 ? 'up' : 'dn'}" aria-hidden="true"></i>`;
const ID = { sync: '同步', opp: '反向', indep: '不相干', eight: '八种' };

/* ---------- 开场：伞和墨镜，换成两只股票（形式 D，原创图解） ---------- */
function bar(v, cls) {   // 刻度 −20% 至 +40%，零线在三分之一处
  const z = 100 / 3, w = Math.abs(v) / 60 * 100;
  return `<span class="hv-b ${cls}"><i style="left:${(v >= 0 ? z : z - w).toFixed(2)}%;width:${w.toFixed(2)}%"></i><u></u></span>`;
}
const hvRows = D.scen.opp.rows.map((r, i) => `<div class="hv-y"><p class="hv-yh">${i ? '年景 B' : '年景 A'}</p>
        <div class="hv-l"><span>北岭电池</span>${bar(r[0], r[0] > 0 ? 'up' : 'dn')}<b>${pc(r[0])}</b></div>
        <div class="hv-l"><span>超市股</span>${bar(r[1], r[1] > 0 ? 'up' : 'dn')}<b>${pc(r[1])}</b></div>
        <div class="hv-l sum"><span>各买一半</span>${bar(D.port(r), 'pt')}<b>${pc(D.port(r))}</b></div></div>`).join('\n      ');

/* 图 4：横轴上两端各 5% 的尾部（涂在曲线下面）；宽、窄两个版本 */
function f4svg(narrow) {
  const W = narrow ? 340 : 600, L = narrow ? 10 : 30, R = W - L, H = narrow ? 104 : 112, S = (R - L);
  const X = z => L + (z + 3.6) / 7.2 * S, Y = z => 70 - 54 * Math.exp(-z * z / 2), g = [];
  let c = '';
  for (let i = 0; i <= 120; i++) { const z = -3.6 + i * 7.2 / 120; c += (i ? 'L' : 'M') + X(z).toFixed(1) + ' ' + Y(z).toFixed(1); }
  g.push('<path class="cv" d="' + c + '"/>');
  for (const sgn of [-1, 1]) {
    let d = 'M' + X(sgn * D.Z).toFixed(1) + ' 70';
    for (let i = 0; i <= 30; i++) { const z = sgn * (D.Z + i * (3.6 - D.Z) / 30); d += 'L' + X(z).toFixed(1) + ' ' + Y(z).toFixed(1); }
    g.push('<path class="tl" d="' + d + 'L' + X(sgn * 3.6).toFixed(1) + ' 70Z"/>');
  }
  g.push('<line class="ax" x1="' + L + '" x2="' + R + '" y1="70" y2="70"/>');
  g.push('<text class="lb" x="' + (W / 2) + '" y="92" text-anchor="middle">平静的 90% 的日子</text>');
  const tw = (3.6 - D.Z) / 7.2 * S;
  if (narrow) g.push('<text class="lb s" x="' + L + '" y="92">最动荡的 5%</text><text class="lb s" x="' + R + '" y="92" text-anchor="end">最动荡的 5%</text>');
  else g.push('<text class="lb s" x="' + (L + tw / 2) + '" y="92" text-anchor="middle">最动荡的 5%</text><text class="lb s" x="' + (R - tw / 2) + '" y="92" text-anchor="middle">最动荡的 5%</text><text class="lb s" x="' + L + '" y="108">大跌</text><text class="lb s" x="' + R + '" y="108" text-anchor="end">大涨</text>');
  return '<svg class="' + (narrow ? 'f4n' : 'f4w') + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g.join('') + '</svg>';
}

/* ---------- 图 1：四张年景表 ---------- */
function panel(k, first) {
  const s = D.scen[k], st = D.stats(k);
  const rows = s.rows.map((r, i) => `<tr><td>${i + 1}</td><td class="n">${dot(r[0])}${pc(r[0])}</td><td class="n">${dot(r[1])}${pc(r[1])}</td><td class="n pr" data-s="2">${pc(D.port(r))}</td></tr>`).join('');
  return `<div class="f1-panel${first ? '' : ' idle'}" data-k="${k}" role="tabpanel" aria-labelledby="f1-t-${k}">
    <p class="f1-ph">${s.name}</p>
    <div class="tblw"><table class="bs f1t"><thead><tr><th>年景</th><th>北岭电池</th><th>超市股</th><th data-s="2">组合（两者平均）</th></tr></thead><tbody>${rows}
      <tr class="sm" data-s="3"><td colspan="3">组合的平均回报</td><td class="n">${st.m.toFixed(0)}%</td></tr>
      <tr class="sm vl" data-s="4"><td colspan="3">组合的波动率<small>两只股票单独的波动率都是 ${D.SD}%</small></td><td class="n">${st.sd === 0 ? '0' : p2(st.sd)}</td></tr></tbody></table></div>
    <p class="sr">${s.name}：组合平均回报 10%，波动率 ${st.sd === 0 ? '0' : p2(st.sd)}</p>
  </div>`;
}
const fig1Tabs = D.order.map((k, i) => `<button type="button" role="tab" id="f1-t-${k}" data-k="${k}" aria-selected="${i === 0}" aria-controls="f1-p-${k}" tabindex="${i === 0 ? 0 : -1}">${D.scen[k].name}</button>`).join('');

/* ---------- 图 2、图 3 的表格 ---------- */
const t2 = D.RHO.map(r => `<tr><td class="n">${r === 1 ? '1' : r === -1 ? '−1' : r < 0 ? '−' + Math.abs(r) : r}</td><td class="n">${p2(D.vol2(r))}</td></tr>`).join('');
const t3 = D.R3.map(r => `<tr><td class="n">${r}</td>${D.N.map(n => `<td class="n">${p2(D.vol3(n, r))}</td>`).join('')}<td class="n">${p2(D.floor(r))}</td></tr>`).join('');
const t3b = D.N.map(n => `<td class="n">${+D.own(n, 0.2).toFixed(1)}</td>`).join('');

module.exports = {
  md: path.join(__dirname, '..', 'S05-02 课文 v1 候选.md'),
  n: 2,
  q: '买得再多，为什么风险也降不到零？',
  goal: '能用相关系数解释分散为什么只能降到一个下限，并区分个别风险与市场风险',
  desc: 'MarketPilot S05-02：伞和墨镜的比方，协方差与相关系数，两只股票组合的波动率，持有多少只才够，危机里相关性有没有变，以及为什么分散不掉市场风险。',
  scripts: ['data.js'],
  hero: `    <figure class="hv" aria-labelledby="hv-t">
      <div class="hv-hd"><span id="hv-t">伞和墨镜，换成两只股票</span><span class="hv-no">假设的例子</span></div>
      ${hvRows}
      <p class="hv-ft">单只股票的波动率 <b>${D.SD}%</b>　各买一半，两种年景都是 <b>${pc(10)}</b>：波动率 <b class="z">0</b></p>
    </figure>`,
  credits: `  <p class="credits">开场与课内各图为原创示意；北岭电池、超市股和图中的所有数字都是假设的教学例子，不代表任何真实股票</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>实心：涨<br><span class="sw" style="border-top:3px solid var(--ink)"></span>空心：跌（同时写明正负号）<br><span class="sw" style="border-top:3px dashed var(--ink2)"></span>虚线：单只股票的波动率、下限<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：组合的结果</div>
      <div><b>史实与模型</b>本课四张图都是教学模型，数字是假设的：每只股票每年要么涨 40%，要么跌 20%，波动率 30%；图 3 的相关系数、持有只数也是设定的值。图 4 按一篇联储讨论稿的设定独立重算，不是任何两种真实资产的数据</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">四张年景表</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">每只股票每年涨 40% 或跌 20%，各一半；一半的钱买北岭电池，一半买超市股</p>
  <div class="ctl"><div class="tabs" role="tablist" aria-label="两只股票的关系" id="fig1-tabs">${fig1Tabs}</div></div>
  <div class="pf-stage f1">
    ${D.order.map((k, i) => panel(k, i === 0).replace('role="tabpanel"', 'role="tabpanel" id="f1-p-' + k + '"')).join('\n    ')}
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">每种年景同样可能；涨用实心圆点、跌用空心圆点，数字前也写明正负号。切换页签会回到第 1 步</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">相关系数旋钮</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">北岭电池和超市股各占一半，波动率都是 30%。选一个相关系数</p>
  <div class="ctl"><span class="seg" role="radiogroup" aria-label="相关系数" id="fig2-seg">${D.RHO.map((r, i) => `<button type="button" role="radio" data-k="${i}" aria-checked="${i === 4}">${r < 0 ? '−' + Math.abs(r) : r}</button>`).join('')}</span></div>
  <div class="pf-stage f2">
    <p class="f2-h">组合的波动率 <b id="fig2-v">21.21%</b></p>
    <div class="f2-tr" aria-hidden="true"><i id="fig2-bar"></i><u class="f2-ref"><em>单只股票 30%</em></u></div>
    <p class="f2-n" id="fig2-n" aria-live="polite"></p>
    <p class="f2-m">组合平均回报：10%，不随相关系数变化</p>
  </div>
  <p class="pf-note">组合波动率 = 30% × √[(1 + 相关系数) ÷ 2]；两只股票各占一半。数字是假设的</p>
  <details class="tbl"><summary>表格：九个相关系数</summary><div class="tblw"><table class="bs"><thead><tr><th>相关系数</th><th>组合波动率</th></tr></thead><tbody>${t2}</tbody></table></div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">越买越多</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">每只股票波动率 30%，等额持有，任意两只的相关系数相同</p>
  <div class="ctl"><span class="k3">两两相关系数</span><span class="seg" role="radiogroup" aria-label="两两相关系数" id="fig3-r">${D.R3.map(r => `<button type="button" role="radio" data-k="${r}" aria-checked="${r === 0.2}">${r}</button>`).join('')}</span></div>
  <div class="ctl"><span class="k3">持有只数</span><span class="seg" role="radiogroup" aria-label="持有只数" id="fig3-n">${D.N.map(n => `<button type="button" role="radio" data-k="${n}" aria-checked="${n === 1}">${n}</button>`).join('')}</span></div>
  <div class="pf-stage f3">
    <p class="f3-h">组合的波动率 <b id="fig3-v">30.00%</b><span class="f3-fl" id="fig3-fl"></span></p>
    <div class="f3-tr" aria-hidden="true"><i class="co" id="fig3-co"></i><i class="ow" id="fig3-ow"></i><u class="f3-line" id="fig3-line"><em>下限</em></u></div>
    <dl class="f3-d">
      <div><dt><span class="k co"></span>共同的部分（分散不掉）</dt><dd id="fig3-dc"></dd></div>
      <div><dt><span class="k ow"></span>自己的部分（越买越少）</dt><dd id="fig3-do"></dd></div>
      <div><dt>方差合计</dt><dd id="fig3-dt"></dd></div>
    </dl>
    <p class="f3-n" id="fig3-out" aria-live="polite"></p>
  </div>
  <p class="pf-note">组合方差 = 900 ×［1 ÷ N +（1 − 1 ÷ N）× 相关系数］；柱的长度是方差，单只股票的方差 900 占满整根；虚线是下限，下限 = 30% × √相关系数。数字是假设的</p>
  <details class="tbl"><summary>表格：组合波动率</summary><div class="tblw"><table class="bs"><thead><tr><th>相关系数</th>${D.N.map(n => `<th>${n} 只</th>`).join('')}<th>下限</th></tr></thead><tbody>${t3}</tbody></table>
  <table class="bs" style="margin-top:12px"><caption>相关系数 0.2 时方差的两段：共同的部分恒为 180</caption><thead><tr><th>持有只数</th>${D.N.map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody><tr><td>自己的部分</td>${t3b}</tr></tbody></table></div></details>
</figure>`,
    4: `<figure class="pf" id="fig4" aria-labelledby="fig4-t">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">挑出来的相关系数</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">假设两种资产的真实相关系数始终是 0.5，回报服从正态分布</p>
  <div class="pf-stage f4">
    <p class="f4-h">横轴：资产甲每天的涨跌</p>
    ${f4svg(false)}${f4svg(true)}
    <div class="f4-bx" data-s="2">
      <div class="b hi"><p>最动荡的 10% 的日子</p><b>${D.cT.toFixed(3)}</b><small>两端各 5%；条件方差 ${D.vT.toFixed(3)}</small></div>
      <div class="b"><p>其余 90% 的日子</p><b>${D.cM.toFixed(3)}</b><small>条件方差 ${D.vM.toFixed(3)}</small></div>
      <div class="b all"><p>全部日子</p><b>${D.RHO4}</b><small>真实的相关系数，没有变过</small></div>
    </div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">只画坐标轴和分组，不画模拟的点。数字按联储一篇讨论稿的设定独立重算，是教学模型，不是任何两种真实资产的数据</p>
  <details class="tbl"><summary>表格：三堆日子的相关系数</summary><div class="tblw"><table class="bs"><thead><tr><th>日子</th><th>算出的相关系数</th></tr></thead><tbody>
    <tr><td>最动荡的 10%（|z| &gt; 1.6449）</td><td class="n">${D.cT.toFixed(3)}</td></tr>
    <tr><td>其余 90%</td><td class="n">${D.cM.toFixed(3)}</td></tr>
    <tr><td>全部日子</td><td class="n">${D.RHO4}</td></tr>
  </tbody></table></div></details>
</figure>`
  }
};
