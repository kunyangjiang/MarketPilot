// S10-05 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S10-05/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、图 1、图 3 的静态图形与各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S10-05', 'data.js'), 'utf8'), box);
const D = box.window.S1005Data, usd = D.usd, num = D.num, p2 = D.p2;
const f1 = x => (Math.round(x * 10) / 10).toString();
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;

/* ---------- 开场：形式 D，原创教学图。100 张欠条，规则一条没违背 ---------- */
const Hh = D.HERO, paid = Hh.paid, H = D.H;
const tickets = Array.from({ length: H }, (_, i) => `<i class="${i < paid ? 'p' : 'z'}"></i>`).join('');
const hero = `    <figure class="h105 card" aria-labelledby="h105-cap">
      <div class="h105-hd"><span id="h105-cap">100 张欠条，每张写着「随时兑 ${usd(D.U)}」</span><span class="h105-k">原创示意 · 数字为本课假设</span></div>
      <div class="h105-grid" aria-hidden="true">${tickets}</div>
      <div class="h105-lg" aria-hidden="true"><span><i class="p"></i>前 ${paid} 张：兑足 ${usd(D.U)}</span><span><i class="z"></i>后 ${H - paid} 张：LUNA 已经归零，换到的代币没人要</span></div>
      <div class="h105-bar" aria-hidden="true"><span class="a" style="width:${(Hh.paidUsd / Hh.N0 * 100).toFixed(2)}%"><b>${usd(Hh.paidUsd)}</b><small>付给先来的人</small></span><span class="x" style="width:${(Hh.gone / Hh.N0 * 100).toFixed(2)}%"><b>${usd(Hh.gone)}</b><small>没有落到任何人手里</small></span></div>
      <p class="h105-cap2" aria-hidden="true">挤兑之前，LUNA 的总市值是 ${usd(Hh.N0)}，看上去足足是这 100 张欠条的 ${(Hh.N0 / (H * D.U)).toFixed(2)} 倍</p>
      <p class="sr">示意图：100 位持有人各拿一张 ${usd(D.U)} 的欠条，背后是总市值 ${usd(Hh.N0)} 的 LUNA。按本课的假设，前 ${paid} 人兑足 ${usd(D.U)}，一共付出 ${usd(Hh.paidUsd)}；LUNA 随即归零，后 ${H - paid} 人什么也没拿到，${usd(Hh.gone)} 没有落到任何人手里</p>
      <p class="h105-say">兑换规则一条也没有违背</p>
      <p class="h105-src">持有人人数、LUNA 的市值和每次兑换后的额外下跌，都是本课的教学假设</p>
    </figure>`;

