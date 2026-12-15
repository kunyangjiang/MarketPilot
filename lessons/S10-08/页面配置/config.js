// S10-08 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S10-08/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 3 和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S10-08', 'data.js'), 'utf8'), box);
const D = box.window.S1008Data, SL = D.SL;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const stepParts = '<div class="pf-now" aria-live="polite"></div>\n  ' + ctrl + '\n  <ol class="pf-steps"></ol>';
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;
const seg = (k, lab, items, v0) => `<span class="sg"><span class="sgl" id="${k}-l">${lab}</span><span class="seg" role="radiogroup" aria-labelledby="${k}-l">${items.map(([v, t]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === v0}" tabindex="${v === v0 ? 0 : -1}">${t}</button>`).join('')}</span></span>`;

/* ---------- 开场：形式 C，特里芬 1959 年 10 月 28 日在国会联合经济委员会的口头陈述（第 2931 页，原文节选，重新排版） ---------- */
const JEC = 'https://fraser.stlouisfed.org/title/employment-growth-price-levels-1242/part-9a--constructive-suggestions-reconciling-simultaneously-obtaining-three-objectives-maximum-employment-adequate-rate-growth-substantial-stability-price-level-3631';
const hero = `    <figure class="pr" aria-labelledby="pr-cap">
      <div class="pr-doc" lang="en">
        <p class="pr-org">Joint Economic Committee · Hearings</p>
        <p class="pr-meta"><span>Statement of Robert Triffin</span><span>October 28, 1959</span></p>
        <p class="pr-p">Circumstances are undoubtedly different today. Yet two problems are inescapable:</p>
        <p class="pr-p">The first is that the elimination of our overall balance of payments deficits would … deprive thereby the rest of the world of the <mark>major source by far—two-thirds to three-fourths—</mark>from which the international liquidity requirements of an expanding world economy have been met in recent years …</p>
        <p class="pr-p">The second is that the <mark>huge legacy of short-term foreign indebtedness</mark> already inherited by us from the past is likely to place a heavy handicap on sound policies for economic growth and stability in this country.</p>
        <p class="pr-p">… Can we find a way out of the <mark>double dilemma</mark> which I have just mentioned?</p>
      </div>
      <div class="pr-side">
        <p class="pr-k">两个躲不开的问题<small>特里芬在国会作证，1959 年 10 月 28 日下午</small></p>
        <dl class="pr-n">
          <div><dt>止住美元流出</dt><dd>⅔–¾<span>世界新增储备的来源就断了</span></dd></div>
          <div><dt>不止住</dt><dd>短期外债<span>越积越多，束缚美国自己</span></dd></div>
        </dl>
        <p class="pr-t">他管这叫「双重两难」</p>
        <figcaption id="pr-cap"><a href="${JEC}">国会联合经济委员会听证记录，第 2931 页 · 原文节选，重新排版</a></figcaption>
      </div>
    </figure>`;

/* ---------- 图 1：一百万美元的回程（分步） ---------- */
// 节点 [键, x, y, 宽, 高, 文字行]；箭头 {s 步, 折线点, 文字, 文字位置, 是否带箭头, 类}
const LAY = {
  w: {
    W: 760, H: 388,
    regions: [['中国', 0, 466], ['美国', 516, 760]],
    nodes: [['hy', 24, 40, 180, 56, ['海晏电器', '宁波']], ['mk', 556, 40, 180, 56, ['美国的连锁超市']], ['bk', 24, 160, 180, 52, ['国内的银行']],
      ['h1', 10, 268, 140, 56, ['进口芯片', '的公司']], ['h2', 165, 268, 140, 56, ['银行', '自己留着']], ['h3', 320, 268, 140, 56, ['人民银行', '外汇储备']],
      ['us', 556, 268, 180, 100, ['美国的资产', '存款 · 国债', '股票和债券']]],
    arrows: [
      { s: 1, p: [[204, 58], [556, 58]], t: '① 电水壶', at: [380, 50, 'middle'], c: 'goods' },
      { s: 1, p: [[556, 82], [204, 82]], t: '① 100 万美元', at: [380, 102, 'middle'] },
      { s: 2, p: [[84, 96], [84, 160]], t: '② 美元', at: [76, 133, 'end'] },
      { s: 2, p: [[144, 160], [144, 96]], t: '② 人民币', at: [152, 133, 'start'], c: 'rmb' },
      { s: 3, p: [[114, 212], [80, 268]] },
      { s: 3, p: [[114, 212], [235, 268]] },
      { s: 3, p: [[114, 212], [390, 268]], t: '③ 美元转手', at: [268, 232, 'start'] },
      { s: 4, p: [[80, 324], [80, 352]], plain: 1 },
      { s: 4, p: [[235, 324], [235, 352]], plain: 1 },
      { s: 4, p: [[390, 324], [390, 352]], plain: 1 },
      { s: 4, p: [[80, 352], [556, 352]], t: '④ 存进美国的银行，买成美国的资产', at: [318, 376, 'middle'] }
    ]
  },
  n: {
    W: 340, H: 574,
    tags: [['美国', 14, 16], ['中国', 14, 144], ['美国', 14, 500]],
    nodes: [['mk', 70, 22, 200, 48, ['美国的连锁超市']], ['hy', 70, 150, 200, 56, ['海晏电器', '宁波']], ['bk', 70, 262, 200, 48, ['国内的银行']],
      ['h1', 10, 370, 100, 56, ['进口芯片', '的公司']], ['h2', 120, 370, 100, 56, ['银行', '自己留着']], ['h3', 230, 370, 100, 56, ['人民银行', '外汇储备']],
      ['us', 70, 482, 200, 84, ['美国的资产', '存款 · 国债', '股票和债券']]],
    arrows: [
      { s: 1, p: [[130, 150], [130, 70]], t: '① 电水壶', at: [122, 115, 'end'], c: 'goods' },
      { s: 1, p: [[210, 70], [210, 150]], t: '① 100 万美元', at: [218, 115, 'start'] },
      { s: 2, p: [[130, 206], [130, 262]], t: '② 美元', at: [122, 239, 'end'] },
      { s: 2, p: [[210, 262], [210, 206]], t: '② 人民币', at: [218, 239, 'start'], c: 'rmb' },
      { s: 3, p: [[170, 310], [60, 370]], t: '③ 美元转手', at: [96, 334, 'end'] },
      { s: 3, p: [[170, 310], [170, 370]] },
      { s: 3, p: [[170, 310], [280, 370]] },
      { s: 4, p: [[60, 426], [60, 452]], plain: 1 },
      { s: 4, p: [[280, 426], [280, 452]], plain: 1 },
      { s: 4, p: [[60, 452], [280, 452]], plain: 1 },
      { s: 4, p: [[170, 426], [170, 482]], t: '④ 变成美国的资产', at: [178, 472, 'start'] }
    ]
  }
};
const STEP_OF = { hy: 1, mk: 1, bk: 2, h1: 3, h2: 3, h3: 3, us: 4 };
function flowSvg(k) {
  const L = LAY[k], mk = 'f1a' + k, g = [];
  g.push(`<defs><marker id="${mk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="ah"/></marker></defs>`);
  (L.regions || []).forEach(([t, x0, x1]) => g.push(`<rect class="rg" x="${x0}" y="0" width="${x1 - x0}" height="${L.H}" rx="16"/><text class="rgl" x="${x0 + 14}" y="24">${t}</text>`));
  (L.tags || []).forEach(([t, x, y]) => g.push(`<text class="rgl" x="${x}" y="${y}">${t}</text>`));
  L.nodes.forEach(([id, x, y, w, h, lines]) => {
    const cy = y + h / 2, lh = lines.length > 2 ? 20 : 21;
    g.push(`<g class="bx bx-${id}" data-s="${STEP_OF[id]}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/>${lines.map((s, j) => `<text class="${j ? 'sub' : ''}" x="${x + w / 2}" y="${Math.round(cy + 5 + (j - (lines.length - 1) / 2) * lh)}" text-anchor="middle">${s}</text>`).join('')}</g>`);
  });
  L.arrows.forEach(A => {
    const pts = A.p.map(q => q.join(',')).join(' ');
    g.push(`<g class="aw${A.c ? ' ' + A.c : ''}" data-s="${A.s}"><polyline points="${pts}"${A.plain ? '' : ` marker-end="url(#${mk})"`}/>${A.t ? `<text x="${A.at[0]}" y="${A.at[1]}" text-anchor="${A.at[2]}">${A.t}</text>` : ''}</g>`);
  });
  return `<svg class="f1${k}" viewBox="0 0 ${L.W} ${L.H}" role="img" aria-label="海晏电器把电水壶卖给美国的超市，收到 100 万美元；美元卖给国内的银行换成人民币，再转到进口商、银行自己或人民银行手里，最后存进美国的银行或买成美国的国债、股票和债券">${g.join('')}</svg>`;
}
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">一百万美元的回程</span><span class="kind model">假设</span></figcaption>
  <p class="pf-desc">海晏电器和这笔货款是本课的假设。点「下一步」，看这 100 万美元最后落在哪里</p>
  <div class="pf-stage f1">
    ${flowSvg('w')}
    ${flowSvg('n')}
    <div class="f1-sum" data-s="5">
      <p><b>货物</b>走一趟，从中国到美国</p>
      <p><b>美元</b>转一圈，回到美国，变成美国欠别人的债和美国的产权</p>
    </div>
  </div>
  ${stepParts}
  <p class="pf-note">简化：真实的外汇储备有多种货币，也不全买国债；企业和银行也会留着美元。不管走哪条路，美元最后几乎都变成某种美国的资产</p>
