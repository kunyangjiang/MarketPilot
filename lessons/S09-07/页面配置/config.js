// S09-07 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S09-07/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 1 的环形图和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S09-07', 'data.js'), 'utf8'), box);
const D = box.window.S0907Data, fmt = D.fmt;

/* ---------- 开场：形式 C，《伦巴第街》1873 年的扉页 + 两条规则 ---------- */
const FILE = 'Bagehot_-_Lombard_Street%2C_1873_-_5747415.tif';
const IMG = 'https://upload.wikimedia.org/wikipedia/commons/thumb/7/74/' + FILE + '/lossy-page1-960px-' + FILE + '.jpg';
const PAGE = 'https://commons.wikimedia.org/wiki/File:Bagehot_-_Lombard_Street,_1873_-_5747415.tif';
const hero = `    <figure class="lb" aria-labelledby="lb-cap">
      <span class="hkind">书影</span>
      <div class="lb-img"><img src="${IMG}" width="960" height="1555"
           alt="一本旧书的扉页，印着 LOMBARD STREET: A DESCRIPTION OF THE MONEY MARKET，作者 WALTER BAGEHOT，出版者 Henry S. King &amp; Co.，伦敦，1873"></div>
      <div class="lb-side">
        <p class="lb-k">恐慌时，手握最后储备的那家银行该怎么做<small>白芝浩在这本书里写下两条规则</small></p>
        <ol class="lb-r">
          <li><b>只按很高的利率放款</b><span>罚金早早付上，并不真正需要的人就不来借</span></li>
          <li><b>凡是好的银行抵押品，要借多少就借多少</b><span>拒绝一个拿着好抵押品来借钱的人，半小时之内人人都会知道</span></li>
        </ol>
        <figcaption id="lb-cap"><a href="${PAGE}">白芝浩《伦巴第街》扉页，伦敦，1873 年 · BEIC 数字图书馆</a></figcaption>
      </div>
    </figure>`;