/* ---------- 图 1：两张账，欠的东西不一样（静态） ---------- */
function tAcct(x0, y0, w, right, g, mk) {
  const mid = x0 + w / 2, top = y0 + 40, bot = top + 124;
  g.push(`<text class="ah" x="${f1(mid)}" y="${y0 + 24}" text-anchor="middle">${right ? 'UST 的结构' : '储备型稳定币发行方'}</text>`);
  g.push(`<line class="tl" x1="${x0}" x2="${x0 + w}" y1="${top}" y2="${top}"/><line class="tl" x1="${f1(mid)}" x2="${f1(mid)}" y1="${top}" y2="${bot}"/>`);
  g.push(`<text class="ch" x="${f1(x0 + w / 4)}" y="${top + 20}" text-anchor="middle">资产</text><text class="ch" x="${f1(x0 + w * 3 / 4)}" y="${top + 20}" text-anchor="middle">负债</text>`);
  const bw = w / 2 - 20, lx = x0 + 10, rx = mid + 10;
  // 负债一侧
  g.push(`<rect class="li" x="${f1(rx)}" y="${top + 32}" width="${f1(bw)}" height="80" rx="8"/>`);
  g.push(`<text class="bt" x="${f1(rx + bw / 2)}" y="${top + 68}" text-anchor="middle">流通中的</text><text class="bt" x="${f1(rx + bw / 2)}" y="${top + 86}" text-anchor="middle">${right ? 'UST' : '稳定币'}</text>`);
  if (!right) {
    g.push(`<rect class="as" x="${f1(lx)}" y="${top + 32}" width="${f1(bw)}" height="37" rx="8"/><text class="bt" x="${f1(lx + bw / 2)}" y="${top + 56}" text-anchor="middle">银行存款</text>`);
    g.push(`<rect class="as" x="${f1(lx)}" y="${top + 75}" width="${f1(bw)}" height="37" rx="8"/><text class="bt" x="${f1(lx + bw / 2)}" y="${top + 99}" text-anchor="middle">短期国债</text>`);
    g.push(`<text class="nt" x="${f1(x0 + 6)}" y="${bot + 26}">持有人来不来兑，</text><text class="nt" x="${f1(x0 + 6)}" y="${bot + 44}">国债都还是那么多张</text>`);
  } else {
    const ax = lx + bw / 2;
    g.push(`<rect class="emp" x="${f1(lx)}" y="${top + 32}" width="${f1(bw)}" height="80" rx="8"/><text class="et" x="${f1(ax)}" y="${top + 66}" text-anchor="middle">没有一笔</text><text class="et" x="${f1(ax)}" y="${top + 84}" text-anchor="middle">外面的资产</text>`);
    g.push(`<line class="ar" x1="${f1(ax)}" x2="${f1(ax)}" y1="${top + 96}" y2="${bot + 34}" marker-end="url(#${mk})"/>`);
    g.push(`<rect class="lu" x="${f1(ax - 58)}" y="${bot + 38}" width="116" height="34" rx="17"/><text class="lt" x="${f1(ax)}" y="${bot + 60}" text-anchor="middle">新造的 LUNA</text>`);
    g.push(`<text class="nt v" x="${f1(ax + 12)}" y="${bot + 4}">LUNA 的价值，有一部分</text><text class="nt v" x="${f1(ax + 12)}" y="${bot + 22}">来自 UST 有人愿意持有</text>`);
  }
  const py = bot + 92;
  g.push(`<rect class="pill${right ? ' r' : ''}" x="${f1(mid - 82)}" y="${py}" width="164" height="32" rx="16"/><text class="pt${right ? ' r' : ''}" x="${f1(mid)}" y="${py + 21}" text-anchor="middle">${right ? '付款靠新造的代币' : '付款靠储备'}</text>`);
  return py + 32;
}
function fig1Svg(narrow) {
  const g = [], mk = narrow ? 'f1an' : 'f1aw';
  g.push(`<defs><marker id="${mk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" class="mh"/></marker></defs>`);
  let Ht;
  if (narrow) { const a = tAcct(10, 0, 320, false, g, mk); Ht = tAcct(10, a + 20, 320, true, g, mk) + 6; g.push(`<line class="sep" x1="10" x2="330" y1="${a + 10}" y2="${a + 10}"/>`); }
  else { tAcct(10, 0, 320, false, g, mk); Ht = tAcct(370, 0, 320, true, g, mk) + 6; g.push(`<line class="sep" x1="345" x2="345" y1="10" y2="${Ht - 10}"/>`); }
  return `<svg class="${narrow ? 'f1n' : 'f1w'}" viewBox="0 0 ${narrow ? 340 : 700} ${Ht}" aria-hidden="true">${g.join('')}</svg>`;
}
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">两张账，欠的东西不一样</span><span class="kind">结构示意</span></figcaption>
  <p class="pf-desc">两张 T 型账户，每张都是左边资产、右边负债。不画任何金额和价格</p>
  <div class="pf-stage f1">
    ${fig1Svg(false)}
    ${fig1Svg(true)}
  </div>
  ${tbl('文字版：两张账', `<table class="bs"><thead><tr><th></th><th>资产一侧</th><th>负债一侧</th><th>拿什么付款</th></tr></thead><tbody>
    <tr><td>储备型稳定币发行方</td><td>银行存款、短期国债；持有人来不来兑，国债都还是那么多张</td><td>流通中的稳定币</td><td>付款靠储备</td></tr>
    <tr><td>UST 的结构</td><td>没有一笔外面的资产，只有新造的 LUNA；LUNA 的价值，有一部分来自 UST 有人愿意持有</td><td>流通中的 UST</td><td>付款靠新造的代币</td></tr>
  </tbody></table>`)}
