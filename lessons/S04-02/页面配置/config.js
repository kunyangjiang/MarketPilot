// S04-02 课程页配置：课文之外的部分（开场图、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S04-02/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场图和四张图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S04-02', 'data.js'), 'utf8'), box);
const D = box.window.S0402Data, f2 = D.f2;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const ACM_CR = '© 2026 Federal Reserve Bank of New York. Content from the New York Fed subject to the Terms of Use at newyorkfed.org.';

/* 开场（形式 D）：2023 年 5 月 4 日的曲线，由财政部公布的十个数直接画出；横轴按期限的实际年数排 */
function heroSvg() {
  const d = D.days[1], W = 460, H = 220, L = 34, R = 440, T = 30, B = 176, ymin = 0, ymax = 6;
  const x = t => L + (t - 0.25) / (30 - 0.25) * (R - L), y = v => B - (v - ymin) / (ymax - ymin) * (B - T);
  const g = [];
  for (const v of [0, 2, 4, 6]) g.push(`<line class="gd" x1="${L}" x2="${R}" y1="${y(v)}" y2="${y(v)}"/><text class="ay" x="${L - 6}" y="${y(v) + 4}" text-anchor="end">${v}%</text>`);
  g.push(`<polyline class="cv" points="${d.y.map((v, i) => x(D.tenors[i][1]).toFixed(1) + ',' + y(v).toFixed(1)).join(' ')}"/>`);
  g.push(`<line class="gap" x1="${x(0.25).toFixed(1)}" x2="${x(10).toFixed(1)}" y1="${y(d.y[0]).toFixed(1)}" y2="${y(d.y[0]).toFixed(1)}"/>`);
  g.push(`<line class="gap2" x1="${x(10).toFixed(1)}" x2="${x(10).toFixed(1)}" y1="${y(d.y[0]).toFixed(1)}" y2="${y(d.y[7]).toFixed(1)}"/>`);
  [[0, '3 个月'], [7, '10 年']].forEach(([i, nm]) => {
    const px = x(D.tenors[i][1]), py = y(d.y[i]);
    g.push(`<circle class="pt${i ? '' : ' hl'}" cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="6"/>`);
    g.push(`<text class="pv" x="${(px + (i ? 10 : 12)).toFixed(1)}" y="${(py + (i ? 22 : -10)).toFixed(1)}">${nm} ${f2(d.y[i])}%</text>`);
  });
  g.push(`<text class="ax2" x="${L}" y="${B + 18}">3 个月</text><text class="ax2" x="${x(10).toFixed(1)}" y="${B + 18}" text-anchor="middle">10 年</text><text class="ax2" x="${R}" y="${B + 18}" text-anchor="end">30 年</text>`);
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="2023 年 5 月 4 日美国国债收益率曲线：3 个月期 5.26%，10 年期 3.37%，30 年期 3.73%，短端高于长端">${g.join('')}</svg>`;
}

/* 图 1 的表格视图 */
const f1tbl = `<table class="bs"><caption>由两个价格推出的利率</caption><thead><tr><th>步</th><th>算什么</th><th>算式</th><th>结果</th></tr></thead><tbody>
    <tr><td>1</td><td>两样证券的价格</td><td>1 年期零息 $${D.zeroPx.toFixed(2)}（1 年后 $${D.face}）；2 年期国债 $${D.bondPx.toFixed(2)}（1 年后 $${D.cpn}，2 年后 $${D.bondFace}）</td><td class="n">假设</td></tr>
    <tr><td>2</td><td>1 年期即期利率</td><td>$${D.face} ÷ $${D.zeroPx.toFixed(2)} − 1</td><td class="n">≈ 4%</td></tr>
    <tr><td>3</td><td>第一笔票息的现值</td><td>$${D.cpn} ÷ 1.04</td><td class="n">$${D.cpnPV.toFixed(2)}</td></tr>
    <tr><td>4</td><td>2 年期即期利率</td><td>$${D.bondPx.toFixed(2)} − $${D.cpnPV.toFixed(2)} = $${D.rest.toFixed(2)}；($${D.bondFace} ÷ $${D.rest.toFixed(2)}) 开平方 − 1</td><td class="n">≈ 5%</td></tr>
    <tr><td>5</td><td>2 年期国债的到期收益率</td><td>一个利率同时折 $${D.cpn} 和 $${D.bondFace}，得 $${D.bondPx.toFixed(2)}</td><td class="n">≈ ${(D.ytm * 100).toFixed(2)}%</td></tr>
  </tbody></table>`;

const f2tbl = `<table class="bs"><caption>三天的平价收益率（%）</caption><thead><tr><th>日期</th>${D.tenors.map(t => `<th>${t[0].replace(' 个月', ' 月').replace(' ', '')}</th>`).join('')}</tr></thead><tbody>${D.days.map(d => `<tr><td>${d.date}（${d.tag}）</td>${d.y.map(v => `<td class="n">${v.toFixed(2)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;

const f3rows = D.tp.map((e, i) => [['ACM', e.acm], ['Kim–Wright', e.kw]].map(([nm, v]) => `<tr><td>${D.days[i].date}</td><td>${nm}</td><td class="n">${v[0].toFixed(2)}</td><td class="n">${v[1].toFixed(2)}</td><td class="n">${f2(v[2])}</td><td class="n">${e.short3m.toFixed(2)}</td></tr>`).join('')).join('');

const f4rows = D.runs.map((r, k) => `<tr data-r="${k}"><td>${D.label(r.a)}至 ${D.label(r.b)}，共 ${r.n} 个月</td><td class="n">${f2(D.spread[r.min])}（${D.label(r.min)}）</td><td>${r.peak != null ? D.label(r.peak) : '截至 2026 年 11 月 20 日未认定'}</td><td class="n">${r.lead != null ? r.lead + ' 个月' : '—'}</td></tr>`).join('');

const swatch = k => `<svg class="sws" viewBox="0 0 36 10" aria-hidden="true"><line class="${['solid', 'dashed', 'dotted'][k]}" x1="2" x2="34" y1="5" y2="5"/></svg>`;

module.exports = {
  md: path.join(__dirname, '..', 'S04-02 课文 v1 候选.md'),
  n: 2,
  q: '一条倒过来的线，是它看错了，还是我们读错了？',
  goal: '能说明到期收益率的隐含假设，用即期利率和远期利率读收益率曲线的形状，并解释倒挂与衰退之间的关系为什么只是概率',
  desc: 'MarketPilot S04-02：到期收益率不等于你会拿到的回报。即期利率、远期利率，三天的真实曲线，通胀与期限溢价，以及 1990 年以来倒挂和 NBER 波峰的先后。',
  scripts: ['data.js'],
  hero: `    <figure class="yc" aria-labelledby="yc-cap">
      <div class="yc-hd"><span>2023 年 5 月 4 日 · 最深的一天</span><span class="yc-no">TREASURY PAR YIELD CURVE</span></div>
      <div class="yc-fig">${heroSvg()}</div>
      <dl class="yc-rows">
        <div class="up"><dt>短的比长的高出</dt><dd>1.89 个百分点</dd></div>
        <div><dt>3 个月期高过 10 年期，连续</dt><dd>534 个交易日</dd></div>
      </dl>
      <p class="yc-src" id="yc-cap">美国财政部每日平价收益率曲线；自 2022 年 10 月 25 日起，到 2024 年 12 月 12 日结束</p>
    </figure>`,
  credits: `  <p class="credits"><b>数据</b> 收益率曲线、实际收益率：美国财政部 · 衰退日期：美国国家经济研究局（NBER）· 期限溢价：纽约联储 ACM 模型、联储理事会 Kim–Wright 模型 · 开场与课内各图均为原创绘制；图 1 的债券是假设的例子</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>实线、虚线、点线：三天的曲线<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：期限溢价、倒挂<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步<br><span class="sw" style="border-top:8px solid #D5D8DE"></span>灰色竖带：NBER 认定的衰退</div>
      <div><b>史实与模型</b>开场和图 2、图 4 是美国财政部公布的真实数据（图 4 的月平均由本课计算）；衰退日期来自 NBER。图 1 的两样证券是假设的例子。图 3 是两个模型的估计，期限溢价看不见，换一个模型数字就变</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">从两个价格推出两个即期利率</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">假设市场上只有两样证券；一步一步推出每个期限自己的利率</p>
  <div class="pf-stage f1">
    <div class="f1-g">
      <section class="lane" aria-label="1 年期零息国债">
        <p class="lt">1 年期零息国债</p>
        <div class="cells"><span class="c px">$${D.zeroPx.toFixed(2)}<small>今天的价格</small></span><span class="c">$${D.face}<small>1 年后</small></span><span class="c nil"></span></div>
        <p class="rs" data-s="2"><b>即期利率 ≈ 4%</b><span>$${D.face} ÷ $${D.zeroPx.toFixed(2)} − 1</span></p>
      </section>
      <section class="lane" aria-label="2 年期国债，票面利率 5%">
        <p class="lt">2 年期国债 · 票面利率 5%</p>
        <div class="cells"><span class="c px">$${D.bondPx.toFixed(2)}<small>今天的价格</small></span><span class="c">$${D.cpn}<small>1 年后</small></span><span class="c">$${D.bondFace}<small>2 年后</small></span></div>
        <p class="rs" data-s="3"><b>第一笔 $${D.cpn} 折回今天 $${D.cpnPV.toFixed(2)}</b><span>$${D.cpn} ÷ 1.04，和 1 年期零息国债是同一种钱</span></p>
        <p class="rs" data-s="4"><b>即期利率 ≈ 5%</b><span>$${D.bondPx.toFixed(2)} − $${D.cpnPV.toFixed(2)} = $${D.rest.toFixed(2)} 是 $${D.bondFace} 今天的价值；($${D.bondFace} ÷ $${D.rest.toFixed(2)}) 开平方 − 1</span></p>
      </section>
    </div>
    <div class="f1-sc" data-s="5"><p class="rs2"><b>到期收益率是各期利率的混合</b></p><svg id="fig1-sc" aria-label="4%、4.97% 与 5% 的相对位置"></svg></div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：每一步的算式</summary><div class="tblw">${f1tbl}</div></details>
  <p class="pf-note">假设的价格，只用来演示推算的过程；不是哪一天的真实报价</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">三天的收益率曲线</span><span class="kind">真实数据</span></figcaption>
  <p class="pf-desc">横轴按期限的实际年数排，不等距；每点一次「下一步」加一条线，前一条变浅但保留</p>
  <div class="ctl f2-ctl" role="group" aria-label="显示哪几条线">
    ${D.days.map((d, k) => `<label class="tg${k ? ' na' : ''}"><input type="checkbox" data-d="${k}" checked${k ? ' disabled' : ''}> ${swatch(k)}${d.date} · ${d.tag}</label>`).join('\n    ')}
  </div>
  <div class="pf-stage f2">
    <svg class="f2w" id="fig2-w" viewBox="0 0 640 276" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-n" viewBox="0 0 340 270" aria-hidden="true"></svg>
    <p class="f2-ax">年收益率；刻度只标出部分期限，十个期限的数在表格里</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：三天十个期限的收益率</summary><div class="tblw">${f2tbl}</div></details>
  <p class="pf-note">数据：美国财政部每日平价收益率曲线，单位 %</p>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">同一个 10 年，三天、两种分法</span><span class="kind model">模型估计</span></figcaption>
  <p class="pf-desc">每根柱是模型拟合的 10 年期收益率：预期平均短期利率（实心）加期限溢价（斜线；为负时画在零线以下）。虚线是当天的 3 个月期收益率</p>
  <div class="pf-stage f3">
    <svg class="f3w" id="fig3-w" viewBox="0 0 640 276" aria-hidden="true"></svg>
    <svg class="f3n" id="fig3-n" viewBox="0 0 340 380" aria-hidden="true"></svg>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：三天、两个模型</summary><div class="tblw"><table class="bs"><caption>模型对 10 年期收益率的分法（%）</caption><thead><tr><th>日期</th><th>模型</th><th>拟合的 10 年期零息收益率</th><th>预期平均短期利率</th><th>期限溢价</th><th>当天 3 个月期</th></tr></thead><tbody>${f3rows}</tbody></table></div></details>
  <p class="pf-note">各项四舍五入到 0.01，相加可能差 0.01。ACM：${ACM_CR}<br>Kim–Wright：来源：联储理事会，Kim–Wright 三因子期限结构模型（研究人员产品，非官方统计）</p>
</figure>`,
    4: `<figure class="pf" id="fig4" aria-labelledby="fig4-t">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">倒挂，和后来的波峰</span><span class="kind">真实数据 · 月平均</span></figcaption>
  <p class="pf-desc">10 年期减 3 个月期的月平均利差，1990 年 1 月至 2026 年 10 月；灰色竖带是 NBER 认定的衰退</p>
  <div class="pf-stage f4">
    <svg class="f4w" id="fig4-w" viewBox="0 0 640 244" aria-hidden="true"></svg>
    <div class="f4sc" tabindex="0" role="group" aria-label="1990 年至 2026 年的月平均利差图，可左右滑动"><svg class="f4n" id="fig4-n" viewBox="0 0 900 232" width="900" height="232" aria-hidden="true"></svg></div>
    <p class="f4-k" aria-hidden="true"><span class="k-r"></span>NBER 认定的衰退<span class="k-h"></span>这一步的倒挂</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：四次倒挂和 NBER 认定的波峰</summary><div class="tblw"><table class="bs"><thead><tr><th>倒挂（月平均利差为负）</th><th>最深的一个月</th><th>NBER 认定的下一个波峰</th><th>从倒挂开始到波峰</th></tr></thead><tbody>${f4rows}</tbody></table></div></details>
  <p class="pf-note">竖带从波峰的下一个月画到波谷月份（1990 年 8 月至 1991 年 3 月、2001 年 4 月至 11 月、2008 年 1 月至 2009 年 6 月、2020 年 3 月至 4 月）。数据：美国财政部每日平价收益率曲线（月平均由本课计算）；衰退日期：NBER，US Business Cycle Expansions and Contractions</p>
</figure>`
  }
};