/* ---------- 图 1：一圈六环（静态，点按看说明） ---------- */
const f = n => Math.round(n * 10) / 10;
function ringSvg(narrow) {
  const L = narrow
    ? { W: 340, H: 500, cx: 170, cy: 272, rx: 106, ry: 168, bw: 96, bh: 40, shock: [170, 26], orx: 150, ory: 222, fs: 14 }
    : { W: 760, H: 478, cx: 380, cy: 254, rx: 250, ry: 148, bw: 138, bh: 50, shock: [380, 30], orx: 322, ory: 210, fs: 18 };
  const rad = d => d * Math.PI / 180;
  const ANG = [null, -90, -18, 54, 126, 198];          // 担心在正上方，顺时针五环
  const at = (deg, rx, ry) => [L.cx + rx * Math.cos(rad(deg)), L.cy + ry * Math.sin(rad(deg))];
  const pos = D.RING.map((n, i) => i === 0 ? L.shock : at(ANG[i], L.rx, L.ry));
  const inBox = (p, c, pad) => Math.abs(p[0] - c[0]) < L.bw / 2 + pad && Math.abs(p[1] - c[1]) < L.bh / 2 + pad;
  const g = [];
  g.push(`<defs><marker id="${narrow ? 'f1an' : 'f1aw'}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="ah"/></marker></defs>`);
  const mk = `marker-end="url(#${narrow ? 'f1an' : 'f1aw'})"`;
  // 冲击 → 担心
  g.push(`<line class="ar" x1="${L.shock[0]}" y1="${L.shock[1] + L.bh / 2 + 2}" x2="${pos[1][0]}" y2="${f(pos[1][1] - L.bh / 2 - 5)}" ${mk}/>`);
  // 环上的箭头：沿椭圆从一个框走到下一个框
  const arc = (a1, a2, c1, c2) => {
    const pts = [];
    for (let d = a1; d <= a2 + 1e-9; d += 1) {
      const p = at(d, L.rx, L.ry);
      if (!inBox(p, c1, 5) && !inBox(p, c2, 7)) pts.push(f(p[0]) + ',' + f(p[1]));
    }
    return 'M' + pts.join('L');
  };
  for (let i = 1; i <= 5; i++) {
    const j = i === 5 ? 1 : i + 1, a2 = i === 5 ? 270 : ANG[j];
    g.push(`<path class="ar${i === 5 ? ' back' : ''}" d="${arc(ANG[i], a2, pos[i], pos[j])}" ${mk}/>`);
  }
  // 环外三段推力
  D.DRIVES.forEach(dv => {
    const a1 = ANG[dv.a] + 8, a2 = ANG[dv.b] - 8, pts = [];
    for (let d = a1; d <= a2 + 1e-9; d += 1) { const p = at(d, L.orx - 22, L.ory - 22); pts.push(f(p[0]) + ',' + f(p[1])); }
    g.push(`<path class="dr" d="M${pts.join('L')}"/>`);
    const m = at((ANG[dv.a] + ANG[dv.b]) / 2, L.orx, L.ory);
    g.push(`<text class="drl" x="${f(m[0])}" y="${f(m[1] + 5)}" text-anchor="middle" style="font-size:${narrow ? 14 : 17}px">${dv.t}</text>`);
  });
  // 六个方框
  D.RING.forEach((n, i) => {
    const [x, y] = pos[i];
    g.push(`<g class="nd${i === 0 ? ' st' : ''}" data-i="${i}" tabindex="0" role="button" aria-pressed="false" aria-label="${n.t}：${n.s}"><rect x="${f(x - L.bw / 2)}" y="${f(y - L.bh / 2)}" width="${L.bw}" height="${L.bh}" rx="10"/><text x="${f(x)}" y="${f(y + L.fs * 0.36)}" text-anchor="middle" style="font-size:${L.fs}px">${n.t}</text></g>`);
  });
  return `<svg class="${narrow ? 'f1n' : 'f1w'}" viewBox="0 0 ${L.W} ${L.H}" role="group" aria-label="一圈六环：冲击、担心、抢先撤走、被迫变现、资不抵债、违约与传染，再回到担心">${g.join('')}</svg>`;
}
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">一圈六环</span><span class="kind model">示意图</span></figcaption>
  <p class="pf-desc">点按任一方框，看这一环说的是什么</p>
  <div class="pf-stage f1">
    ${ringSvg(false)}
    ${ringSvg(true)}
  </div>
  <p class="verdict f1-say" id="fig1-say" aria-live="polite" hidden></p>
  <ol class="f1-list">
    ${D.RING.map(n => `<li><b>${n.t}</b>${n.s}</li>`).join('\n    ')}
  </ol>
  <p class="pf-note">环外三段弧标的是每一段靠什么推动；违约之后，旁人又回到担心，链条转了一圈</p>
