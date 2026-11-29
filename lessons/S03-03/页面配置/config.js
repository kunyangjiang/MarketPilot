// S03-03 课程页配置：课文之外的部分（开场原创图、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S03-03/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、静态柱图和表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S03-03', 'data.js'), 'utf8'), box);
const D = box.window.S0303Data, { f2, usd, pct } = D;
const dc = D.co('dc'), bl = D.co('bl');


/* 开场（形式 D）：两张借条，利率条 = 国债 + 多付的部分 */
const note = (name, o, cls) => `<div class="iou ${cls}" role="group" aria-label="${name}的借条：每张一年后付 $100，今天 ${usd(o.mkt)}，到期收益率 ${pct(o.yld)}，比国债高 ${f2(o.s)} 个百分点">
          <p class="iou-n">${name}<small>一年期零息债券 · 一年后付 $100</small></p>
          <dl class="iou-v"><div><dt>今天的价格</dt><dd>${usd(o.mkt)}</dd></div><div><dt>到期收益率</dt><dd>${pct(o.yld)}</dd></div></dl>
          <div class="iou-b" aria-hidden="true"><i class="t" style="flex-grow:${D.R}"><b>国债 ${f2(D.R)}%</b></i><i class="s" style="flex-grow:${o.s}"></i></div>
          <p class="iou-s">多付 <b>${f2(o.s)}</b> 个百分点</p>
        </div>`;
const hero = `    <figure class="iouf" aria-labelledby="iou-t">
      <p class="iou-k" id="iou-t">同一天，两张一年期借条 · 假设的数</p>
      <div class="iou-g">
        ${note('东川电力', dc, 'dc')}
        ${note('北岭电池', bl, 'bl')}
      </div>
      <p class="iou-f">多付的部分：北岭电池是东川电力的约 ${(bl.s / dc.s).toFixed(1)} 倍；总利率只差约 ${(bl.yld / dc.yld).toFixed(1)} 倍</p>
    </figure>`;