</figure>`;

/* ---------- 图 2：轮到第几个人（交互） ---------- */
const segB = (k, lab, vals, v0, f) => `<span class="sg"><span class="sgl" id="${k}-l">${lab}</span><span class="seg" role="group" aria-labelledby="${k}-l">${vals.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === v0}">${f(v)}</button>`).join('')}</span></span>`;
const i2 = D.NS.indexOf(D.N_DEF);
const rows2 = D.N0S.map(N0 => `<tr><td class="n">${usd(N0)}</td><td class="n">${(N0 / (H * D.U)).toFixed(2)}</td><td>${D.thresh(N0, 1500) === 0 ? '0 人（一开始就该换）' : D.thresh(N0, 1500) + ' 人'}</td><td class="n">${D.zeroAt(N0, 1500)} 人</td></tr>`).join('\n    ');
const combos = []; D.N0S.forEach(N0 => D.DS.forEach(d => combos.push([N0, d])));
const rows2b = D.NS.filter(n => n < H).map(n => `<tr><td class="n">${n}</td>${combos.map(([N0, d]) => { const c = D.cell(N0, d, n); return `<td class="n">${usd(c.w)}</td>`; }).join('')}</tr>`).join('\n    ');
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">轮到第几个人</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">教学模型，数字均为假设。100 位持有人各 1,000 枚 UST，每人随时可以换成值 $1,000 的新 LUNA</p>
  <div class="ctl f2-c">
    ${segB('fig2-n0', '挤兑开始前 LUNA 的总市值', D.N0S, D.N0_DEF, usd)}
    ${segB('fig2-d', '每 1,000 枚 UST 换走后 LUNA 另外跌掉', D.DS, D.D_DEF, usd)}
  </div>
  <div class="ctl nctl">
    <div class="nsl"><label class="rng" for="fig2-r">已经换走的人数 <span class="val" id="fig2-rv">${D.NS[i2]} 人</span><input type="range" id="fig2-r" min="0" max="${D.NS.length - 1}" step="1" value="${i2}" aria-valuetext="${D.NS[i2]} 人"></label>
    <span class="nticks" aria-hidden="true">${D.NS.map(n => `<span>${n}</span>`).join('')}</span></div>
    <span class="nbtn"><button type="button" data-d="-1" aria-controls="fig2-r">少 10 人</button><button type="button" data-d="1" aria-controls="fig2-r">多 10 人</button></span>
  </div>
  <div class="pf-stage f2">
    <svg class="f2w" id="fig2-cw" viewBox="0 0 680 128" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-cn" viewBox="0 0 340 150" aria-hidden="true"></svg>
    <ul class="f2-lg" aria-hidden="true"><li><i class="x"></i>已经换走</li><li><i class="s"></i>还拿着 UST</li><li><i class="t"></i>门槛</li><li><i class="z"></i>LUNA 归零</li></ul>
  </div>
  <dl class="outs f2-o">
    <div><dt>LUNA 还剩的市值</dt><dd id="fig2-left">—</dd></div>
    <div><dt>与剩下的 UST 之比</dt><dd id="fig2-ratio">—</dd></div>
    <div class="ow"><dt>留下的人平均能分到</dt><dd id="fig2-w">—</dd></div>
    <div><dt>下一个换的人拿到</dt><dd id="fig2-e">—</dd></div>
    <div class="ot"><dt>门槛人数</dt><dd id="fig2-thr">—</dd></div>
  </dl>
  <p class="verdict" id="fig2-say" aria-live="polite"></p>
  ${tbl('表格：三种起点，与每一档人数下留下的人分到多少', `<table class="bs"><caption>每换走一人，LUNA 另外跌掉 $1,500</caption><thead><tr><th>起点 LUNA 总市值</th><th>与 UST 之比</th><th>门槛</th><th>LUNA 归零</th></tr></thead><tbody>
    ${rows2}
  </tbody></table>
  <table class="bs"><caption>留下的人平均能分到（已经换走 0 到 90 人）</caption><thead><tr><th>已换走</th>${combos.map(([N0, d]) => `<th>${usd(N0)}<br>另跌 ${usd(d)}</th>`).join('')}</tr></thead><tbody>
    ${rows2b}
  </tbody></table>`)}
  <p class="pf-note">LUNA 还剩的市值 = 起点市值 −（$1,000 + 额外下跌）× 已换走人数，最低为 0。留下的人平均分到的数最多 $1,000；100 人都换走后，没有留下的人</p>