</figure>`;

/* ---------- 共用控件 ---------- */
const seg = (k, lab, items, v0) => `<span class="sg"><span class="sgl" id="${k}-l">${lab}</span><span class="seg" role="radiogroup" aria-labelledby="${k}-l">${items.map(([v, t]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === v0}" tabindex="${v === v0 ? 0 : -1}">${t}</button>`).join('')}</span></span>`;
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;

/* ---------- 图 2：出借人怎样估价（交互） ---------- */
const pct = w => Math.round(w * 100) + '%';
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">出借人怎样估价</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选出借人的估价和这一天的提款，看河岸银行借不借得够</p>
  <div class="ctl f2-ctl">
    ${seg('fig2-v', '抵押品估价', D.VALS.map(v => [v.k, v.t]), 'normal')}
    ${seg('fig2-w', '这一天的提款占存款', D.WS.map(w => [String(w), pct(w)]), '1')}
  </div>
  <div class="pf-stage f2" aria-hidden="true">
    <div class="f2-row"><p class="f2-l">要借多少<b id="fig2-needv"></b></p><div class="f2-trk"><i class="need" id="fig2-need"></i></div><p class="f2-s" id="fig2-needs"></p></div>
    <div class="f2-row"><p class="f2-l">最多能借多少<b id="fig2-capv"></b></p><div class="f2-trk"><i class="sec" id="fig2-sec"></i><i class="loan" id="fig2-loan"></i><span class="f2-mk" id="fig2-mk2"></span></div><p class="f2-s" id="fig2-caps"></p></div>
    <div class="f2-ax"><span style="left:0">0</span>${[3, 6].map(v => `<span style="left:${(v / 9 * 100).toFixed(2)}%">${v}</span>`).join('')}<span style="left:100%">9 亿</span></div>
  </div>
  <dl class="outs f2-outs">
    <div><dt>付不付得清</dt><dd id="fig2-ok">—</dd></div>
    <div><dt>按市价算的权益</dt><dd id="fig2-eq">—</dd></div>
  </dl>
  <p class="verdict" id="fig2-say" aria-live="polite"></p>
  ${tbl('表格：三种估价、五档提款', `<table class="bs"><thead><tr><th>提款（要借）</th>${D.VALS.map(v => `<th>${v.t}（${v.cap}）</th>`).join('')}</tr></thead><tbody>
    ${D.rows2.map(r => `<tr><td>${pct(r.w)}（${r.need}）</td>${r.cells.map(c => `<td>${c.ok ? '付得清' : '差 ' + c.gap}，${fmt(c.eq)}</td>`).join('')}</tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">数字是教学假设，单位亿美元，不含利息。三种估价分别是证券 ${D.VALS.map(v => v.sec).join(' / ')} 亿、贷款 ${D.VALS.map(v => v.loan).join(' / ')} 亿；贷款按账面九折是出借人给自己留的垫子。借得够时一样都不用卖，权益按市价算；借不够时按急售价清算。「证券按面值」对应 2023 年银行定期融资计划的计价方式，只对证券，不代表联储对贷款的折扣</p>
</figure>`;

/* ---------- 图 3：给甲多少（交互） ---------- */
// 三个圆点：甲在上，乙、丙在下
const T = { W: 380, H: 268, A: [190, 46], B: [72, 196], C: [308, 196], r: 30 };
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">给甲多少</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选给甲的钱，再选是送还是借，看三家今天谁违约</p>
  <div class="ctl">
    ${seg('fig3-g', '给甲的钱', D.GS.map(G => [String(G), String(G)]), '1')}
    ${seg('fig3-m', '这笔钱', [['give', '送'], ['lend', '借，明天要还']], 'give')}
  </div>
  <div class="pf-stage f3">
    <svg id="fig3-s" viewBox="0 0 ${T.W} ${T.H}" aria-hidden="true">
      <line class="ed" x1="${T.A[0]}" y1="${T.A[1]}" x2="${T.B[0]}" y2="${T.B[1]}"/><line class="ed" x1="${T.A[0]}" y1="${T.A[1]}" x2="${T.C[0]}" y2="${T.C[1]}"/><line class="ed bc" x1="${T.B[0]}" y1="${T.B[1]}" x2="${T.C[0]}" y2="${T.C[1]}"/>
      <text class="el" id="fig3-eb" x="${f((T.A[0] + T.B[0]) / 2 - 14)}" y="${f((T.A[1] + T.B[1]) / 2 - 4)}" text-anchor="end"></text>
      <text class="el" id="fig3-ec" x="${f((T.A[0] + T.C[0]) / 2 + 14)}" y="${f((T.A[1] + T.C[1]) / 2 - 4)}"></text>
      ${[['A', '甲'], ['B', '乙'], ['C', '丙']].map(([k, n]) => `<g class="dot" id="fig3-${k}"><circle class="tm" cx="${T[k][0]}" cy="${T[k][1]}" r="${T.r + 6}"/><circle cx="${T[k][0]}" cy="${T[k][1]}" r="${T.r}"/><text class="dn" x="${T[k][0]}" y="${T[k][1] + 6}" text-anchor="middle">${n}</text></g>`).join('')}
      <text class="dl" id="fig3-lA" x="${T.A[0] + T.r + 14}" y="${T.A[1] + 5}"></text>
      <text class="dl" id="fig3-lB" x="${T.B[0]}" y="${T.B[1] + T.r + 22}" text-anchor="middle"></text>
      <text class="dl" id="fig3-lC" x="${T.C[0]}" y="${T.C[1] + T.r + 22}" text-anchor="middle"></text>
    </svg>
    <ul class="f3-lg" aria-hidden="true"><li><i class="ok"></i>今天付清</li><li><i class="df"></i>今天违约</li><li><i class="tm"></i>明天还不上借款</li></ul>
  </div>
  <dl class="outs f3-outs">
    <div><dt>今天违约几家</dt><dd id="fig3-d">—</dd></div>
    <div><dt>乙和丙的缓冲各剩</dt><dd id="fig3-b">—</dd></div>
    <div><dt>出钱的一方最后少了</dt><dd id="fig3-p">—</dd></div>
  </dl>
  <p class="verdict" id="fig3-say" aria-live="polite"></p>
  ${tbl('表格：四种给法', `<table class="bs"><thead><tr><th>给甲</th><th>今天违约</th><th>甲还给乙、丙各</th><th>乙、丙缓冲各剩</th><th>外部债权人少拿</th><th>出钱的一方少了（送）</th><th>出钱的一方少了（借）</th></tr></thead><tbody>
    ${D.rows3.map(r => `<tr><td class="n">${r.G}</td><td>${r.who}</td><td class="n">${r.paid}</td><td>${r.buf}${r.bcDef ? '（且各自违约）' : ''}</td><td class="n">${r.extLoss}</td><td class="n">${r.give}</td><td>${r.lend}${r.tomorrow ? '（甲明天违约于这笔借款）' : ''}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">在这个模型中：三家一样大，每家今天到期的投资收入 ${D.A}、先付外部债权人 ${D.V}，同业之间各欠出、各被欠 ${D.Y}，缓冲 ${D.BUF}；完全连接，外部债务优先，一天结清；甲应还乙、丙各 ${D.Y / 2}，线上写的是它实际还了多少；甲只收回 ${D.A - D.SHORT}，除此之外没有别的资产；违约不另计损失</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S09-07 课文 v1 候选.md'),
  n: 7,
  q: '最后贷款人、存款保险和注资各自针对哪个环节？',
  goal: '能把每种干预工具对应到它要打断的那一步机制',
  desc: 'MarketPilot S09-07：1825 年与 1866 年英格兰银行的放款，恐慌怎样一环扣一环传开，白芝浩《伦巴第街》的两条规则与后来的压缩版，出借人按什么价收下抵押品，借给资不抵债的机构为什么等于送钱，2008 年联储、财政部与联邦存款保险公司的放款、注资和担保，以及 2023 年 3 月 12 日的系统性风险例外。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场：沃尔特·白芝浩（Walter Bagehot），<em>Lombard Street: A Description of the Money Market</em>，扉页，伦敦 Henry S. King &amp; Co.，1873 年（收藏馆著录为第 2 版）· Biblioteca Europea di Informazione e Cultura（BEIC）数字图书馆 · 公有领域 · <a href="${PAGE}">Wikimedia Commons</a>。扫描原样呈现，只作缩放和裁切。课内各图为原创示意；河岸银行与甲、乙、丙都是虚构的教学设定。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：钱、付清<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：贷款抵押、违约<br><span class="sw" style="border-top:3px dashed var(--ink)"></span>虚线：要借的数、明天还不上<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：选中的一环</div>
      <div><b>史实与模型</b>开场是《伦巴第街》1873 年的真实扉页。图 1 是示意，不对应某一场危机。图 2 的河岸银行、出借人的三种估价和九折都是教学假设，「按面值」借用了 2023 年银行定期融资计划的做法。图 3 的甲、乙、丙是三家机构的教学模型，给多少、送还是借都是假设</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