/* 图 1 静态柱图：每家两根（只补偿平均损失时的利差 / 市场利差）。宽屏竖柱，窄屏横条 */
const BARS = [['dc', '东川电力', dc], ['bl', '北岭电池', bl]];
const MAX = 4.5;
function fig1Wide() {
  const W = 640, H = 316, L = 56, B = 250, T = 30, bw = 84, y = v => B - v / MAX * (B - T);
  const g = [`<defs><pattern id="f1h-w" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="hb"/><line x1="0" y1="0" x2="0" y2="7" class="hl"/></pattern></defs>`];
  [0, 1, 2, 3, 4].forEach(v => g.push(`<line class="gd" x1="${L}" x2="${W - 20}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`));
  g.push(`<text class="axl" x="${L}" y="16">个百分点</text>`);
  BARS.forEach(([k, name, o], i) => {
    const cx = L + (W - 20 - L) * (i + 0.5) / 2, x1 = cx - bw - 6, x2 = cx + 6;
    g.push(`<rect class="bf" x="${x1}" y="${y(o.fairSpread).toFixed(1)}" width="${bw}" height="${(B - y(o.fairSpread)).toFixed(1)}" rx="3"/>`);
    g.push(`<text class="bv" x="${x1 + bw / 2}" y="${(y(o.fairSpread) - 6).toFixed(1)}" text-anchor="middle">${f2(o.fairSpread)}</text>`);
    g.push(`<rect class="bm" x="${x2}" y="${y(o.s).toFixed(1)}" width="${bw}" height="${(B - y(o.s)).toFixed(1)}" rx="3" fill="url(#f1h-w)"/>`);
    g.push(`<text class="bv" x="${x2 + bw / 2}" y="${(y(o.s) - 6).toFixed(1)}" text-anchor="middle">${f2(o.s)}</text>`);
    g.push(`<text class="bl" x="${x1 + bw / 2}" y="${B + 16}" text-anchor="middle">只补偿平均损失</text><text class="bl" x="${x2 + bw / 2}" y="${B + 16}" text-anchor="middle">市场利差</text>`);
    g.push(`<text class="bn" x="${cx}" y="${B + 36}" text-anchor="middle">${name}</text>`);
    g.push(`<text class="gp" x="${cx}" y="${B + 54}" text-anchor="middle">差额 ${f2(o.gap)} · 预期违约损失约占 ${Math.round(o.share * 100)}%</text>`);
  });
  g.push(`<line class="ax0" x1="${L}" x2="${W - 20}" y1="${B}" y2="${B}"/>`);
  return `<svg class="vw" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}
function fig1Tall() {
  const W = 340, L = 12, R = 316, rh = 30, gap = 22, top = 14;
  const x = v => L + v / MAX * (R - L);
  const g = [`<defs><pattern id="f1h-n" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="hb"/><line x1="0" y1="0" x2="0" y2="7" class="hl"/></pattern></defs>`];
  let yy = top;
  BARS.forEach(([k, name, o]) => {
    g.push(`<text class="bn" x="${L}" y="${yy + 14}">${name}</text>`);
    yy += 22;
    g.push(`<text class="bl" x="${L}" y="${yy + 10}">只补偿平均损失</text>`);
    g.push(`<rect class="bf" x="${L}" y="${yy + 14}" width="${Math.max(2, x(o.fairSpread) - L).toFixed(1)}" height="${rh - 8}" rx="3"/><text class="bv" x="${(x(o.fairSpread) + 6).toFixed(1)}" y="${yy + 14 + 15}">${f2(o.fairSpread)}</text>`);
    yy += rh + 14;
    g.push(`<text class="bl" x="${L}" y="${yy + 10}">市场利差</text>`);
    g.push(`<rect class="bm" x="${L}" y="${yy + 14}" width="${(x(o.s) - L).toFixed(1)}" height="${rh - 8}" rx="3" fill="url(#f1h-n)"/><text class="bv" x="${(x(o.s) + 6).toFixed(1)}" y="${yy + 14 + 15}">${f2(o.s)}</text>`);
    yy += rh + 14;
    g.push(`<text class="gp" x="${L}" y="${yy + 12}">差额 ${f2(o.gap)}</text><text class="gp" x="${L}" y="${yy + 30}">预期违约损失约占市场利差 ${Math.round(o.share * 100)}%</text>`);
    yy += 30 + gap;
  });
  return `<svg class="vn" viewBox="0 0 ${W} ${yy - gap + 6}" aria-hidden="true">${g.join('')}</svg>`;
}

/* 图 1 表格视图：两个快捷按钮的读数 */
const T1 = [
  ['违约概率', o => pct(o.p, o.p < 1 ? 1 : 0)], ['违约损失率', o => pct(o.L, 0)], ['预期违约损失', o => pct(o.el)], ['平均拿回', o => usd(o.back)], ['精算价', o => usd(o.fair)], ['精算收益率', o => pct(o.fairYield)],
  ['只补偿平均损失时的利差', o => f2(o.fairSpread)], ['市场利差', o => f2(o.s)], ['市场价', o => usd(o.mkt)], ['差额', o => f2(o.gap)], ['价格里隐含的违约概率', o => pct(o.q)], ['隐含 ÷ 假设', o => '约 ' + (o.mult < 2 ? o.mult.toFixed(1) : Math.round(o.mult)) + ' 倍']
];
const f1rows = T1.map(([k, f]) => `<tr><td>${k}</td><td class="n">${f(dc)}</td><td class="n">${f(bl)}</td></tr>`).join('');

/* 图 2 表格视图与窄屏版 */
const SEG = [['el', '预期违约损失', 'bf'], ['tax', '州税（4% 有效州税率）', 'bt'], ['rest', '其余部分', 'bo']];
const f2rows = D.ELT.map(e => `<tr><td>${e.k} 级</td><td class="n">${f2(e.tot, 3)}</td><td class="n">${f2(e.el, 3)}</td><td class="n">${f2(e.tax, 3)}</td><td class="n">${f2(e.rest, 3)}</td></tr>`).join('');
function fig2Wide() {
  const W = 640, L = 56, R = 600, MX = 1.3, x = v => L + v / MX * (R - L), bh = 46;
  const g = [`<defs><pattern id="f2h-w" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="hb"/><line x1="0" y1="0" x2="0" y2="7" class="hl"/></pattern></defs>`];
  [0, 0.5, 1].forEach(v => g.push(`<line class="gd" x1="${x(v)}" x2="${x(v)}" y1="14" y2="206"/><text class="ax" x="${x(v)}" y="226" text-anchor="middle">${v}</text>`));
  g.push(`<text class="axl" x="${R}" y="244" text-anchor="end">个百分点</text>`);
  D.ELT.forEach((e, i) => {
    const y0 = 28 + i * 86; let a = 0;
    g.push(`<text class="bn" x="${L - 8}" y="${y0 + bh / 2 + 5}" text-anchor="end">${e.k} 级</text>`);
    SEG.forEach(([k, lab, cls]) => {
      const v = e[k], w = x(a + v) - x(a);
      g.push(`<rect class="${cls}" x="${x(a).toFixed(1)}" y="${y0}" width="${w.toFixed(1)}" height="${bh}"${cls === 'bt' ? ' fill="url(#f2h-w)"' : ''}/>`);
      g.push(`<text class="sv${cls === 'bf' ? ' w' : ''}" x="${(x(a) + w / 2).toFixed(1)}" y="${y0 + bh / 2 + 4}" text-anchor="middle">${f2(v, 3)}</text>`);
      a += v;
    });
    g.push(`<text class="bv" x="${(x(e.tot) + 8).toFixed(1)}" y="${y0 + bh / 2 + 5}">${f2(e.tot, 3)}</text>`);
    g.push(`<text class="gp" x="${L}" y="${y0 + bh + 16}">预期违约损失约占 ${Math.round(e.share * 100)}%</text>`);
  });
  return `<svg class="vw" viewBox="0 0 ${W} 250" aria-hidden="true">${g.join('')}</svg>`;
}
function fig2Tall() {
  const W = 340, L = 12, R = 300, MX = 0.6, x = v => L + v / MX * (R - L);
  const g = [`<defs><pattern id="f2h-n" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="hb"/><line x1="0" y1="0" x2="0" y2="7" class="hl"/></pattern></defs>`];
  let yy = 12;
  D.ELT.forEach(e => {
    g.push(`<text class="bn" x="${L}" y="${yy + 14}">${e.k} 级 · 实际利差 ${f2(e.tot, 3)}</text>`); yy += 24;
    SEG.forEach(([k, lab, cls]) => {
      g.push(`<text class="bl" x="${L}" y="${yy + 10}">${lab}</text>`);
      g.push(`<rect class="${cls}" x="${L}" y="${yy + 14}" width="${(x(e[k]) - L).toFixed(1)}" height="20" rx="3"${cls === 'bt' ? ' fill="url(#f2h-n)"' : ''}/><text class="bv" x="${(x(e[k]) + 6).toFixed(1)}" y="${yy + 29}">${f2(e[k], 3)}</text>`);
      yy += 44;
    });
    g.push(`<text class="gp" x="${L}" y="${yy + 8}">预期违约损失约占 ${Math.round(e.share * 100)}%</text>`); yy += 34;
  });
  return `<svg class="vn" viewBox="0 0 ${W} ${yy}" aria-hidden="true">${g.join('')}</svg>`;
}
const key2 = `<p class="f-key" aria-hidden="true"><span class="k-f"></span>预期违约损失<span class="k-t"></span>州税<span class="k-o"></span>其余部分</p>`;

const rng = (id, lab, min, max, step, val, unit) => `<div class="calc-i"><label for="${id}">${lab}</label><div class="calc-r"><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"><span class="nb"><input type="number" id="${id}-n" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${lab}，${unit}"><em>${unit}</em></span></div></div>`;

module.exports = {
  md: path.join(__dirname, '..', 'S03-03 课文 v1 候选.md'),
  n: 3,
  q: '违约的可能性怎样变成利率的一部分？',
  goal: '能区分信用利差中的预期违约损失、对承担信用风险的额外补偿和流动性等其他成分，并说明评级是什么、不是什么',
  desc: 'MarketPilot S03-03：信用利差是公司债收益率比国债多出的部分。只补偿平均违约损失时该多付多少，多出来的一大块是什么：坏年景里的违约扎堆、流动性、税；信用利差之谜的争论，以及评级是什么、不是什么。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>数据</b> 图 2：Elton、Gruber、Agrawal 和 Mann 工作论文（1999 年 9 月 24 日修订版）的表 I、表 VI、表 VII，经推算 · 开场与课内各图均为原创示意；东川电力、北岭电池是虚构的，国债收益率、违约概率、违约损失率与市场价格都是假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：只补偿平均损失的部分<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色斜纹：市场利差、州税<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：差额、当前读数<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：其他或隐含的部分</div>
      <div><b>史实与模型</b>东川电力、北岭电池是虚构的；图 1 和开场的价格、违约概率、违约损失率、国债收益率 4.00% 都是假设。图 2 是一项真实研究（工作论文）在特定样本和税率假设下的分法，不是所有公司债的通用分法。图 3 对照的是各项研究的结论，没有数据</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">两张借条：精算价与市场价</span><span class="kind model">假设 · 教学模型</span></figcaption>
  <p class="pf-desc">只补偿平均损失时该多付多少，和市场实际多付多少</p>
  <div class="pf-stage f1">${fig1Wide()}${fig1Tall()}</div>
  <div class="calc" id="fig1-calc" role="group" aria-label="计算器：改动三个假设，看两个利差和差额">
    <div class="ctl calc-h"><span class="calc-t">自己改改看</span><span class="seg" role="group" aria-label="课文里的两家公司"><button type="button" data-c="dc" aria-pressed="true">东川电力</button><button type="button" data-c="bl" aria-pressed="false">北岭电池</button></span></div>
    <div class="calc-in">
      ${rng('c-p', '违约概率', 0, 10, 0.05, dc.p, '%')}
      ${rng('c-l', '违约损失率', 0, 100, 5, dc.L, '%')}
      ${rng('c-s', '市场利差', 0, 10, 0.05, dc.s, '个百分点')}
    </div>
    <p class="calc-r0">一年期国债收益率固定为 4.00%（假设）</p>
    <dl class="outs calc-o" aria-live="polite">
      <div><dt>预期违约损失</dt><dd id="o-el"></dd></div>
      <div><dt>平均拿回（每张 $100）</dt><dd id="o-back"></dd></div>
      <div><dt>精算价</dt><dd id="o-fair"></dd></div>
      <div><dt>只补偿平均损失时的利差</dt><dd id="o-fs"></dd></div>
      <div><dt>市场价</dt><dd id="o-mkt"></dd></div>
      <div class="me"><dt>差额</dt><dd id="o-gap"></dd></div>
      <div><dt>价格里隐含的违约概率</dt><dd id="o-q"></dd></div>
      <div><dt>隐含 ÷ 假设</dt><dd id="o-m"></dd></div>
    </dl>
  </div>
  <p class="pf-note">全部数字为本课假设：国债收益率 4.00%，一年期零息债券，东川电力是虚构公司。利差单位是个百分点</p>
  <details class="tbl"><summary>表格：两家公司的读数</summary><div class="tblw"><table class="bs"><thead><tr><th></th><th>东川电力</th><th>北岭电池</th></tr></thead><tbody>${f1rows}</tbody></table></div></details>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一项研究怎样拆 10 年期公司债利差</span><span class="kind">研究数字 · 工作论文</span></figcaption>
  <p class="pf-desc">10 年期工业公司债，1987–1996 年平均，单位：个百分点</p>
  <div class="pf-stage f2">${fig2Wide()}${fig2Tall()}${key2}</div>
  <p class="pf-note">这是一项研究在特定样本和税率假设下的分法；作者说明他们用的是买入报价，利差大约被高估 0.10 个百分点；换一项研究、换一种方法，分法会不同。来源：Elton、Gruber、Agrawal 和 Mann，工作论文，1999</p>
  <details class="tbl"><summary>表格：A 级与 BBB 级的分法</summary><div class="tblw"><table class="bs"><thead><tr><th>评级</th><th>实际利差</th><th>预期违约损失</th><th>州税（4% 有效州税率）</th><th>其余部分</th></tr></thead><tbody>${f2rows}</tbody></table></div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">同一个问题，两种回答</span><span class="kind">研究综述</span></figcaption>
  <p class="pf-desc">投资级公司债的利差，违约能不能解释</p>
  <div class="pf-stage f3">
    <div class="f3-c l"><p class="f3-h">投资级利差明显大于违约所能解释的</p><ul><li>Elton 等（工作论文，1999）</li><li>Huang 和 Huang（工作论文，2002 起）</li><li>Chen 等（据旧金山联储 2010 年文章介绍）</li><li>Bai 等（2020）</li><li>Huang 等（2025）</li></ul></div>
    <div class="f3-c r"><p class="f3-h">用更长的违约历史后，投资级没有明显差距</p><ul><li>Feldhütter 和 Schaefer（2018）</li></ul></div>
    <div class="f3-d"><p class="f3-h">分歧在哪里</p><ul><li>用什么当基准</li><li>违约率取哪段历史</li><li>模型按账面还是市值校准</li></ul></div>
    <div class="f3-a"><p class="f3-h">两边都同意</p><p>对国债的利差里，有不属于违约的成分</p></div>
  </div>
</figure>`
  }
};
