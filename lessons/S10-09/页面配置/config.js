// S10-09 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S10-09/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 2、图 3 和表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S10-09', 'data.js'), 'utf8'), box);
const D = box.window.S1009Data, SL = D.SL;

const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;
const IMF = 'https://www.imf.org/external/datamapper/GGXWDG_NGDP';

/* ---------- 开场：形式 D，原创教学图。两国政府的债，按一年 GDP 的长度量出来 ---------- */
// 条长：一年 GDP = 100%，刻度画到三年
const bar = (v, cls) => `<span class="dh-bar ${cls}" style="--w:${(v / 300 * 100).toFixed(2)}%"><i></i></span>`;
const hero = `    <figure class="dh" aria-labelledby="dh-cap">
      <div class="dh-in">
        <p class="dh-k">政府欠的钱，量成几年的 GDP</p>
        <div class="dh-ruler" aria-hidden="true"><span style="left:0">0</span><span style="left:33.333%">1 年</span><span style="left:66.667%">2 年</span><span style="left:100%">3 年</span></div>
        <div class="dh-row jp">
          <p class="dh-n"><b>日本</b><span>2024 年</span></p>
          ${bar(213.6, 'jp')}
          <p class="dh-v">213.6%</p>
          <p class="dh-s"><span>10 年期国债利率</span><b>−0.015%</b><small>2019 年底：借钱还倒收一点利息</small></p>
        </div>
        <div class="dh-row ar">
          <p class="dh-n"><b>阿根廷</b><span>2001 年</span></p>
          ${bar(48, 'ar')}
          <p class="dh-v">48%</p>
          <p class="dh-s"><span>12 月 23 日</span><b>暂停偿还外债</b><small>一周后，这位临时总统辞职</small></p>
        </div>
      </div>
      <figcaption id="dh-cap"><a href="${IMF}">一般政府总债务占 GDP · 国际货币基金组织《世界经济展望》2026 年 10 月</a> · 利率：日本财务省</figcaption>
    </figure>`;

/* ---------- 图 1：债务雪球（滑块） ---------- */
const range = (id, lab, min, max, v) => `<label class="sb" for="${id}"><span class="sbt">${lab}</span><input type="range" id="${id}" min="${min}" max="${max}" step="0.5" value="${v}" aria-describedby="fig1-say"><output for="${id}" id="${id}-o">${v}%</output></label>`;
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">债务雪球</span><span class="kind model">假设</span></figcaption>
  <p class="pf-desc">一个国家的债务率从 60% 起步。拖动滑块，看 30 年里它怎样走</p>
  <div class="f1-in">
    ${range('f1-r', '利率', 0, 10, SL.r)}
    ${range('f1-g', '增长率', 0, 10, SL.g)}
    ${range('f1-x', '基本赤字率', -3, 4, SL.x)}
  </div>
  <div class="f1-pre" role="group" aria-label="试几组数">
    <button type="button" data-p="3,5,1">利率低于增长</button>
    <button type="button" data-p="5,3,1">利率高于增长</button>
    <button type="button" data-p="5,3,-1.5">高利率，靠盈余</button>
    <button type="button" data-p="2,9,0">利率被压低，通胀高</button>
  </div>
  <div class="pf-stage f1">
    <svg id="f1-svg" role="img" aria-labelledby="fig1-say"></svg>
  </div>
  <div class="f1-out" aria-live="polite">
    <p class="f1-big"><span>30 年后</span><b id="f1-end">—</b></p>
    <p class="f1-yr" id="f1-yr"></p>
  </div>
  <p class="verdict" id="fig1-say"></p>
  <p class="pf-note">按「债务率今年 =（1 + 利率）÷（1 + 增长率）× 去年的债务率 + 基本赤字率」逐年算。利率和增长率都按当年价格，包含通胀。基本赤字率为负，就是基本盈余。真实世界里三个数每年都在变，这里让它们 30 年不变</p>
