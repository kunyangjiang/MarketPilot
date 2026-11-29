// S05-03 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S05-03/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S05-03', 'data.js'), 'utf8'), box);
const D = box.window.S0503Data, num = D.num, pct = D.pct;
const [NL, CS] = D.STOCKS, [FB, FM] = D.FF;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const EX = { 0: '股票甲（期望回报 = 无风险利率）', 0.5: '超市股（波动率 30%）', 1: '市场组合', 1.4: '北岭电池（波动率 30%）', 2: '—' };

/* 开场：文字排版（形式 B）。法马与弗伦奇 2004 年综述报告的两组数 */
const hero = `    <figure class="h53" aria-labelledby="h53-cap">
      <p class="h53-k" aria-hidden="true">美国股票按 beta 分成十组<span>${FB.span.replace(' 年', '')} · 每年平均回报</span></p>
      <div class="h53-tb" aria-hidden="true">
        <div class="h53-hd"><span></span><span>CAPM 预测</span><span>实际</span></div>
${FB.groups.map((g, i) => `        <div class="h53-r${i ? ' hi' : ''}"><span class="g">${g.short}</span><span class="p">${pct(g.pred, 1)}</span><span class="a">${pct(g.act, 1)}</span></div>`).join('\n')}
      </div>
      <p class="h53-say" aria-hidden="true">跟着市场动得最猛的一组，赚得比模型说的少</p>
      <p class="h53-src" aria-hidden="true">法马与弗伦奇 2004 年综述 ·《经济展望杂志》</p>
      <figcaption class="sr" id="h53-cap">美国股票按 beta 分成十组，${FB.span.replace('—', '到')}：beta 最低的一组，CAPM 预测每年 ${pct(FB.groups[0].pred, 1)}，实际 ${pct(FB.groups[0].act, 1)}；beta 最高的一组，预测 ${pct(FB.groups[1].pred, 1)}，实际 ${pct(FB.groups[1].act, 1)}。来源：法马与弗伦奇 2004 年在《经济展望杂志》发表的综述</figcaption>
    </figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S05-03 课文 v1 候选.md'),
  n: 3,
  q: '在什么理论框架下，市场只补偿某一类风险？这个结论在现实中有多可靠？',
  goal: '能在 CAPM 的假设下解释为什么只有分散不掉的风险获得补偿，区分模型的预测与实证证据，并知道还有别的被定价的风险因素',
  desc: 'MarketPilot S05-03：能免费分散掉的风险，竞争会把为它付的钱挤掉。CAPM 的四条假设、beta 与证券市场线、事前期望与事后结果，数据里太平的线、账面市值比与动量，多因子模型和因子暴露，以及风险补偿还是定价错误的争论。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>数据</b> 开场与图 3 的数字是 Fama 与 French 2004 年综述（<em>Journal of Economic Perspectives</em> 第 18 卷第 3 期）正文报告的美国股票组合统计量，只转述数字，不复制原图。开场与课内各图均为原创排版；北岭电池、超市股和股票甲都是虚构的。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>墨黑：跟着市场的部分、实际<br><span class="sw" style="border-top:8px solid var(--vio);opacity:.45"></span>浅紫：自己的部分、模型预测<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：选中的这一项<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：分散掉的部分</div>
      <div><b>史实与模型</b>图 1、图 2 是教学模型：北岭电池、超市股、股票甲，以及 20%、30%、4%、5% 和两个 beta 都是假设的。开场与图 3 是法马与弗伦奇 2004 年综述报告的统计量，图里不画任何回报走势</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">同样 30%，拆开不一样</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">每根柱是一只股票回报的方差，总高都是 ${D.V}，也就是波动率 ${D.S}%</p>
  <p class="f-key" aria-hidden="true"><span class="k-sys">跟着市场的部分</span><span class="k-own">自己的部分</span><span class="k-gone">分散掉了</span></p>
  <div class="pf-stage f1">
    <p class="f1-ttl" id="fig1-ttl" aria-hidden="true"></p>
    <svg class="sw-w" id="fig1-w" viewBox="0 0 600 340" aria-hidden="true"></svg>
    <svg class="sw-n" id="fig1-n" viewBox="0 0 340 340" aria-hidden="true"></svg>
    <p class="sr" id="fig1-sr"></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：两只股票的方差</summary><div class="tblw">
    <table class="bs"><thead><tr><th></th><th>总方差</th><th>跟着市场的部分</th><th>自己的部分</th><th>与市场的相关系数</th></tr></thead><tbody>
${D.STOCKS.map(s => `      <tr><td>${s.name}（β = ${num(s.b)}）</td><td class="n">${D.V}</td><td class="n">${num(s.b)}² × ${D.VM} = ${num(s.sys)}</td><td class="n">${num(s.own)}</td><td class="n">约 ${s.rho.toFixed(2)}</td></tr>`).join('\n')}
    </tbody></table>
  </div></details>
  <p class="pf-note">假设的数字：市场组合的波动率 ${D.SM}%（方差 ${D.VM}），两只股票的波动率都是 ${D.S}%；不是任何真实公司的数据</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">证券市场线</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选一个 beta，看线上对应的期望回报</p>
  <div class="ctl"><span class="seg" role="radiogroup" aria-label="beta" id="fig2-seg">${D.BETAS.map(b => `<button type="button" role="radio" data-b="${b}" aria-checked="${b === 1}"${b === 1 ? '' : ' tabindex="-1"'}>β = ${num(b)}</button>`).join('')}</span></div>
  <div class="pf-stage f2">
    <svg class="sw-w" id="fig2-w" viewBox="0 0 640 340" aria-hidden="true"></svg>
    <svg class="sw-n" id="fig2-n" viewBox="0 0 340 280" aria-hidden="true"></svg>
  </div>
  <p class="verdict" id="fig2-out" aria-live="polite"></p>
  <details class="tbl"><summary>表格：五个 beta 的期望回报</summary><div class="tblw">
    <table class="bs"><thead><tr><th>beta</th><th>期望回报</th><th>例子</th></tr></thead><tbody>
${D.BETAS.map(b => `      <tr><td class="n">${num(b)}</td><td class="n">${D.RF}% + ${num(b)} × ${D.MRP}% = ${pct(D.capm(b))}</td><td>${EX[b]}</td></tr>`).join('\n')}
    </tbody></table>
  </div></details>
  <p class="pf-note">无风险利率 ${D.RF}%，市场风险溢价 ${D.MRP}%，都是假设</p>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">模型说的，和数据里的</span><span class="kind">史实 · 论文报告的统计量</span></figcaption>
  <p class="pf-desc">美国股票组合每年的平均回报；每组左边是 CAPM 的预测，右边是实际</p>
  <p class="f-key" aria-hidden="true"><span class="k-pred">CAPM 预测</span><span class="k-act">实际</span></p>
  <div class="pf-stage f3">
    <p class="f3-ttl" id="fig3-ttl" aria-hidden="true"></p>
    <svg class="sw-w" id="fig3-w" viewBox="0 0 640 320" aria-hidden="true"></svg>
    <svg class="sw-n" id="fig3-n" viewBox="0 0 340 320" aria-hidden="true"></svg>
    <p class="f3-say" id="fig3-say" aria-hidden="true"></p>
    <p class="sr" id="fig3-sr"></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：四组的预测与实际</summary><div class="tblw">
    <table class="bs"><thead><tr><th>分组方式</th><th>组别</th><th>CAPM 预测</th><th>实际</th></tr></thead><tbody>
${D.FF.map(f => f.groups.map(g => `      <tr><td>${f.title}，${f.span}</td><td>${g.name}${g.beta ? `（β ${num(g.beta)}）` : ''}</td><td class="n">${pct(g.pred, 1)}</td><td class="n">${pct(g.act, 1)}</td></tr>`).join('\n')).join('\n')}
    </tbody></table>
  </div></details>
  <p class="pf-note">数字是法马与弗伦奇 2004 年综述报告的美国股票组合年化平均回报与 CAPM 预测值；按账面市值比分组的样本从 1963 年 7 月到 2003 年 12 月。图中不画任何指数走势</p>
</figure>`
  }
};
