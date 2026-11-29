// S06-04 课程页配置：课文之外的部分（开场排版、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S06-04/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 1、图 3 的静态 SVG 与各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S06-04', 'data.js'), 'utf8'), box);
const D = box.window.S0604Data, f3 = D.f3;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const fx = v => v.toFixed(1);
const PAT = id => `<defs><pattern id="${id}" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="7" height="7" class="hb"/><line x1="0" y1="0" x2="0" y2="7" class="hl"/></pattern></defs>`;

/* ---------- 图 1：三组柱。宽屏竖柱，窄屏横条；每组带 data-s，按步亮出 ---------- */
const MAX1 = 0.16;
function fig1Wide() {
  const W = 640, H = 300, L = 54, R = 620, T = 28, B = 250;
  const y = v => B - v / MAX1 * (B - T), gw = (R - L) / 3, bw = 62;
  const g = [PAT('f1hw')];
  for (const v of [0, 0.05, 0.10, 0.15]) g.push(`<line class="g" x1="${L}" x2="${R}" y1="${fx(y(v))}" y2="${fx(y(v))}"/><text class="ax" x="${L - 8}" y="${fx(y(v) + 4)}" text-anchor="end">${v.toFixed(2)}</text>`);
  D.groups.forEach((d, i) => {
    const cx = L + gw * (i + 0.5), x1 = cx - bw - 4, x2 = cx + 4;
    g.push(`<text class="gl" x="${fx(cx)}" y="${B + 26}" text-anchor="middle">${d.label}</text>`);
    const s = [`<rect class="bg" x="${fx(x1)}" y="${fx(y(d.pgr))}" width="${bw}" height="${fx(B - y(d.pgr))}"/>`,
      `<rect class="bl" x="${fx(x2)}" y="${fx(y(d.plr))}" width="${bw}" height="${fx(B - y(d.plr))}" fill="url(#f1hw)"/>`,
      `<text class="bv" x="${fx(x1 + bw / 2)}" y="${fx(y(d.pgr) - 8)}" text-anchor="middle">${f3(d.pgr)}</text>`,
      `<text class="bv" x="${fx(x2 + bw / 2)}" y="${fx(y(d.plr) - 8)}" text-anchor="middle">${f3(d.plr)}</text>`];
    if (i === 0) s.push(`<text class="rt" x="${fx(cx)}" y="${fx(y(d.pgr) - 30)}" text-anchor="middle">约 ${D.ratioYear} 倍</text>`);
    if (d.plr > d.pgr) s.push(`<text class="rv" x="${fx(cx)}" y="${fx(y(d.plr) - 30)}" text-anchor="middle">反过来</text>`);
    g.push(`<g data-s="${i + 1}">${s.join('')}</g>`);
  });
  g.push(`<line class="ax0" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`);
  return `<svg class="f1w" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}
function fig1Narrow() {
  const W = 340, L = 12, R = 280, T = 26, gh = 92, bh = 22, H = T + gh * 3 + 6;
  const x = v => L + v / MAX1 * (R - L);
  const g = [PAT('f1hn')];
  D.groups.forEach((d, i) => {
    const y0 = T + gh * i;
    g.push(`<text class="gl" x="${L + 6}" y="${y0 + 2}">${d.label}</text>`);
    const s = [`<rect class="bg" x="${L}" y="${y0 + 12}" width="${fx(x(d.pgr) - L)}" height="${bh}"/>`,
      `<text class="bv" x="${fx(x(d.pgr) + 6)}" y="${y0 + 28}">${f3(d.pgr)}</text>`,
      `<rect class="bl" x="${L}" y="${y0 + 12 + bh + 6}" width="${fx(x(d.plr) - L)}" height="${bh}" fill="url(#f1hn)"/>`,
      `<text class="bv" x="${fx(x(d.plr) + 6)}" y="${y0 + 28 + bh + 6}">${f3(d.plr)}</text>`];
    if (i === 0) s.push(`<text class="rt" x="${R + 50}" y="${y0 + 2}" text-anchor="end">约 ${D.ratioYear} 倍</text>`);
    if (d.plr > d.pgr) s.push(`<text class="rv" x="${R + 50}" y="${y0 + 2}" text-anchor="end">反过来</text>`);
    g.push(`<g data-s="${i + 1}">${s.join('')}</g>`);
  });
  g.push(`<line class="ax0" x1="${L}" x2="${L}" y1="${T - 4}" y2="${H - 4}"/>`);
  return `<svg class="f1n" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}