</figure>`;

/* ---------- 图 2：美国的债务率，1940—2026（静态） ---------- */
const w2 = D.svg2(false), n2 = D.svg2(true);
const OMB = 'https://www.whitehouse.gov/omb/information-resources/budget/historical-tables/';
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">美国的债务率，1940—2026</span><span class="kind">史料数据</span></figcaption>
  <p class="pf-desc">联邦政府公众持有的债务占 GDP，财年末</p>
  <div class="pf-stage f2">
    <svg class="f2w" viewBox="${w2.vb}" role="img" aria-label="美国联邦政府公众持有债务占 GDP 的比例：二战期间急升，1946 财年 106.1%；此后一路下降，1974 财年 23.2%；1980 年代起回升，2008 年后和 2020 年两次跳升，2026 财年 100%">${w2.inner}</svg>
    <svg class="f2n" viewBox="${n2.vb}" aria-hidden="true">${n2.inner}</svg>
  </div>
  ${tbl('表格：逐年数字（占 GDP，%）', `<table class="bs"><thead><tr><th>财年</th><th>公众持有债务占 GDP</th></tr></thead><tbody>
    ${D.US.concat([[2026, D.US26]]).map(([y, v]) => `<tr><td class="n">${y}</td><td class="n">${v.toFixed(1)}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">1940—2025 财年按白宫预算管理办公室历史表 7.1；2026 财年按国会预算办公室 2026 年 11 月的统计，用虚线接上。国会预算办公室 2026 年 2 月的预测：现行法律不变，2036 年 120%，2056 年 175%，图上不画</p>
</figure>`;

/* ---------- 图 3：同样借欧元，利率差了十几倍（静态） ---------- */
const w3 = D.svg3(false), n3 = D.svg3(true);
const ECB = 'https://data.ecb.europa.eu/data/datasets/IRS';
const months = D.EU.DE.map(d => d[0]);
const at = (k, m) => { const d = D.EU[k].find(x => x[0] === m); return d ? d[1].toFixed(2) : '—'; };
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">同样借欧元，利率差了十几倍</span><span class="kind">史料数据</span></figcaption>
  <p class="pf-desc">10 年期国债利率，月平均，2010—2013 年</p>
  <div class="pf-stage f3">
    <svg class="f3w" viewBox="${w3.vb}" role="img" aria-label="2010 到 2013 年三国 10 年期国债利率：德国一直在 1% 到 3.5% 之间；意大利 2011 年 11 月升到 7.06%；希腊 2012 年 2 月升到 29.24%，3 月换债后曲线断开；2012 年 7 月 26 日德拉吉讲话以后，希腊和意大利的利率都往下走">${w3.inner}</svg>
    <svg class="f3n" viewBox="${n3.vb}" aria-hidden="true">${n3.inner}</svg>
    <ul class="f3-lg" aria-hidden="true"><li><i class="gr"></i>希腊</li><li><i class="it"></i>意大利</li><li><i class="de"></i>德国</li></ul>
  </div>
  ${tbl('表格：逐月数字（%）', `<table class="bs"><thead><tr><th>月份</th><th>希腊</th><th>意大利</th><th>德国</th></tr></thead><tbody>
    ${months.map(m => `<tr><td class="n">${m}</td><td class="n">${at('GR', m)}</td><td class="n">${at('IT', m)}</td><td class="n">${at('DE', m)}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">希腊 2012 年 3 月换债，前后的债券不是同一批，曲线在这里断开。资料来源：ECB statistics，数值未作修改</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S10-09 课文 v1 候选.md'),
  n: 9,
  q: '政府债务什么时候会变成危机？借本国货币和借外国货币，为什么结局完全不同？',
  goal: '能用「利率和增长谁快」说明债务率会越滚越大还是越来越轻；能讲清借本币和借外币的区别，以及市场信心怎样在几天里改变一个国家的借钱成本',
  desc: 'MarketPilot S10-09：日本欠得多却没事，阿根廷欠得少却违约；财政赤字、基本赤字和债务率，利率和增长谁快决定的债务雪球，借本币、借外币和借欧元的区别，英国 2022 年几天里的国债风波，美国的债和中国政府债务的口径。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>资料</b> 开场：国际货币基金组织《世界经济展望》2026 年 10 月数据库，一般政府总债务占 GDP · <a href="${IMF}">IMF DataMapper</a>；日本 10 年期国债利率来自日本财务省。图 2：白宫预算管理办公室历史表 7.1 · <a href="${OMB}">OMB</a>，2026 财年来自美国国会预算办公室。图 3：<a href="${ECB}">ECB Data Portal</a>，资料来源：ECB statistics。图 1 为原创示意，数字都是假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：债务率、德国<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：希腊、雪球的走向<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：起点和要看的点</div>
      <div><b>史实与模型</b>开场、图 2、图 3 是官方统计。图 1 和第二节的国家是本课的假设，不对应任何真实国家</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