</figure>`;

/* ---------- 图 2：两个国家，两本账（交互） ---------- */
const range = (id, lab, v) => `<label class="rg2" for="${id}"><span class="rgt">${lab}</span><input type="range" id="${id}" min="0" max="${SL.max}" step="${SL.step}" value="${v}"><output for="${id}" id="${id}-o">${v}</output></label>`;
const ledgerCard = (k, name) => `<div class="led" id="led-${k}"><p class="ledh">${name}</p>
      <div class="lrow"><span class="lk">经常账户</span><span class="bar" aria-hidden="true"><i></i></span><b id="${k}-ca">—</b></div>
      <div class="lrow"><span class="lk">金融账户</span><span class="bar" aria-hidden="true"><i></i></span><b id="${k}-fa">—</b></div>
      <p class="lsay" id="${k}-say"></p></div>`;
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">两个国家，两本账</span><span class="kind model">假设</span></figcaption>
  <p class="pf-desc">世界上只有甲、乙两国，只和对方做生意，数字是假设，单位「亿」。拖动滑块，看两本账怎样一起变</p>
  <div class="ctl f2-ctl">
    ${seg('fig2-m', '从哪边看', [['trade', '看买卖'], ['save', '看储蓄和投资']], 'trade')}
  </div>
  <div class="f2-in" data-m="trade">
    ${range('f2-x', '甲国卖给乙国', SL.a0)}
    ${range('f2-m', '甲国从乙国买', SL.b0)}
  </div>
  <div class="f2-in" data-m="save" hidden>
    ${range('f2-s', '甲国的储蓄', SL.a0)}
    ${range('f2-i', '甲国的投资', SL.b0)}
  </div>
  <div class="f2-ledgers" aria-live="polite">
    ${ledgerCard('a', '甲国')}
    ${ledgerCard('b', '乙国')}
  </div>
  <p class="verdict" id="fig2-say"></p>
  <p class="pf-note">资本账户和误差与遗漏都按 0。经常账户为正是顺差；金融账户为正，是这一年净增加了对外国的资产，也就是借给了外国。真实世界有很多国家，一国的顺差可以对着好几个国家的逆差</p>
</figure>`;