/* ---------- 图 3：三根柱。宽窄两份同一套几何，只改尺寸 ---------- */
function fig3Svg(narrow) {
  const W = narrow ? 340 : 640, H = narrow ? 270 : 290, L = narrow ? 8 : 40, R = W - (narrow ? 8 : 40), T = 54, B = H - 36;
  const y = v => B - v / 100 * (B - T), n = D.bars.length, slot = (R - L) / n, bw = narrow ? 76 : 120;
  const cx = i => L + slot * (i + 0.5);
  const g = [`<line class="ax0" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`];
  D.bars.forEach((b, i) => {
    g.push(`<text class="gl" x="${fx(cx(i))}" y="${B + 22}" text-anchor="middle">${narrow ? ['样本期', '发表之前', '发表之后'][i] : b.label}</text>`);
    const s = [`<rect class="${i ? 'b2' : 'b1'}" x="${fx(cx(i) - bw / 2)}" y="${fx(y(b.v))}" width="${bw}" height="${fx(B - y(b.v))}"/>`,
      `<text class="bv" x="${fx(cx(i))}" y="${fx(i ? y(b.v) + 24 : y(b.v) - 10)}" text-anchor="middle">${i ? '约 ' : ''}${b.v}%</text>`];
    if (i === 0) s.push(`<text class="in" x="${fx(cx(i))}" y="${fx(y(b.v) + 26)}" text-anchor="middle">${narrow ? '每月约' : '平均每月约'}</text><text class="in" x="${fx(cx(i))}" y="${fx(y(b.v) + 44)}" text-anchor="middle">${D.IN}%</text>`);
    if (i > 0) {
      const prev = D.bars[i - 1].v, xa = cx(i - 1) + bw / 2;
      s.push(`<line class="dl" x1="${fx(xa)}" x2="${fx(cx(i) + bw / 2)}" y1="${fx(y(prev))}" y2="${fx(y(prev))}"/>`);
      s.push(`<rect class="drop" x="${fx(cx(i) - bw / 2)}" y="${fx(y(prev))}" width="${bw}" height="${fx(y(b.v) - y(prev))}"/>`);
      s.push(`<text class="dv" x="${fx(cx(i))}" y="${fx((y(prev) + y(b.v)) / 2 + 5)}" text-anchor="middle">${i === 1 ? '−' + D.dropOut : '−' + D.pubOnly}%</text>`);
    }
    if (i === n - 1) s.push(`<text class="nz" x="${fx(cx(i))}" y="${fx(y(b.v) + 48)}" text-anchor="middle">没有降到 0</text>`);
    g.push(`<g data-s="${i + 1}">${s.join('')}</g>`);
  });
  return `<svg class="${narrow ? 'f3n' : 'f3w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}

const pct1 = v => (v * 100).toFixed(1) + '%';
const Y = D.groups[0];
const after = (2.35 + 1.06).toFixed(1);

module.exports = {
  md: path.join(__dirname, '..', 'S06-04 课文 v1 候选.md'),
  n: 4,
  q: '行为偏差的证据有多强？个体犯错是否必然导致价格出错？',
  goal: '能举出两三项有交易数据支持的行为规律，并说明从个体偏差到价格偏离之间还缺哪一步',
  desc: 'MarketPilot S06-04：券商账户记录里的三项行为规律：处置效应、过度交易、注意力驱动的买入；个人的错误要彼此相关、套利又受限制，才会留在价格里；回报规律在论文发表后缩水一半以上，却没有消失。',
  scripts: ['data.js'],
  hero: `    <figure class="h64" aria-labelledby="h64-cap">
      <p class="h64-big" aria-hidden="true"><b>10,000</b><span>个账户<br>1987 至 1993 年</span></p>
      <p class="h64-k" id="h64-cap">卖股票的那一天，手里的股票被卖掉了多少</p>
      <dl class="h64-n">
        <div><dt>赚钱的股票</dt><dd>${pct1(Y.pgr)}</dd></div>
        <div class="lo"><dt>亏钱的股票</dt><dd>${pct1(Y.plr)}</dd></div>
      </dl>
      <p class="h64-sum">卖掉的那批赚钱股票，之后一年比留下的亏钱股票多涨约 <b>${after}</b> 个百分点</p>
      <p class="h64-src">奥丁，《金融学期刊》1998 年 · 美国一家折扣券商的客户账户</p>
    </figure>`,
  credits: `  <p class="credits"><b>数据</b> 图 1：Odean (1998), <em>Journal of Finance</em> 表 I · 图 3：McLean &amp; Pontiff (2016), <em>Journal of Finance</em> · 图中只用论文报告的统计量，不含账户或价格数据 · 开场与课内各图均为原创排版</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="height:12px;width:14px;vertical-align:-1px;background:var(--pale);border:1.5px solid var(--ink)"></span>浅色：赚钱的、PGR<br><span class="sw" style="height:12px;width:14px;vertical-align:-1px;background:repeating-linear-gradient(45deg,var(--ink) 0 3px,#59606d 3px 5px)"></span>深色斜纹：亏钱的、PLR<br><span class="sw" style="height:12px;width:14px;vertical-align:-1px;background:var(--vio)"></span>紫色：偏离、下降<br><span class="sw" style="height:12px;width:14px;vertical-align:-1px;background:var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>图 1、图 3 是论文报告的真实统计结果。图 2 是教学模型：一万位投资者、20% 的误差、相关系数都是假设，点群只是示意。小题里的账户数字也是假设的</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">卖出的那一天，赚钱的和亏钱的各卖掉多少</span><span class="kind">真实数据 · 论文统计</span></figcaption>
  <p class="pf-desc">已实现盈利比例（PGR）和已实现亏损比例（PLR），按期间分三组</p>
  <div class="pf-stage f1">
    ${fig1Wide()}
    ${fig1Narrow()}
    <p class="f1-key" aria-hidden="true"><span><i class="k-g"></i>PGR：赚钱的股票被卖掉的比例</span><span><i class="k-l"></i>PLR：亏钱的股票被卖掉的比例</span></p>
    <p class="f1-dec" data-s="3">只有 12 月反过来：年底是落实亏损、抵税的最后期限</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">数据：奥丁 1998 年论文表 I，美国一家折扣券商 10,000 个账户，1987 至 1993 年；1 至 11 月由全年减去 12 月的计数算出</p>
  <details class="tbl"><summary>表格：三组的 PGR 与 PLR</summary><div class="tblw">
    <table class="bs"><thead><tr><th>期间</th><th>PGR</th><th>PLR</th><th>哪个高</th></tr></thead><tbody>
${D.groups.map(d => `      <tr><td>${d.label}</td><td class="n">${f3(d.pgr)}</td><td class="n">${f3(d.plr)}</td><td>${d.pgr > d.plr ? '赚钱的卖得多' : '亏钱的卖得多'}</td></tr>`).join('\n')}
    </tbody></table>
  </div></details>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一万个人的错，抵消还是叠加</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">教学模型：每人误差的标准差 20%，任意两人的误差相关系数相同，价格等于大家估值的平均，数字均为假设</p>
  <div class="ctl f2-ctl">
    <div class="f2-g"><span class="f2-gl" id="fig2-rl">误差之间的相关系数</span><span class="seg" role="radiogroup" aria-labelledby="fig2-rl" id="fig2-rho">${D.RHOS.map((r, i) => `<button type="button" role="radio" data-v="${i}" aria-checked="${i === 0}" aria-pressed="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${r}</button>`).join('')}</span></div>
    <div class="f2-g"><span class="f2-gl" id="fig2-nl">人数</span><span class="seg" role="radiogroup" aria-labelledby="fig2-nl" id="fig2-n">${D.NS.map((n, i) => `<button type="button" role="radio" data-v="${i}" aria-checked="${i === 1}" aria-pressed="${i === 1}" tabindex="${i === 1 ? 0 : -1}">${n.label}</button>`).join('')}</span></div>
    <label class="tg"><input type="checkbox" id="fig2-arb"> 加入不受限制的套利者</label>
  </div>
  <div class="pf-stage f2">
    <p class="f2-cap" aria-hidden="true">每个点是一位投资者的估值（示意，只画了一部分人）</p>
    <svg class="f2w" id="fig2-w" viewBox="0 0 640 150" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-nw" viewBox="0 0 340 150" aria-hidden="true"></svg>
    <div class="f2-bar">
      <p class="f2-bl">价格偏离真实价值的典型幅度</p>
      <div class="f2-track" aria-hidden="true"><i id="fig2-fill"></i></div>
      <p class="f2-v" id="fig2-v"></p>
    </div>
  </div>
  <p class="verdict" id="fig2-st" aria-live="polite"></p>
  <p class="f2-arbnote" id="fig2-an" hidden>现实中套利会受限制，留下多少，第 8 阶段第 3 课再讲</p>
  <details class="tbl"><summary>表格：几种情形下的价格偏离</summary><div class="tblw">
    <table class="bs"><caption>1 万人</caption><thead><tr><th>误差之间的相关系数</th><th>价格偏离的典型幅度</th></tr></thead><tbody>
${D.RHOS.map(r => `      <tr><td class="n">${r}</td><td class="n">${D.pct(D.dev(10000, r))}</td></tr>`).join('\n')}
    </tbody></table>
    <table class="bs"><caption>人数变化</caption><thead><tr><th>人数</th><th>相关系数 0</th><th>相关系数 0.1</th></tr></thead><tbody>
${D.NS.map(n => `      <tr><td>${n.label}</td><td class="n">${D.pct(D.dev(n.n, 0))}</td><td class="n">${D.pct(D.dev(n.n, 0.1))}</td></tr>`).join('\n')}
    </tbody></table>
  </div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">发表前后，回报还剩多少</span><span class="kind">真实数据 · 论文统计</span></figcaption>
  <p class="pf-desc">麦克莱恩与庞蒂夫 2016 年，97 个预测变量的平均；样本期内平均每月约 ${D.IN}%；数据截至 2013 年</p>
  <div class="pf-stage f3">
    ${fig3Svg(false)}
    ${fig3Svg(true)}
    <ul class="f3-ann">
      <li data-s="2"><b>−${D.dropOut}%</b>统计偏差最多能解释这么多</li>
      <li data-s="3"><b>再 −${D.pubOnly}%</b>与发表有关</li>
    </ul>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">柱高是相对于样本期内平均回报的比例；按论文回归估计，离开样本期后低约 ${D.dropOut}%，发表后低约 ${D.dropPub}%</p>
  <details class="tbl"><summary>表格：三段期间的回报</summary><div class="tblw">
    <table class="bs"><thead><tr><th>期间</th><th>相对样本期的回报</th><th>说明</th></tr></thead><tbody>
      <tr><td>${D.bars[0].label}</td><td class="n">100%</td><td>平均每月约 ${D.IN}%</td></tr>
      <tr><td>${D.bars[1].label}</td><td class="n">约 ${D.bars[1].v}%</td><td>低约 ${D.dropOut}%：统计偏差的上限</td></tr>
      <tr><td>${D.bars[2].label}</td><td class="n">约 ${D.bars[2].v}%</td><td>低约 ${D.dropPub}%；与发表有关的约 ${D.pubOnly}%；没有降到 0</td></tr>
    </tbody></table>
  </div></details>
</figure>`
  }
};
