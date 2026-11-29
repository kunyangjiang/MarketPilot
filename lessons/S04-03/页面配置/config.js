// S04-03 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S04-03/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场和三张图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S04-03', 'data.js'), 'utf8'), box);
const D = box.window.S0403Data, f2 = D.f2, pct = D.pct, usd = D.usd;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* 开场（形式 B）：开头那张旧表里的两个比值 */
const drop = n => 100 - D.bond(0.04, 0.05, n, 1).P;
const d10 = drop(10), d30 = drop(30);

/* 图 1：三个标签页，各一个面板 */
const panel = (t, i) => `<div class="f1-run" data-k="${i}"${i ? ' hidden' : ''}>
    <p class="f1-rh">${t.name}</p>
    <div class="pf-stage f1">
      <svg class="f1w" viewBox="0 0 640 250" aria-hidden="true"></svg>
      <svg class="f1n" viewBox="0 0 340 230" aria-hidden="true"></svg>
    </div>
    <div class="pf-now" aria-live="polite"></div>
    ${ctrl}
    <ol class="pf-steps"></ol>
  </div>`;
const f1rows = [...Array(30)].map((_, i) => `<tr><td>第 ${i + 1} 年</td>${D.tabs.map(t => `<td class="n">${t.pv[i] ? f2(t.pv[i]) : '—'}</td>`).join('')}</tr>`).join('').replace(/<tr><td>第 (\d+) 年<\/td>/g, '<tr><td>第 $1 年</td>');
const f1tbl = `<table class="bs"><caption>每一年的现金流折回今天的现值（$，收益率 4%）</caption><thead><tr><th>年</th>${D.tabs.map(t => `<th>${t.name}</th>`).join('')}</tr></thead><tbody>${f1rows}<tr class="tot"><td>价格（现值合计）</td>${D.tabs.map(t => `<td class="n">${f2(t.price)}</td>`).join('')}</tr><tr><td>麦考利久期（年）</td>${D.tabs.map(t => `<td class="n">${f2(t.dur)}</td>`).join('')}</tr></tbody></table>`;

/* 图 2：三行，左边是收益率变动，右边是价格变动 */
const R = D.rows;
const f2rows = R.map(r => `<div class="r2" role="group" aria-label="${r.n} 年期：收益率升 ${f2(r.dy)} 个百分点，久期 ${f2(r.dur)} 年，重算跌 ${f2(r.drop)}%，久期估计跌 ${f2(r.est)}%">
      <p class="r2-n">${r.n} 年期<small>${f2(r.a)}% → ${f2(r.b)}%</small></p>
      <div class="r2-c y" data-s="1"><span class="r2-k">收益率升</span><span class="r2-b"><i style="width:${(r.dy / 4 * 100).toFixed(1)}%"></i></span><b>+${f2(r.dy)}</b></div>
      <div class="r2-c d" data-s="2"><span class="r2-k">麦考利久期</span><b>${f2(r.dur)} 年</b></div>
      <div class="r2-c p" data-s="3"><span class="r2-k">重算的跌幅</span><span class="r2-b"><i style="width:${(r.drop / 50 * 100).toFixed(1)}%"></i><em class="est${r.est > 30 ? ' rgt' : ''}" data-s="4" style="left:${(r.est / 50 * 100).toFixed(1)}%"><u>久期估计 ${f2(r.est)}%</u></em></span><b>${f2(r.drop)}%</b></div>
    </div>`).join('\n    ');
const f2tbl = `<table class="bs"><thead><tr><th>期限</th><th>收益率变动（百分点）</th><th>麦考利久期</th><th>久期估计的跌幅</th><th>实际重算的跌幅</th><th>重算后的价格</th></tr></thead><tbody>${R.map(r => `<tr><td>${r.n} 年</td><td class="n">+${f2(r.dy)}</td><td class="n">${f2(r.dur)} 年</td><td class="n">${f2(r.est)}%</td><td class="n">${f2(r.drop)}%</td><td class="n">${usd(r.price)}</td></tr>`).join('')}</tbody></table>`;

/* 图 3 */
const [A, B] = D.stocks;
const f3tbl = `<table class="bs"><caption>两只教学股票（折现率 8%，价格都是 $100）</caption><thead><tr><th></th><th>头 10 年兑现</th><th>头 30 年兑现</th><th>折现率升到 9% 后的价格</th><th>跌幅</th></tr></thead><tbody>${D.stocks.map(s => `<tr><td>${s.name}（明年 $${s.c1}，每年增长 ${s.g * 100}%）</td><td class="n">${pct(s.cum(10))}</td><td class="n">${pct(s.cum(30))}</td><td class="n">${usd(s.p9)}</td><td class="n">${pct(s.fall)}</td></tr>`).join('')}</tbody></table>`;
const bar = (s, si) => `<div class="b3"><p class="b3-n">${s.name}</p><div class="b3-r"><span class="b3-k">折现率 8%</span><span class="b3-b"><i style="width:${(s.p8 / 100 * 100).toFixed(1)}%"></i></span><b>${usd(s.p8)}</b></div><div class="b3-r"><span class="b3-k">折现率 9%</span><span class="b3-b"><i class="lo" style="width:${(s.p9).toFixed(1)}%"></i></span><b>${usd(s.p9)}<small>跌 ${pct(s.fall)}</small></b></div></div>`;