/* ---------- 图 3：贸易是顺差，美元还在流出（静态） ---------- */
const w3 = D.svg3(false), n3 = D.svg3(true);
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">贸易是顺差，美元还在流出</span><span class="kind">史料数据</span></figcaption>
  <p class="pf-desc">美国，1950 到 1971 年，单位亿美元</p>
  <div class="pf-stage f3">
    <svg class="f3w" viewBox="${w3.vb}" role="img" aria-label="1950 到 1970 年，美国货物贸易差额年年在零线以上，1971 年降到负 27 亿；1960 到 1971 年，流动性口径的国际收支总差额年年在零线以下，1971 年是负 220 亿">${w3.inner}</svg>
    <svg class="f3n" viewBox="${n3.vb}" aria-hidden="true">${n3.inner}</svg>
    <ul class="f3-lg" aria-hidden="true"><li><i class="mb"></i>货物贸易差额</li><li><i class="ql"></i>国际收支总差额（流动性口径）</li></ul>
  </div>
  ${tbl('表格：逐年数字（单位：亿美元）', `<table class="bs"><thead><tr><th>年</th><th>货物贸易差额</th><th>国际收支总差额（流动性口径）</th></tr></thead><tbody>
    ${D.T.map(d => `<tr><td class="n">${d.y}</td><td class="n">${D.sg(D.yi(d.m))}</td><td class="n">${d.q === null ? '—' : D.sg(D.yi(d.q))}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">数字按 1973 年《总统经济报告》表 C-87 当时公布的数，百万美元除以 100 后取整，后来的修订没有采用。流动性口径的总差额，这张表从 1960 年起才列。1971 年的总差额是 −220 亿，超出图的下边，用箭头标出</p>
</figure>`;

const SRC3 = 'https://fraser.stlouisfed.org/files/docs/publications/ERP/1973/ERP_1973.pdf';
module.exports = {
  md: path.join(__dirname, '..', 'S10-08 课文 v1 候选.md'),
  n: 8,
  q: '一国的贸易账和资金账为什么总要对上？一种货币要当全世界的储备，发行国要付出什么代价？',
  goal: '能用「两本账必然对上」说明顺差国为什么一定在对外放款；能讲清特里芬难题在金本位下的原始形式，以及它在今天是否还成立的争议',
  desc: 'MarketPilot S10-08：一笔美元货款怎样回到美国，经常账户和金融账户为什么总要对上，逆差是不是吃亏，特里芬 1959 年在国会说的双重两难，黄金退场以后难题还在不在，以及中国站在这道难题的另一头。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场：美国国会联合经济委员会听证记录 <i>Employment, Growth, and Price Levels</i>，第 9A 部分，1959 年，第 2931 页，特里芬的口头陈述，原文节选，按原文重新排版，没有改动文字 · <a href="${JEC}">FRASER，圣路易斯联储</a>。图 3 的数字来自 1973 年《总统经济报告》表 C-87 · <a href="${SRC3}">FRASER</a>。图 1、图 2 为原创示意，海晏电器和两国账本里的数字都是本课的假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：美元的去向、货物贸易差额<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：货物、国际收支总差额<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>开场是特里芬 1959 年 10 月 28 日在国会作证的原文节选。图 3 是 1973 年官方公布的数字。图 1 的海晏电器、图 2 的甲乙两国都是本课的假设，不对应任何真实企业或国家</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
