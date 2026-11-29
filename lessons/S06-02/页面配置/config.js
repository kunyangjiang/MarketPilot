// S06-02 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S06-02/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件生成表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S06-02', 'data.js'), 'utf8'), box);
const D = box.window.S0602Data, F2 = D.F2, F3 = D.F3, F4 = D.F4, n1 = D.n1;
const sg = v => (v > 0 ? '+' : v < 0 ? '−' : '') + n1(Math.abs(v)) + '%';

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const stepParts = '<div class="pf-now" aria-live="polite"></div>\n  ' + ctrl + '\n  <ol class="pf-steps"></ol>';

/* 图 1：三层嵌套 */
const RINGS = [
  { k: 3, n: '强式', t: '全部信息，包括独占的信息', s: '连掌握内部消息的人也没有优势', j: '找到两个例外：交易所专营商、公司内部人' },
  { k: 2, n: '半强式', t: '所有明显公开的信息：盈利公告、分拆、新股发行……', s: '读公开的消息，也赚不到超出正常的回报', j: '大体支持' },
  { k: 1, n: '弱式', t: '过去的价格和回报', s: '光看走势图，赚不到超出正常的回报', j: '证据最多，大体支持' }
];
const ring = (i) => {
  const r = RINGS[i];
  const head = `<div class="ring-h" data-s="${r.k}"><span class="rn">${r.n}</span><b>${r.t}</b><small>${r.s}</small><em class="ring-j" data-s="4">法马 1970 年的判断：${r.j}</em></div>`;
  return `<div class="ring r${r.k}">${head}${i < RINGS.length - 1 ? ring(i + 1) : ''}</div>`;
};

/* 图 2：一个情形的两行条 */
const seg = (w, c, t) => `<span class="sg ${c}" style="width:${(w / F2.MAX * 100).toFixed(2)}%"><i>${t}</i></span>`;
function scenario(m) {
  const capm = m === 'capm';
  const normal = capm ? F2.capm : F2.two;
  const parts = seg(F2.rf, 'rf', `无风险 ${F2.rf}%`) + seg(F2.bm * F2.mkt, 'mk', `市场 ${F2.bm * F2.mkt}%`) + (capm ? '' : seg(F2.valPart, 'va', `价值 ${n1(F2.valPart)}%`));
  const a = capm ? F2.aCapm : F2.aTwo;
  return `<div class="f2-sc" data-m="${m}" hidden>
      <h4>${capm ? 'CAPM 作尺子' : '两因子模型作尺子'}</h4>
      <div class="f2-row"><span class="f2-k">正常回报 ${n1(normal)}%</span><span class="f2-tr">${parts}</span></div>
      <p class="f2-v ${capm ? 'up' : 'dn'}"><b>异常回报 ${sg(a)}</b>　${capm ? '看上去战胜了市场' : '扣掉价值暴露后没有'}</p>
    </div>`;
}
const rows3 = [[F3.A, 1], [F3.A, 2], [F3.A, 4], [F3.A2, 2]];