module.exports = {
  md: path.join(__dirname, '..', 'S04-03 课文 v1 候选.md'),
  n: 3,
  q: '期限是 10 年的三倍，跌幅为什么只有两倍？',
  goal: '能用久期说明价格对利率有多敏感，解释为什么长期债券和价值大多落在远期的股票跌得最多，并指出这条规律什么时候不灵',
  desc: 'MarketPilot S04-03：麦考利久期是现值的重心，修正久期把「等多久」变成「跌多少」。2022 年的一次大变动，没有到期日的股票的久期，以及这条规律失灵的四种情形。',
  scripts: ['data.js'],
  hero: `    <figure class="rt" aria-labelledby="rt-cap">
      <div class="rt-hd"><span>票面利率 4% 的国债 · 收益率 4% → 5%</span><span class="rt-no">1 年 · 2 年 · 10 年 · 30 年</span></div>
      <div class="rt-cols">
        <div class="rt-c">
          <p class="rt-k">到期时间</p>
          <p class="rt-n"><span>10 年</span><i aria-hidden="true">→</i><span>30 年</span></p>
          <p class="rt-x">3 倍</p>
        </div>
        <div class="rt-ne" aria-hidden="true">≠</div>
        <div class="rt-c up">
          <p class="rt-k">价格下跌</p>
          <p class="rt-n"><span>${f2(d10)}%</span><i aria-hidden="true">→</i><span>${f2(d30)}%</span></p>
          <p class="rt-x">${f2(d30 / d10)} 倍</p>
        </div>
      </div>
      <p class="rt-src" id="rt-cap">价格按公式算出，每年付息一次，面值 $100</p>
    </figure>`,
  credits: `  <p class="credits"><b>数据</b> 2021 年 12 月 31 日与 2022 年 12 月 30 日的国债收益率：美国财政部每日平价收益率曲线 · 开场与课内各图均为原创绘制；图中的债券和股票是教学例子，价格由公开公式算出，不是任何真实证券的成交价</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>墨黑：每一年的现值、实际重算<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：支点、久期、乙<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：久期的估计、股票乙</div>
      <div><b>史实与模型</b>开场和图 1、图 3 是教学例子：债券的价格由公式算出，股票甲、乙是假设的。图 2 里 2021 年底与 2022 年底的收益率是美国财政部公布的真实数据，三张债券的价格是教学计算，忽略了这一年里的票息和时间的流逝</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">时间轴上的天平</span><span class="kind model">教学例子</span></figcaption>
  <p class="pf-desc">每根竖条是那一年的现金流折回今天的现值，收益率 4%，每年付息；支点放在让横梁平衡的位置</p>
  <div class="ctl"><span class="seg" role="group" aria-label="看哪一张债券" id="fig1-seg">${D.tabs.map((t, i) => `<button type="button" data-k="${i}" aria-pressed="${i === 0}">${t.name}</button>`).join('')}</span></div>
  ${D.tabs.map(panel).join('\n  ')}
  <details class="tbl"><summary>表格：每一年的现值</summary><div class="tblw">${f1tbl}</div></details>
  <p class="pf-note">久期 = 把「哪一年到手」按现值占价格的比例加权平均。竖条的高度同一比例尺；10 年期最后一根画了断轴</p>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">2022 年：利率升得最多的，不是跌得最多的</span><span class="kind">收益率为真实数据 · 价格为教学计算</span></figcaption>
  <p class="pf-desc">三张按面值发行的教学国债，收益率一夜之间从 2021 年底跳到 2022 年底的水平</p>
  <div class="pf-stage f2"><div class="f2-rows">
    ${f2rows}
  </div></div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：三行的数字</summary><div class="tblw">${f2tbl}</div></details>
  <p class="pf-note">收益率：美国财政部每日平价收益率（2021-12-31、2022-12-30）。价格为教学计算，不是任何真实国债的成交价</p>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">同样 $100，价值落在哪些年</span><span class="kind model">假设的股票</span></figcaption>
  <p class="pf-desc">股票甲：明年 $7，每年增长 1%；股票乙：明年 $2，每年增长 6%；折现率 8%，价格都是 $100</p>
  <div class="pf-stage f3">
    <svg class="f3w" id="fig3-w" viewBox="0 0 640 232" aria-hidden="true"></svg>
    <svg class="f3n" id="fig3-n" viewBox="0 0 340 232" aria-hidden="true"></svg>
    <div class="f3bw"><div class="f3b" data-s="4">${D.stocks.map(bar).join('')}</div></div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：两只股票的数字</summary><div class="tblw">${f3tbl}</div></details>
  <p class="pf-note">累计兑现的比例 = 1 −（（1 + 增长率）÷（1 + 折现率））的 t 次方。两只股票都是假设的，数字只为说明道理</p>
</figure>`
  }
};