</figure>`;

/* ---------- 图 3：七天里的先后（时间线，可点选） ---------- */
const evTxt = e => `${e.date}：${e.say}`;
const it = (k, label, inner) => `<g class="ti" data-k="${k}" tabindex="0" role="button" aria-pressed="false" aria-label="${label}">${inner}</g>`;
function tlWide() {
  const X0 = 136, XC = 318, XD = 336, DW = 53.7;
  const x = t => t <= 37 ? X0 + (t - 1) / 36 * (XC - X0) : XD + (t - 37) * DW;
  const g = [], EY = 76;
  g.push(`<defs><pattern id="f3hw" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="hp-bg"/><line x1="0" y1="0" x2="0" y2="6" class="hp-ln"/></pattern>
    <linearGradient id="f3gw" x1="0" x2="1" y1="0" y2="0"><stop offset="0" class="gs0"/><stop offset="${f1(0.8 / (44 - 38.6) * 100)}%" class="gs1"/><stop offset="1" class="gs1"/></linearGradient></defs>`);
  // 日列与表头
  for (let k = 37; k <= 44; k++) g.push(`<line class="dl" x1="${f1(x(k))}" x2="${f1(x(k))}" y1="28" y2="292"/>`);
  g.push(`<text class="hd" x="${X0}" y="16">4 月 1 日至 5 月 6 日（压缩）</text><text class="hd" x="${XD}" y="16">5 月 7 日至 13 日（每格一天）</text>`);
  g.push(`<text class="rh" x="0" y="${EY + 5}">事件</text>`);
  g.push(`<line class="el" x1="${X0}" x2="${XC}" y1="${EY}" y2="${EY}"/><line class="el" x1="${XD}" x2="${f1(x(44))}" y1="${EY}" y2="${EY}"/>`);
  g.push(`<path class="brk" d="M${XC + 2} ${EY + 10}L${XC + 8} ${EY - 10}M${XC + 10} ${EY + 10}L${XC + 16} ${EY - 10}"/>`);
  // 日期刻度
  const AY = 146;
  g.push(`<text class="ax" x="${X0}" y="${AY}">4 月 1 日</text><text class="ax" x="${f1(x(31))}" y="${AY}" text-anchor="middle">5 月 1 日</text>`);
  for (let k = 7; k <= 13; k++) g.push(`<text class="ax" x="${f1(x(k + 30.5))}" y="${AY}" text-anchor="middle">${k} 日</text>`);
  // 事件
  D.EVENTS.forEach((e, i) => {
    const cx = e.t1 ? (x(e.t) + x(e.t1)) / 2 : x(e.t), up = i % 2 === 0;
    let inner = '';
    if (e.t1) inner += `<rect class="sp" x="${f1(x(e.t))}" y="${EY - 4}" width="${f1(x(e.t1) - x(e.t))}" height="8" rx="4"/>`;
    inner += `<circle class="dot" cx="${f1(cx)}" cy="${EY}" r="11"/><text class="dn" x="${f1(cx)}" y="${EY + 4}" text-anchor="middle">${i + 1}</text>`;
    inner += `<text class="el-t" x="${f1(i === 0 ? cx - 8 : cx)}" y="${up ? EY - 20 : EY + 30}" text-anchor="${i === 0 ? 'start' : 'middle'}">${e.short}</text>`;
    g.push(it(e.k, evTxt(e), inner));
  });
  // 三组地址
  g.push(`<text class="rh" x="0" y="176">谁在走</text><text class="hd" x="${X0}" y="176">按 5 月 6 日在 Anchor 上的余额分组</text>`);
  D.BANDS.forEach((b, i) => {
    const y = 190 + i * 34, x0 = x(b.t), x1 = x(b.t1);
    let inner = `<text class="bl" x="0" y="${y + 17}">${b.lab}</text><rect class="hit" x="0" y="${y - 4}" width="${f1(x1)}" height="32"/>`;
    const fill = b.kind === 'in' ? 'url(#f3hw)' : b.fade ? 'url(#f3gw)' : '';
    inner += `<rect class="bd ${b.kind}" x="${f1(x0)}" y="${y}" width="${f1(x1 - x0)}" height="24" rx="5"${fill ? ` fill="${fill}"` : ''}/>`;
    const lab = b.kind === 'in' ? '仍在存入' : i === 0 ? '撤离，到 12 日几乎取光' : '撤离';
    inner += `<text class="bx ${b.kind}${b.fade ? ' fd' : ''}" x="${f1(b.fade ? x1 - 10 : x0 + 10)}" y="${y + 17}" text-anchor="${b.fade ? 'end' : 'start'}">${lab}</text>`;
    g.push(it(b.k, b.say, inner));
  });
  return `<svg class="f3w" viewBox="0 0 720 300" role="group" aria-label="时间线：七个事件与三组地址">${g.join('')}</svg>`;
}
function tlNarrow() {
  const Y0 = 52, YC = 172, YD = 192, DH = 50;
  const y = t => t <= 37 ? Y0 + (t - 1) / 36 * (YC - Y0) : YD + (t - 37) * DH;
  const g = [], EX = 70;
  g.push(`<defs><pattern id="f3hn" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="hp-bg"/><line x1="0" y1="0" x2="0" y2="6" class="hp-ln"/></pattern>
    <linearGradient id="f3gn" x1="0" x2="0" y1="0" y2="1"><stop offset="0" class="gs0"/><stop offset="${f1(0.8 / (44 - 38.6) * 100)}%" class="gs1"/><stop offset="1" class="gs1"/></linearGradient></defs>`);
  for (let k = 37; k <= 44; k++) g.push(`<line class="dl" x1="0" x2="340" y1="${f1(y(k))}" y2="${f1(y(k))}"/>`);
  g.push(`<text class="hd" x="0" y="14">事件</text>`);
  D.BANDS.forEach((b, i) => g.push(`<text class="hd" x="${232 + i * 38 + 13}" y="14" text-anchor="middle">${b.short}户</text>`));
  g.push(`<text class="ax s" x="0" y="${Y0 - 14}">4 月 1 日至 5 月 6 日压缩</text>`);
  g.push(`<line class="el" x1="${EX}" x2="${EX}" y1="${Y0}" y2="${YC}"/><line class="el" x1="${EX}" x2="${EX}" y1="${YD}" y2="${f1(y(44))}"/>`);
  g.push(`<path class="brk" d="M${EX - 10} ${YC + 3}L${EX + 10} ${YC + 8}M${EX - 10} ${YC + 11}L${EX + 10} ${YC + 16}"/>`);
  g.push(`<text class="ax" x="0" y="${f1(y(1) + 4)}">4 月 1 日</text><text class="ax" x="0" y="${f1(y(31) + 4)}">5 月 1 日</text>`);
  for (let k = 7; k <= 13; k++) g.push(`<text class="ax" x="0" y="${f1(y(k + 30.5) + 4)}">${k === 7 ? '5 月 7 日' : k + ' 日'}</text>`);
  D.EVENTS.forEach((e, i) => {
    const cy = e.t1 ? (y(e.t) + y(e.t1)) / 2 : y(e.t);
    let inner = '';
    if (e.t1) inner += `<rect class="sp" x="${EX - 4}" y="${f1(y(e.t))}" width="8" height="${f1(y(e.t1) - y(e.t))}" rx="4"/>`;
    inner += `<circle class="dot" cx="${EX}" cy="${f1(cy)}" r="10"/><text class="dn" x="${EX}" y="${f1(cy + 4)}" text-anchor="middle">${i + 1}</text>`;
    inner += `<text class="el-t" x="${EX + 16}" y="${f1(cy + 4.5)}">${e.short}</text>`;
    g.push(it(e.k, evTxt(e), inner));
  });
  D.BANDS.forEach((b, i) => {
    const x0 = 232 + i * 38, y0 = y(b.t), y1 = y(b.t1);
    const fill = b.kind === 'in' ? 'url(#f3hn)' : b.fade ? 'url(#f3gn)' : '';
    let inner = `<rect class="hit" x="${x0 - 4}" y="${f1(y0 - 4)}" width="34" height="${f1(y1 - y0 + 8)}"/>`;
    inner += `<rect class="bd ${b.kind}" x="${x0}" y="${f1(y0)}" width="26" height="${f1(y1 - y0)}" rx="5"${fill ? ` fill="${fill}"` : ''}/>`;
    g.push(it(b.k, b.say, inner));
  });
  return `<svg class="f3n" viewBox="0 0 340 ${f1(y(44) + 8)}" role="group" aria-label="时间线：七个事件与三组地址">${g.join('')}</svg>`;
}
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">七天里的先后</span><span class="kind">时间线</span></figcaption>
  <p class="pf-desc">点一个事件或一条带子，下方出一句说明。只标日期与事件，不画价格和市值</p>
  <div class="pf-stage f3">
    ${tlWide()}
    ${tlNarrow()}
    <ul class="f3-lg" aria-hidden="true"><li><i class="out"></i>实色：在撤离</li><li><i class="in"></i>斜纹：仍在存入</li><li class="nb">大户：余额超过 1,000 万枚；中户：1,000 到 1 万枚；小户：不到 1,000 枚</li></ul>
  </div>
  <p class="verdict" id="fig3-say" aria-live="polite">点上面的一个事件或一条带子</p>
  ${tbl('表格：日期与事件', `<table class="bs"><thead><tr><th>日期</th><th>事件</th></tr></thead><tbody>
    ${D.TL_ROWS.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">依据三位研究者对链上记录的分析（见参考来源第一条）自行绘制，不照搬原图。中间一组「晚了将近两天」是近似，带子的起点画成渐变</p>
</figure>`;

/* ---------- 图 4：清算接力（价格尺与逐轮表由 lesson.js 画） ---------- */
const seg4 = (o, lab, opts) => `<div class="f4-o"><span class="f4-ol" id="f4-${o}">${lab}</span><span class="seg" role="group" aria-labelledby="f4-${o}" data-o="${o}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(D.BASE[o])}">${t}</button>`).join('')}</span></div>`;
const B = D.ALL[D.key(D.BASE)];
const allRows4 = D.SHOCKS.map(s => D.LSS.map(ls => { const r = D.ALL[D.key({ shock: s, ls })]; return `<tr><td class="n">${num(s)}</td><td class="n">${D.pct(ls)}</td><td class="n">${r.rows.length}</td><td class="n">${num(r.total)}</td><td class="n">${p2(r.P)}</td><td class="n">${usd(r.bad)}</td></tr>`; }).join('')).join('\n    ');
const labelOf = (who, k) => who.map(n => { const c = B.rows.slice(0, k + 1).filter(r => r.who.includes(n)).length; return n + (c === 2 ? '（第二次）' : c === 3 ? '（第三次）' : ''); }).join('、');
const fig4 = `<figure class="pf" id="fig4" aria-labelledby="fig4-t">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">清算接力</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">教学模型，数字均为假设。选外来卖单和清算奖励，再点「下一轮」一轮一轮往下走；换任何一项，都从起点重来</p>
  <div class="ctl f4-ctl">
    ${seg4('shock', '外来卖单', D.SHOCKS.map(v => [v, num(v) + ' 枚']))}
    ${seg4('ls', '清算奖励', D.LSS.map(v => [v, D.pct(v)]))}
  </div>
  <p class="f4-fix">固定：清算阈值 80%，一次最多还一半，每净卖出 1,000 枚价格跌 $0.10；起始清算价甲组 $19、乙组 $17.8、丙组 $16.5</p>
  <div class="pf-stage f4">
    <svg class="f4-svg" id="fig4-svg" viewBox="0 0 300 470" aria-hidden="true"></svg>
    <div class="f4-r">
      <dl class="f4-sum"><div><dt>外来卖单</dt><dd id="fig4-ext">—</dd></div><div class="fs"><dt>清算卖单合计</dt><dd id="fig4-tot">—</dd></div><div><dt>价格</dt><dd id="fig4-p">—</dd></div><div><dt>坏账</dt><dd id="fig4-bad">—</dd></div></dl>
      <div class="f4-gw"><table class="bs f4-g"><thead><tr><th>组</th><th>剩余抵押品（枚）</th><th>债务</th><th>健康因子</th></tr></thead><tbody id="fig4-gs"></tbody></table></div>
      <p class="f4-end" id="fig4-end" hidden></p>
    </div>
    <div class="f4-tw"><table class="bs f4-t"><thead><tr><th>轮</th><th>起始价</th><th>被清算的组</th><th>清算人卖出（枚）</th><th>轮末价格</th></tr></thead><tbody id="fig4-tb"></tbody></table></div>
  </div>
  <div class="f4-runs" id="fig4-runs"></div>
  ${tbl('表格：初值下的六轮，与十种设定的终局', `<table class="bs"><caption>外来卖单 ${num(B.shock)} 枚，清算奖励 ${D.pct(B.ls)}</caption><thead><tr><th>轮次</th><th>起始价</th><th>被清算的组</th><th>清算人卖出（枚）</th><th>轮末价格</th></tr></thead><tbody>
    ${B.rows.map((r, k) => `<tr><td class="n">${r.r}</td><td class="n">${p2(r.P0)}</td><td>${labelOf(r.who, k)}</td><td class="n">${num(r.sold)}</td><td class="n">${p2(r.P)}</td></tr>`).join('\n    ')}
  </tbody></table>
  <table class="bs"><caption>五种外来卖单、两种清算奖励</caption><thead><tr><th>外来卖单（枚）</th><th>清算奖励</th><th>轮数</th><th>清算卖单合计（枚）</th><th>最终价格</th><th>坏账</th></tr></thead><tbody>
    ${allRows4}
  </tbody></table>`)}
  <p class="pf-note">同一笔卖单，奖励从 5% 提到 10%，清算卖单多出一半以上。三组借款人各按一个合并账户计算；每一轮按本轮起始价，把健康因子低于 1 的组各清算一次，清算人把拿到的代币全部卖掉；抵押品被拿光后仍未还清的债务记为坏账</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S10-05 课文 v1 候选.md'),
  n: 5,
  q: '去掉中介之后，哪些风险消失了，哪些只是换了位置？',
  goal: '能用挤兑和杠杆清算的框架分析一次稳定币脱锚或清算级联',
  desc: 'MarketPilot S10-05：一张永远兑得出来的欠条为什么兑不出来。储备型与算法稳定币的资产一侧，把桥头银行的挤兑账搬到 UST 上，2022 年 5 月 Terra 的七天，DeFi 借贷的健康因子与清算接力，去掉中介之后什么消失了、什么换了位置，以及美国 GENIUS 法案与中国的两份通知。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创示意，没有使用任何加密资产的价格、市值或供应量数据。图 3 依据三位研究者对 Terra 链上记录的分析（参考来源第一条）自行绘制；持有人、LUNA 市值、代币甲与三组借款人都是本课的教学假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="height:10px;background:var(--ink)"></span>墨黑：已经换走、在撤离、清算卖单<br><span class="sw" style="height:10px;background:repeating-linear-gradient(45deg,var(--vio) 0 2px,var(--pale) 2px 5px)"></span>紫色斜纹：外来卖单、仍在存入<br><span class="sw" style="border-top:2px dashed var(--vio2)"></span>紫色虚线：门槛、清算价<br><span class="sw" style="height:10px;background:var(--lime)"></span>荧光：当前这一档、这一轮</div>
      <div><b>史实与模型</b>图 1 是结构示意，不标金额。图 2 与图 4 是教学模型：100 位持有人、LUNA 的市值与额外下跌、代币甲的价格、三组借款人和价格冲击都是假设，不是对 Terra 或任何借贷协议的估计。图 3 的日期与事件来自研究者对链上记录的分析，只标先后，不画价格或市值</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3, 4: fig4 }
};