module.exports = {
  md: path.join(__dirname, '..', 'S06-02 课文 v1 候选.md'),
  n: 2,
  scripts: ['data.js'],
  q: '市场能有多有效？如果完全有效，谁还愿意花成本去找信息？',
  goal: '能说明有效市场假说的三种形式与信息成本悖论，并解释为什么「难以预测」不等于「价格一定正确」',
  desc: 'MarketPilot S06-02：有效市场假说的三种形式，联合假设问题，信息成本悖论，以及「难以预测」为什么不等于「价格一定正确」。从 2013 年诺贝尔经济学奖的两句话讲起，到 2014 年哈里伯顿案。',
  hero: `    <figure class="two" aria-labelledby="two-t">
      <p class="two-k" id="two-t">2013 年 10 月 14 日 · 诺贝尔经济学奖</p>
      <p class="two-h">同一份获奖说明里，有两句乍听矛盾的话</p>
      <div class="two-ax" role="img" aria-label="示意：几天、几周内价格走向无法预测；三到五年，价格走向大致可以预见">
        <div class="band a"><b>无法预测</b><span>未来几天、几周的价格</span></div>
        <div class="band b"><b>大致可以预见</b><span>更长的时期，比如三到五年</span></div>
        <div class="ticks" aria-hidden="true"><i>几天</i><i>几周</i><i class="gap">……</i><i>三到五年</i></div>
      </div>
      <p class="two-q">价格很快吸收信息，那研究还有什么用？价格的走向可以预见，是不是说明价格常常是错的？</p>
      <p class="two-src">示意图，横轴不按比例。依据：瑞典皇家科学院 2013 年诺贝尔经济学奖新闻稿的大意</p>
    </figure>`,
  credits: `  <p class="credits"><b>来源</b> 开场：瑞典皇家科学院 2013 年 10 月 14 日诺贝尔经济学奖新闻稿，只转述大意 · 图 1 的判断出自 Fama（1970）· 图 2 至图 4 为原创教学模型，数字均为假设 · 开场与图均为原创排版</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：实际的回报、随机的部分<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：价值部分、异常回报为负<br><span class="sw" style="border-top:3px dashed var(--ink2)"></span>斜纹：可以预测的部分<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>开场只转述新闻稿的大意，三层信息的判断是法马 1970 年的结论。图 2、图 3、图 4 都是教学模型：参数是假设的，不是格罗斯曼与斯蒂格利茨的模型，也不是任何真实基金或股票的数据</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">三层信息，一层套一层</span><span class="kind">史实 · 法马的判断</span></figcaption>
  <p class="pf-desc">三种形式只差在「可得的信息」有多大</p>
  <div class="pf-stage f1">${ring(0)}</div>
  ${stepParts}
  <details class="tbl"><summary>表格：三种形式与 1970 年的判断</summary><div class="tblw"><table class="bs"><thead><tr><th>形式</th><th>信息集合</th><th>1970 年的判断</th></tr></thead><tbody>
    <tr><td>弱式</td><td>过去的价格和回报</td><td>证据最多，大体支持</td></tr>
    <tr><td>半强式</td><td>所有明显公开的信息：盈利公告、分拆、新股发行</td><td>大体支持</td></tr>
    <tr><td>强式</td><td>全部信息，包括独占的信息</td><td>找到两个例外：交易所专营商、公司内部人</td></tr>
  </tbody></table></div></details>
  <p class="pf-note">强式成立，半强式和弱式一定成立；反过来推不出</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">同一个 11%，两把尺子</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">假设：无风险利率 ${F2.rf}%，市场因子溢价 ${F2.mkt}%，价值因子溢价 ${F2.val}%；组合的市场暴露 ${F2.bm.toFixed(1)}，价值暴露 ${F2.bv.toFixed(1)}</p>
  <div class="ctl"><span class="seg" role="group" aria-label="用哪把尺子" id="fig2-seg"><button type="button" data-m="capm" aria-pressed="false">CAPM</button><button type="button" data-m="two" aria-pressed="false">两因子模型</button></span></div>
  <div class="pf-stage f2">
    <div class="f2-row f2-top"><span class="f2-k">组合的期望回报 ${F2.ret}%</span><span class="f2-tr"><span class="sg ret" style="width:${(F2.ret / F2.MAX * 100).toFixed(2)}%"><i>${F2.ret}%</i></span></span></div>
    <p class="f2-hint" id="fig2-hint">选一把尺子，看它给出的正常回报</p>
    ${scenario('capm')}
    ${scenario('two')}
    <p class="f2-ax" aria-hidden="true"><span>0</span><span>${F2.MAX}%</span></p>
  </div>
  <p class="sr" id="fig2-out" aria-live="polite"></p>
  <details class="tbl"><summary>表格：两把尺子</summary><div class="tblw"><table class="bs"><thead><tr><th>尺子</th><th>正常回报</th><th>异常回报</th><th>结论</th></tr></thead><tbody>
    <tr><td>CAPM</td><td class="n">${F2.rf}% + ${F2.bm.toFixed(1)} × ${F2.mkt}% = ${n1(F2.capm)}%</td><td class="n">${sg(F2.aCapm)}</td><td>看上去战胜了市场</td></tr>
    <tr><td>两因子模型</td><td class="n">${F2.rf}% + ${F2.mkt}% + ${F2.bv.toFixed(1)} × ${F2.val}% = ${n1(F2.two)}%</td><td class="n">${sg(F2.aTwo)}</td><td>扣掉价值暴露后没有</td></tr>
  </tbody></table></div></details>
  <p class="pf-note">组合的期望回报 ${F2.ret}% 是假设的，且假设确切知道、没有运气的成分</p>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">研究值不值得做</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">教学模型，数字均为假设：没人研究时的错价利润 <span id="fig3-A">${F3.A}</span> 万元，每多一位知情交易者缩小 ${F3.b} 万元</p>
  <div class="ctl">
    <span class="seg" role="group" aria-label="每人每年的研究成本" id="fig3-seg">${F3.costs.map(c => `<button type="button" data-c="${c}" aria-pressed="${c === 2}">成本 ${c} 万元</button>`).join('')}</span>
    <label class="tg"><input type="checkbox" id="fig3-noise"> 噪声变多（利润 ${F3.A2} 万元）</label>
  </div>
  <dl class="outs f3-out" id="fig3-out">
    <div><dt>均衡的知情交易者</dt><dd id="fig3-n"></dd></div>
    <div><dt>价格吸收的信息</dt><dd id="fig3-a"></dd></div>
    <div><dt>每人分到</dt><dd id="fig3-p"></dd></div>
  </dl>
  <div class="pf-stage f3"><svg id="fig3-svg" viewBox="0 0 400 270" aria-hidden="true"></svg></div>
  <p class="verdict" id="fig3-v" aria-live="polite"></p>
  <details class="tbl"><summary>表格：四种情形与曲线上的几个点</summary><div class="tblw">
    <table class="bs"><caption>均衡</caption><thead><tr><th>情形</th><th>成本</th><th>均衡人数</th><th>价格吸收的信息</th></tr></thead><tbody>${rows3.map(([A, c]) => `
    <tr><td>${A === F3.A ? '基本' : '噪声变多（' + A + ' 万元）'}</td><td class="n">${c} 万元</td><td class="n">${D.nStar(A, c)} 人</td><td class="n">${D.frac(c)}</td></tr>`).join('')}
    </tbody></table>
    <table class="bs"><caption>没人研究时利润 ${F3.A} 万元：知情交易者人数与每人分到（万元）</caption><thead><tr><th>人数</th>${[10, 20, 30, 40, 60].map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>
    <tr><td>每人分到</td>${[10, 20, 30, 40, 60].map(n => `<td class="n">${n1(D.perHead(F3.A, n))}</td>`).join('')}</tr></tbody></table>
  </div></details>
  <p class="pf-note">均衡人数 = 利润 ÷（${F3.b} + 成本）；价格吸收的信息 = ${F3.b} ÷（${F3.b} + 成本）。方向与格罗斯曼和斯蒂格利茨的结论一致，模型本身比论文简单得多</p>
</figure>`,
    4: `<figure class="pf" id="fig4" aria-labelledby="fig4-t">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">价格错了 20%，下个月却几乎猜不出</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">假设：价格比价值高 ${F4.gap}%，偏离每月保留 98%，随机波动每月约 ${F4.vol}%，各月互不相关</p>
  <div class="pf-stage f4">
    <p class="f4-key" aria-hidden="true"><span class="k-fix"></span>可以预测的修正<span class="k-rnd"></span>随机波动的典型幅度（单位：百分点）</p>
    ${F4.rows.map((r, i) => `<div class="f4-g" data-s="${i + 1}"><p class="f4-t">${r.k}${i === 0 ? '<em class="f4-x">随机波动是它的 12 倍多</em>' : ''}</p>
      <div class="f4-b"><span class="f4-bar fix" style="width:${(r.fix / 40 * 100).toFixed(2)}%"></span><b>${i ? '约 ' : ''}${D.f4(r.fix)}</b></div>
      <div class="f4-b"><span class="f4-bar rnd" style="width:${(r.rnd / 40 * 100).toFixed(2)}%"></span><b>${i ? '约 ' : ''}${D.f4(r.rnd)}</b></div></div>`).join('\n    ')}
    <p class="f4-msg" data-s="3">看得越远，可以预测的部分越大，但随机的部分也在累积</p>
  </div>
  ${stepParts}
  <details class="tbl"><summary>表格：三种期限</summary><div class="tblw"><table class="bs"><thead><tr><th>期限</th><th>可以预测的修正（百分点）</th><th>随机波动的典型幅度（百分点）</th></tr></thead><tbody>${F4.rows.map((r, i) => `
    <tr><td>${r.k}</td><td class="n">${i ? '约 ' : ''}${D.f4(r.fix)}</td><td class="n">${i ? '约 ' : ''}${D.f4(r.rnd)}</td></tr>`).join('')}
  </tbody></table></div></details>
  <p class="pf-note">可以预测的修正 = ${F4.gap}% ×（1 − 0.98 的月数次方）；随机波动 = ${F4.vol}% × √月数</p>
</figure>`
  }
};
