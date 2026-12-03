// S09-03 课程页配置：课文之外的部分（开场、图、读图说明、来源代号）。由 site/tools/lesson-build/assemble.js 读取
// 史实数据只有一份：site/lessons/S09-03/history.js；沙盘模型：liquidity.js；其余数字与固定文字：data.js。
// 这里读同样的文件，生成静态的 SVG（图 4、图 6）和各图的表格视图；图 1、图 2、图 3、图 5 的交互由 site/lessons/S09-03/lesson.js 完成
const fs = require('fs'), path = require('path'), vm = require('vm');
const SITE = path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S09-03');
const MD = path.join(__dirname, '..', 'S09-03 课文 v1 候选.md');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(SITE, 'data.js'), 'utf8'), box);
const D = box.window.S0903Data;
const H = require(path.join(SITE, 'history.js'));
const M = require(path.join(SITE, 'liquidity.js'));
const { inline } = require(path.join(__dirname, '..', '..', '..', 'site', 'tools', 'lesson-build', 'md2html.js'));

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const f1 = n => String(Math.round(n * 10) / 10);
const fmt = M.fmt;
const srcTag = (src, st) => '<span class="srcs-in">' + src.map(c => '<a href="#src-' + c + '">' + c + '</a>').join(' · ') + (st ? ' <b class="stt' + (st === '◐' ? ' half' : '') + '">' + st + '</b>' : '') + '</span>';
const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

// 课文里图块中的表（静态版），原样取出
const mdLines = fs.readFileSync(MD, 'utf8').replace(/\r/g, '').split('\n');
function blockTable(n) {
  const i = mdLines.findIndex(l => l.startsWith('> **【图 ' + n + '】'));
  const rows = [];
  for (let k = i; k < mdLines.length && mdLines[k].startsWith('>'); k++) if (/^> \|/.test(mdLines[k]) && !/^> \|\s*-/.test(mdLines[k])) rows.push(mdLines[k].replace(/^> \||\|\s*$/g, '').split('|').map(c => c.trim()));
  if (rows.length < 2) throw new Error('图 ' + n + ' 的表没找到');
  const [h, ...b] = rows;
  return '<div class="tblw"><table class="bs"><thead><tr>' + h.map(c => '<th>' + inline(c) + '</th>').join('') + '</tr></thead><tbody>' +
    b.map(r => '<tr>' + r.map(c => '<td>' + inline(c) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
}

/* ---------- 开场：形式 A，1907 年华尔街人群照（权利记录见 docs/照片来源与权利记录.md） ---------- */
const NYPL = 'https://old-digitalcollections.nypl.org/items/510d47dd-5b2c-a3d9-e040-e00a18064a99';
const hero = `    <figure class="ph has-photo" aria-labelledby="ph-sub">
      <span class="hkind">历史照片</span>
      <img class="ph-img" src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/1907_Panic.png/960px-1907_Panic.png" alt="华尔街上挤满了人，右侧是带柱廊的国库分署大楼">
      <span class="ph-shade" aria-hidden="true"></span>
      <p class="ph-date">1907 · 10 · 22　星期二</p>
      <p class="ph-big">约<em>三个小时</em>，<br>约 800 万美元现金，<br>中午刚过，暂停营业。</p>
      <p class="ph-sub" id="ph-sub">尼克博克信托公司被挤兑的那个上午。数字据亚特兰大联储研究者整理的记录（TM90）。</p>
      <figcaption class="ph-cap"><a href="${NYPL}" rel="noopener">华尔街金融恐慌时期的人群。纽约公共图书馆馆藏，1907 年（馆藏推定）。</a></figcaption>
    </figure>`;

/* ---------- 图 1：保护圈（分步，lesson.js 画 SVG） ---------- */
const memb = { member: '直接会员', non: '不是直接会员', unk: '会员身份未核实', out: '—', hub: '—' };
const edgeType = { agency: '清算代理', aid: '直接援助', aidi: '间接援助', person: '人事关联' };
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">保护圈：谁在圈内，谁在圈边</span><span class="kind">史实</span></figcaption>
  <p class="pf-desc">实心圆圈只表示一件事：是不是纽约清算所的直接会员。点「下一步」，从 10 月 14 日走到 11 月初</p>
  <div class="legend">
    <span class="eq">直接会员 ≠ 清算代理 ≠ 紧急援助</span>
    <span class="lg"><svg viewBox="0 0 30 12" aria-hidden="true"><rect x="1" y="1" width="28" height="10" rx="3" fill="#111827"/></svg>圈内深色框：直接会员</span>
    <span class="lg"><svg viewBox="0 0 30 12" aria-hidden="true"><line x1="0" y1="6" x2="30" y2="6" stroke="#111827" stroke-width="1.2"/></svg>细墨线：清算代理</span>
    <span class="lg"><svg viewBox="0 0 30 12" aria-hidden="true"><line x1="0" y1="6" x2="30" y2="6" stroke="#5F6878" stroke-width="1.8" stroke-dasharray="6 4"/></svg>灰虚线：已宣布终止（实际停止时间未核实）</span>
    <span class="lg"><svg viewBox="0 0 30 12" aria-hidden="true"><line x1="0" y1="6" x2="30" y2="6" stroke="#7A5CFF" stroke-width="2.5"/></svg>紫实线：直接援助</span>
    <span class="lg"><svg viewBox="0 0 30 12" aria-hidden="true"><line x1="0" y1="6" x2="30" y2="6" stroke="#7A5CFF" stroke-width="2" stroke-dasharray="6 5"/></svg>紫虚线：间接援助</span>
    <span class="lg"><svg viewBox="0 0 30 12" aria-hidden="true"><line x1="0" y1="6" x2="30" y2="6" stroke="#9AA1AD" stroke-width="2" stroke-dasharray="1.5 4" stroke-linecap="round"/></svg>点线：人事关联</span>
    <span class="lg"><svg viewBox="0 0 30 12" aria-hidden="true"><rect x="1" y="1" width="28" height="10" rx="3" fill="#fff" stroke="#9AA1AD" stroke-dasharray="4 3"/></svg>灰虚框：关系未确立 / 未核实</span>
  </div>
  <div class="pf-stage f1"></div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：三件事分开看，以及图中各机构的会员资格与来源</summary>
  ${blockTable(1)}
  <div class="tblw"><table class="bs tv"><thead><tr><th>机构</th><th>清算所会员资格</th><th>清算代理</th><th>来源</th></tr></thead><tbody>
    ${Object.keys(H.NODES).filter(id => !['PPL', 'BAR', 'SPARE', 'CH'].includes(id)).map(id => { const n = H.NODES[id];
      return '<tr><td>' + esc(n.name) + '</td><td>' + (memb[n.m] || '—') + (n.st ? ' ' + n.st : '') + (n.note ? '（' + esc(n.note) + '）' : '') + '</td><td>' + esc(n.agent || '—') + '</td><td>' + (n.src ? srcTag(n.src) : '—') + '</td></tr>'; }).join('\n    ')}
  </tbody></table></div>
  <ul class="edges">${H.EDGES.map(e => '<li><b>' + edgeType[e.type] + '</b> ' + esc(e.tip) + ' ' + srcTag(e.src) + '</li>').join('')}</ul>
  </details>
</figure>`;

/* ---------- 图 2、图 3：保护圈沙盘（模型，lesson.js 驱动） ---------- */
const book = '金库现金 5、存放同业 10、通知贷款 25、证券 15、抵押贷款与长期贷款 40、房地产及其他 15；存款 100、资本 10';
const limits = `<details class="limits"><summary>这个模型没有模拟什么</summary><ul>${D.LIMITS.map(x => '<li>' + x + '</li>').join('')}</ul></details>`;
const sbBar = '<div class="sb-bar"><button type="button" data-sb="prev">上一步</button><button type="button" class="pri" data-sb="next">下一步</button><button type="button" data-sb="end">直接看结果</button><button type="button" data-sb="again">重来</button><span class="cnt"></span></div>';
const m5row = (basis, k) => {
  const r = M.runDay({ W: D.M5.W, panic: true, channel: true, appraisal: basis, trueK: k }), v = r.truth;
  return { r, v, cells: [basis + ' → 借 ' + fmt(r.borrow), String(k), r.steps.map(x => fmt(x.cash)).join(' + ') + ' = ' + fmt(r.paid),
    r.survived ? '撑过当天' : '停业，差 ' + fmt(r.short), fmt(r.fire) + '（通知贷款 ' + fmt(r.loss.L) + '、证券 ' + fmt(r.loss.S) + '）', fmt(v.impair),
    fmt(v.nw, { sign: true }), fmt(v.gap)] };
};
const M5ROWS = [[25, 40], [25, 25], [40, 40], [40, 25]].map(([b, k]) => m5row(b, k));
const fig2 = `<figure class="pf sbx" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">保护圈沙盘：一夜之间看不清</span><span class="kind model">模型 · 示意数字</span></figcaption>
  <div class="sim" data-scn="M5">
    <p class="caveat">这不是任何真实机构的账目。示意的「信托公司甲」：${book}。恐慌中，今天要付 ${D.M5.W}；有借款渠道：以抵押贷款作抵押，按估价的 ${D.M5.ratio}% 放款，只借当日所需</p>
    <fieldset class="sb-ask"><legend>${D.M5.ask}</legend><div class="opts">
      <label><input type="radio" name="fig2-basis" value="25">按 25 估价（最多借 ${fmt(M.mul(25, M.F(3, 4)))}）</label>
      <label><input type="radio" name="fig2-basis" value="40">按 40 估价（最多借 ${fmt(M.mul(40, M.F(3, 4)))}）</label>
    </div></fieldset>
    <div class="go"><button type="button" class="pri" data-sb="go" disabled>开始这一天</button><span class="go-n">先选一种估价</span></div>
    <div class="sb-out" aria-live="polite"></div>
    <div class="sb-ctrl" hidden><div class="sb-now"></div>${sbBar}</div>
    <div class="sb-reveal" hidden></div>
    <p class="sb-always">${D.M5.always}</p>
    ${limits}
  </div>
  <p class="sb-hist" hidden>${D.M5.hist}</p>
  <details class="tbl"><summary>表格：四种结局</summary><div class="tblw"><table class="bs"><thead><tr><th>分支</th><th>放款依据</th><th>抵押贷款的真实价值</th><th>当日现金来源</th><th>当日结果</th><th>甩卖损失</th><th>减值</th><th>模型净资产</th><th>抵押品覆盖缺口</th></tr></thead><tbody>
    ${M5ROWS.map((x, i) => '<tr><td>' + '①②③④'[i] + '</td>' + x.cells.map((c, j) => '<td' + ([1, 5, 6, 7].includes(j) ? ' class="n"' : '') + '>' + c + '</td>').join('') + '</tr>').join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">现金与存放同业合计 15，按 1906 年纽约州「15% 准备、其中 5% 为现金」设计。${D.M5.ratio}% 借自清算所贷款凭证的抵押比例；1907 年信托公司并不能获得这种凭证，这里是假设「如果有」。折价比例为假设，1907 年没有可直接对应的数据</p>
</figure>`;

const M6 = [1, 2, 3].map(p => M.runM6(p));
const aCell = m => (m.a.survived ? '撑过' : '停业') + (m.a.soldS ? (m.a.survived ? '，但卖过面值 ' + fmt(m.a.steps.find(x => x.kind === 'S').face) + ' 的证券' : '（卖过证券）') : '');
const bCell = m => { const b = m.b;
  return '提款 ' + fmt(b.W) + '，' + (b.survived ? '撑过' : '最多付出 ' + fmt(b.paid) + '，停业') + '；甩卖损失 ' + fmt(b.fire) + '，模型净资产 ' + fmt(b.truth.nw); };
const fig3 = `<figure class="pf sbx" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">保护圈沙盘：一家倒下，另一家怎样</span><span class="kind model">模型 · 示意数字</span></figcaption>
  <div class="sim" data-scn="M6">
    <p class="caveat">这不是任何真实机构的账目。两家资产相同的示意信托公司甲、乙，账目同图 2，两天。第 1 天甲要付 75；第 2 天乙原本只有 ${D.M6.base} 的提款，若甲停业，乙的提款多出 ${D.M6.extra}；若甲第 1 天卖过证券，第 2 天证券只能按七折卖</p>
    <fieldset class="sb-ask"><legend>谁有借款渠道？</legend><div class="opts">
      ${D.M6.paths.map((t, i) => '<label><input type="radio" name="fig3-path" value="' + (i + 1) + '"' + (i ? '' : ' checked') + '>' + '①②③'[i] + ' ' + t + '</label>').join('\n      ')}
    </div></fieldset>
    <div class="go"><button type="button" class="pri" data-sb="go">开始这两天</button><label><input type="checkbox" data-sb="predon" checked>开始前先让我猜一猜</label></div>
    <div class="sb-pred" hidden></div>
    <div class="sb-out" aria-live="polite"></div>
    <div class="sb-ctrl" hidden><div class="sb-now"></div>${sbBar}</div>
    <div class="sb-predres" hidden></div>
    <p class="sb-always">${D.M5.always}</p>
    ${limits}
  </div>
  <p class="sb-moral">${D.M6.note}</p>
  <details class="tbl"><summary>表格：三条路径</summary><div class="tblw"><table class="bs"><thead><tr><th>路径</th><th>设定</th><th>甲（第 1 天）</th><th>乙（第 2 天）</th></tr></thead><tbody>
    ${M6.map((m, i) => '<tr><td>' + '①②③'[i] + '</td><td>' + D.M6.paths[i] + '</td><td>' + aCell(m) + '</td><td>' + bCell(m) + '</td></tr>').join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">③ 中「第 2 天证券按七折」的规则被触发，但乙没有卖证券，所以不影响结果。传染带来的 ＋${D.M6.extra} 为假设，1907 年没有可直接对应的数据</p>
</figure>`;

/* ---------- 图 4：传导环（静态 SVG，宽版与窄版） ---------- */
function arrowHead(x, y, ang, cls) {
  const a = 8, p1 = [x - a * Math.cos(ang - 0.45), y - a * Math.sin(ang - 0.45)], p2 = [x - a * Math.cos(ang + 0.45), y - a * Math.sin(ang + 0.45)];
  return `<path class="${cls || 'ah'}" d="M${f1(x)} ${f1(y)}L${f1(p1[0])} ${f1(p1[1])}L${f1(p2[0])} ${f1(p2[1])}Z"/>`;
}
function line(x1, y1, x2, y2, cls) { const ang = Math.atan2(y2 - y1, x2 - x1); return `<line class="${cls || 'ln'}" x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2 - 6 * Math.cos(ang))}" y2="${f1(y2 - 6 * Math.sin(ang))}"/>` + arrowHead(x2, y2, ang); }
function chainBox(x, y, w, h, i, lines, fs) {
  const loop = i + 1 >= D.LOOP_TO;
  const y0 = y + h / 2 - (lines.length - 1) * (fs + 4) / 2 + fs * 0.36;
  return `<g class="cb${loop ? ' loop' : ''}"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12"/><text class="cn" x="${x + 9}" y="${y + 15}">${i + 1}</text>` +
    lines.map((t, k) => `<text x="${f1(x + w / 2)}" y="${f1(y0 + k * (fs + 4))}" text-anchor="middle">${t}</text>`).join('') + '</g>';
}
function fig4Wide() {
  const bw = 132, bh = 62, gap = 20, x = c => 10 + c * (bw + gap), yT = 16, yB = 156;
  const pos = [[0, yT], [1, yT], [2, yT], [3, yT], [4, yT], [4, yB], [3, yB], [2, yB]];
  let s = '';
  D.CHAIN.forEach((c, i) => { s += chainBox(x(pos[i][0]), pos[i][1], bw, bh, i, c.w, 14); });
  for (let i = 0; i < 4; i++) s += line(x(i) + bw + 2, yT + bh / 2, x(i + 1) - 2, yT + bh / 2);
  s += line(x(4) + bw / 2, yT + bh + 2, x(4) + bw / 2, yB - 2);
  for (const c of [4, 3]) s += line(x(c) - 2, yB + bh / 2, x(c - 1) + bw + 2, yB + bh / 2);
  // 回弧：第 8 环 → 第 3 环
  const sx = x(2), sy = yB + bh / 2, ex = x(2) + 28, ey = yT + bh + 3;
  s += `<path class="back" d="M${sx - 2} ${sy}C${sx - 70} ${sy} ${sx - 70} ${ey + 30} ${ex} ${ey + 6}"/>` + arrowHead(ex, ey, Math.atan2(-6, 70), 'ah back');
  s += `<text class="bl" x="${sx - 62}" y="${sy - 34}" text-anchor="end">回到第 ${D.LOOP_TO} 环</text>`;
  return `<svg class="f4w" viewBox="0 0 760 232" aria-hidden="true">${s}</svg>`;
}
function fig4Narrow() {
  const bx = 14, bw = 236, bh = 40, step = 56, y = i => 10 + i * step;
  let s = '';
  D.CHAIN.forEach((c, i) => { s += chainBox(bx, y(i), bw, bh, i, [c.t], 14); });
  for (let i = 0; i < 7; i++) s += line(bx + bw / 2, y(i) + bh + 1, bx + bw / 2, y(i + 1) - 1);
  const t = D.LOOP_TO - 1, sy = y(7) + bh / 2, ey = y(t) + bh / 2;
  s += `<path class="back" d="M${bx + bw + 2} ${sy}C${bx + bw + 84} ${sy} ${bx + bw + 84} ${ey} ${bx + bw + 8} ${ey}"/>` + arrowHead(bx + bw + 2, ey, Math.PI, 'ah back');
  s += `<text class="bl" x="${bx + bw + 34}" y="${(sy + ey) / 2 - 4}" text-anchor="middle">回到</text><text class="bl" x="${bx + bw + 34}" y="${(sy + ey) / 2 + 13}" text-anchor="middle">第 ${D.LOOP_TO} 环</text>`;
  return `<svg class="f4n" viewBox="0 0 360 ${y(8) - 6}" aria-hidden="true">${s}</svg>`;
}
const fig4 = `<figure class="pf" id="fig4" aria-labelledby="fig4-t">
  <figcaption class="pf-hd"><span class="flab">图 4</span><span id="fig4-t">现金需求如何从柜台传到交易所</span><span class="kind">史实</span></figcaption>
  <div class="pf-stage f4" role="img" aria-label="${D.CHAIN.map(c => c.t).join('，然后') + '，又回到' + D.CHAIN[D.LOOP_TO - 1].t}">
    ${fig4Wide()}
    ${fig4Narrow()}
  </div>
  <p class="chain-txt">${D.CHAIN.map(c => c.t).join(' → ')} → 回到「${D.CHAIN[D.LOOP_TO - 1].t}」</p>
  <p class="pf-note">每一环都是一个人或一家机构在做对自己合理的事。图上不画利率或股价曲线</p>
</figure>`;

/* ---------- 图 5：贷款凭证（分步，示意） ---------- */
const C = D.CERT;
const fig5 = `<figure class="pf" id="fig5" aria-labelledby="fig5-t">
  <figcaption class="pf-hd"><span class="flab">图 5</span><span id="fig5-t">清算所贷款凭证怎样腾出现金</span><span class="kind">示意</span></figcaption>
  <p class="pf-desc">甲银行今天在清算中欠乙银行 ${C.owe} 万美元。点「下一步」，比较没有凭证和有凭证时，甲的金库现金怎样变化</p>
  <div class="pf-stage f5">
    <div class="cert">
      <div class="bk"><h4>甲银行</h4><p data-s="1">在清算中欠乙银行 ${C.owe} 万美元</p>
        <div class="vault"><span class="vl">金库现金</span><div class="vbar"><i class="rest"><span>其余现金</span></i><i class="seg"><span>${C.owe} 万</span></i></div><b class="vnote"></b></div></div>
      <div class="mid">
        <div class="tok cash" data-s="2">没有凭证：付出 ${C.owe} 万美元现金 →</div>
        <div class="tok coll" data-s="3">市值 ${C.coll} 万美元的贷款 → 抵押给清算所</div>
        <div class="ch" data-s="3">清算所<small>按抵押品市值最多 ${C.ratio}% 发凭证</small></div>
        <div class="tok paper" data-s="3">领到 ${C.coll * C.ratio / 100} 万美元凭证，用凭证付给乙 →</div>
      </div>
      <div class="bk"><h4>乙银行</h4><p data-s="1">在清算中应收甲 ${C.owe} 万美元</p><p class="acc" data-s="4">接受凭证：${C.rate}% 年息，全体会员共同的信用作保</p></div>
    </div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">${C.owe} 万、${C.coll} 万美元是举例；按市值最多 ${C.ratio}%、年息 ${C.rate}% 是 1907 年清算所贷款凭证的规则。凭证只发给会员</p>
</figure>`;

/* ---------- 图 6：分层时间线（静态 SVG，lesson.js 加上点选与开关） ---------- */
const DAYS = 26;
const dayIdx = at => { const [m, d] = at.split('-').map(Number); return m === 10 ? d - 12 : 20 + d - 1; };
const dayLab = i => (i < 20 ? '10-' + (i + 12) : '11-' + String(i - 19).padStart(2, '0'));
const sp = s => s.replace(/^(\d\d)-0?(\d+)$/, (m, a, b) => a + '-' + b);
// 同一泳道里的点和横条按位置排开，互不重叠：返回每一条的 [中心, 起, 止, 子行]
function pack(items, offsets, gap) {
  const rows = [], out = [];
  items.slice().sort((a, b) => a.lo - b.lo || a.i - b.i).forEach(it => {
    let r = rows.findIndex(end => end + gap < it.lo);
    if (r < 0) { r = rows.length; rows.push(-1e9); }
    if (r >= offsets.length) throw new Error('图 6 泳道太挤：' + it.i);
    rows[r] = it.hi; out[it.i] = offsets[r];
  });
  return out;
}
function nodeSvg(e, i, x, y, x2, y2) {
  const cls = 'nd l-' + e.lane + (e.st === '◐' ? ' half' : '');
  const tip = '<title>' + esc(e.date + ' · ' + H.LANES[e.lane].name + '：' + e.text) + '</title>';
  if (x2 !== undefined) {
    const vert = x2 === x;
    const rx = vert ? x - 4.5 : x - 5, ry = vert ? y - 5 : y - 4.5, w = vert ? 9 : x2 - x + 10, h = vert ? y2 - y + 10 : 9;
    return `<g class="${cls} span" data-i="${i}" data-cat="${e.cat || ''}">${tip}<rect class="hit" x="${f1(rx - 3)}" y="${f1(ry - 3)}" width="${f1(w + 6)}" height="${f1(h + 6)}" rx="7"/><rect class="bd" x="${f1(rx)}" y="${f1(ry)}" width="${f1(w)}" height="${f1(h)}" rx="4.5"/></g>`;
  }
  return `<g class="${cls}" data-i="${i}" data-cat="${e.cat || ''}">${tip}<circle class="hit" cx="${f1(x)}" cy="${f1(y)}" r="8"/><circle class="bd" cx="${f1(x)}" cy="${f1(y)}" r="5"/>` +
    (e.st === '◐' ? `<path class="hf" d="M${f1(x)} ${f1(y - 5)}A5 5 0 0 1 ${f1(x)} ${f1(y + 5)}Z"/>` : '') + '</g>';
}
function fig6Wide() {
  // 左边一栏只写泳道名；各层「我们有多确定」写在图下的说明里（两种版式共用）
  const W = 700, b0 = 90, bw = 28, d0 = 240, d1 = 568, r0 = 578, rw = 30, top = 48, lh = 52;
  const dayW = (d1 - d0) / DAYS;
  const X = at => at.startsWith('b:') ? b0 + (+at.slice(2) + 0.5) * bw : at.startsWith('r:') ? r0 + (+at.slice(2) + 0.5) * rw : d0 + (dayIdx(at) + 0.5) * dayW;
  const laneY = l => top + H.LANE_ORDER.indexOf(l) * lh;
  const rateTop = top + 5 * lh, depTop = rateTop + 52, HH = depTop + 30;
  let s = '';
  H.LANE_ORDER.forEach((l, k) => {
    const y = laneY(l);
    s += `<rect class="lane${k % 2 ? ' alt' : ''}" x="0" y="${y}" width="${W}" height="${lh}"/><text class="lnm" x="6" y="${y + lh / 2 + 4.5}">${H.LANES[l].name}</text>`;
  });
  s += `<text class="hd" x="${b0 + 2.5 * bw}" y="15" text-anchor="middle">之前</text><text class="hd" x="${d0 + 2}" y="15">1907 年 10 月</text><text class="hd" x="${f1(d0 + 20 * dayW + 2)}" y="15">11 月</text><text class="hd" x="${r0 + 2 * rw}" y="15" text-anchor="middle">之后</text>`;
  H.BANDS.b.forEach((b, k) => { s += `<text class="ax" x="${f1(b0 + (k + 0.5) * bw)}" y="${b[1] ? 30 : 36}" text-anchor="middle">${b[0]}</text>` + (b[1] ? `<text class="ax" x="${f1(b0 + (k + 0.5) * bw)}" y="41" text-anchor="middle">${b[1]}</text>` : ''); });
  H.BANDS.r.forEach((b, k) => { s += `<text class="ax" x="${f1(r0 + (k + 0.5) * rw)}" y="30" text-anchor="middle">${b[0]}</text><text class="ax" x="${f1(r0 + (k + 0.5) * rw)}" y="41" text-anchor="middle">${b[1]}</text>`; });
  for (let i = 0; i < DAYS; i += 2) s += `<text class="ax d" x="${f1(d0 + (i + 0.5) * dayW)}" y="36" text-anchor="middle">${i < 20 ? i + 12 : i - 19}</text>`;
  for (const x of [(b0 + 5 * bw + d0) / 2, (d1 + r0) / 2]) s += `<line class="brk" x1="${x}" y1="22" x2="${x}" y2="${HH - 2}"/>`;
  const packed = {};
  H.LANE_ORDER.forEach(l => {
    const items = H.T.map((e, i) => ({ e, i })).filter(o => o.e.lane === l).map(({ e, i }) => { const x = X(e.at), x2 = e.to ? X(e.to) : x; return { i, lo: x - 6, hi: x2 + 6 }; });
    Object.assign(packed, pack(items, [0, -14, 14], 0));
  });
  H.T.forEach((e, i) => { const y = laneY(e.lane) + lh / 2 + packed[i]; s += e.to ? nodeSvg(e, i, X(e.at), y, X(e.to), y) : nodeSvg(e, i, X(e.at), y); });
  // 通知贷款利率：只标有记载的点，不连线
  const base = rateTop + 42;
  s += `<text class="lnm" x="6" y="${rateTop + 24}">通知贷款</text><text class="lnm" x="6" y="${rateTop + 40}">年利率</text><line class="axl" x1="${d0}" y1="${base}" x2="${d1}" y2="${base}"/>`;
  H.RATES.forEach(r => {
    const x = X(r.at), h = r.v * 0.28;
    s += `<g class="rt"><title>${esc(r.date + '：' + r.note)}</title><line x1="${f1(x)}" y1="${base}" x2="${f1(x)}" y2="${f1(base - h)}"/><circle cx="${f1(x)}" cy="${f1(base - h)}" r="3"/>` +
      (r.approx ? `<text x="${f1(x + 6)}" y="${f1(base - h + 4)}">约 ${r.v}%</text>` : `<text x="${f1(x)}" y="${f1(base - h - 5)}" text-anchor="middle">${r.v}%</text>`) + '</g>';
  });
  // 信托公司存款：只有两个时点
  const [p, q] = H.DEPOSITS.at.map(X), dy = depTop + 15;
  s += `<text class="lnm" x="6" y="${dy + 4.5}">信托公司存款</text><g class="dep"><title>${esc(H.DEPOSITS.text)}</title><rect x="${f1(p - 4)}" y="${dy - 4}" width="8" height="8"/><rect x="${f1(q - 4)}" y="${dy - 4}" width="8" height="8"/>` +
    `<text x="${f1((d0 + d1) / 2)}" y="${dy + 4}" text-anchor="middle">减少超过 36%（只有两个时点，中间不画曲线）</text></g>`;
  return `<svg class="f6w" viewBox="0 0 ${W} ${HH}" aria-hidden="true">${s}</svg>`;
}
function fig6Narrow() {
  const W = 334, l0 = 40, lw = 48, rc = 280, hdr = 30, bh = 30, gap = 8, dh = 17;
  const ds = hdr + 5 * bh + gap, rs = ds + DAYS * dh + gap, HH = rs + 4 * bh + 6;
  const Y = at => at.startsWith('b:') ? hdr + (+at.slice(2) + 0.5) * bh : at.startsWith('r:') ? rs + (+at.slice(2) + 0.5) * bh : ds + (dayIdx(at) + 0.5) * dh;
  const laneX = l => l0 + (H.LANE_ORDER.indexOf(l) + 0.5) * lw;
  let s = '';
  H.LANE_ORDER.forEach((l, k) => { s += `<rect class="lane${k % 2 ? ' alt' : ''}" x="${l0 + k * lw}" y="${hdr - 4}" width="${lw}" height="${HH - hdr + 2}"/><text class="lnm" x="${f1(laneX(l))}" y="18" text-anchor="middle">${H.LANES[l].short}</text>`; });
  s += `<text class="lnm" x="${rc + 26}" y="18" text-anchor="middle">利率</text>`;
  H.BANDS.b.forEach((b, k) => { const y = hdr + (k + 0.5) * bh; s += `<text class="ax" x="2" y="${b[1] ? y - 2 : y + 4}">${b[0]}</text>` + (b[1] ? `<text class="ax" x="2" y="${y + 10}">${b[1]}</text>` : ''); });
  H.BANDS.r.forEach((b, k) => { const y = rs + (k + 0.5) * bh; s += `<text class="ax" x="2" y="${y - 2}">${b[0]}</text><text class="ax" x="2" y="${y + 10}">${b[1]}</text>`; });
  for (let i = 0; i < DAYS; i++) s += `<text class="ax d" x="2" y="${f1(ds + (i + 0.5) * dh + 3.5)}">${sp(dayLab(i))}</text>`;
  for (const y of [ds - gap / 2, rs - gap / 2]) s += `<line class="brk" x1="2" y1="${y}" x2="${W - 2}" y2="${y}"/>`;
  const packed = {};
  H.LANE_ORDER.forEach(l => {
    const items = H.T.map((e, i) => ({ e, i })).filter(o => o.e.lane === l).map(({ e, i }) => { const y = Y(e.at), y2 = e.to ? Y(e.to) : y; return { i, lo: y - 6, hi: y2 + 6 }; });
    Object.assign(packed, pack(items, [0, -14, 14], 0));
  });
  H.T.forEach((e, i) => { const x = laneX(e.lane) + packed[i]; s += e.to ? nodeSvg(e, i, x, Y(e.at), x, Y(e.to)) : nodeSvg(e, i, x, Y(e.at)); });
  H.RATES.forEach(r => { const y = Y(r.at); s += `<g class="rt"><title>${esc(r.date + '：' + r.note)}</title><circle cx="${rc + 4}" cy="${f1(y)}" r="3"/><text x="${rc + 9}" y="${f1(y + 4)}">${r.approx ? '约' : ''}${r.v}%</text></g>`; });
  return `<svg class="f6n" viewBox="0 0 ${W} ${HH}" aria-hidden="true">${s}</svg>`;
}
const fig6 = `<figure class="pf" id="fig6" aria-labelledby="fig6-t">
  <figcaption class="pf-hd"><span class="flab">图 6</span><span id="fig6-t">分层时间线</span><span class="kind">史实</span></figcaption>
  <p class="pf-desc">每个点是一条记载，横条是跨几天的记载。点它，或用 Tab 键移到它上面，看事实、来源代号和核验状态：✔ 读到了来源原文；◐ 只有二手概述，或几份来源说法不一</p>
  <div class="cats" role="group" aria-label="突出显示一类机构">突出显示：${Object.entries(H.CATS).map(([k, v]) => '<button type="button" data-cat="' + k + '" aria-pressed="false">' + v + '</button>').join('')}</div>
  <div class="pf-stage f6">
    ${fig6Wide()}
    ${fig6Narrow()}
  </div>
  <dl class="f6-key">${H.LANE_ORDER.map(l => '<div class="l-' + l + '"><dt>' + H.LANES[l].name + '</dt><dd>' + H.LANES[l].sure.join('') + '</dd></div>').join('')}</dl>
  <p class="f6-dep">${H.DEPOSITS.text} ${srcTag(H.DEPOSITS.src)}</p>
  <div class="f6-det" aria-live="polite"><p class="idle">点图上的一个点，这里显示它的记载</p></div>
  <details class="tbl"><summary>表格：五层与把握程度，以及图上的每一条记载</summary>
  ${blockTable(6)}
  <div class="tblw"><table class="bs"><thead><tr><th>日期</th><th>层次</th><th>记载</th><th>来源与核验</th></tr></thead><tbody>
    ${H.T.map(e => '<tr><td>' + esc(e.date) + '</td><td>' + H.LANES[e.lane].name + '</td><td>' + esc(e.text) + (e.diff ? '<br><small>' + esc(e.diff) + '</small>' : '') + '</td><td>' + srcTag(e.src, e.st) + '</td></tr>').join('\n    ')}
    ${H.RATES.map(r => '<tr><td>' + r.date + '</td><td>通知贷款年利率</td><td>' + (r.approx ? '约 ' : '') + r.v + '%：' + esc(r.note) + '</td><td>' + srcTag(r.src) + '</td></tr>').join('\n    ')}
  </tbody></table></div>
  </details>
  <p class="pf-note">「其他银行」一栏保留了后来的记载：第一波冲击在涉事会员银行处被接住，不等于此后所有银行问题都消失了。纽约市债券和 TC&amp;I 交易两条，课文正文没有展开</p>
</figure>`;

/* ---------- 来源：图中代号的对照（锚点供图里的代号跳转），完整书目在其后，取自课文 ---------- */
const CODES = [
  ['TM90', 'Tallman and Moen, "Lessons from the Panic of 1907", 1990'],
  ['FRH', 'Federal Reserve History（联储史料网站）："The Panic of 1907"，以及有关《联邦储备法》和储备银行开业的两篇文章'],
  ['MT99', 'Moen and Tallman, Working Paper 99-16, 1999'],
  ['FHZ', 'Frydman, Hilt and Zhou, 2015'],
  ['T-CHLC', 'Tallman, "Clearing House Loan Certificates in the Banking Panic of 1907"'],
  ['LSE', 'Morgan and Narron, Liberty Street Economics, 2016'],
  ['SPR', 'Sprague, History of Crises under the National Banking System, 1910'],
  ['OCC', 'Annual Report of the Comptroller of the Currency, 1907'],
  ['WP', 'Wikipedia, "Panic of 1907"（转引 Bruner and Carr, 2007）。只用来发现线索、对照不同记载，不单独作为 ✔ 的依据']
];
const srcNote = '<p class="src-key">图 1、图 6 里的来源代号如下，完整书目在其后。✔ = 读到了来源原文；◐ = 只有二手概述，或几份来源说法不一</p>\n' +
  '<ul class="codes">' + CODES.map(([c, t]) => '<li id="src-' + c + '"><b>' + c + '</b>' + esc(t).replace(/&quot;/g, '"') + '</li>').join('') + '</ul>\n';

module.exports = {
  md: MD,
  n: 3,
  q: '一次局部的投机失败，在什么制度条件下会扩散成全面恐慌？',
  goal: '能区分「经由会员代办清算」「清算所会员资格」「危机时获得集体援助」三件事；能说明为什么在 1907 年 10 月 21 日夜里，没有人能及时判断尼克博克是流动性不足还是资不抵债；能说出财政部、清算所、摩根组织的救助各自的边界',
  desc: 'MarketPilot S09-03：1907 年恐慌。联合铜业囤积失败之后，挤兑为什么落在站在清算所会员圈边的信托公司身上；10 月 21 日夜里为什么没有人能判断尼克博克的账；财政部、清算所和摩根各自有钱，也各有只能交给谁的门槛。',
  scripts: ['data.js', 'liquidity.js', 'history.js'],
  hero,
  credits: `  <p class="credits"><b>照片来源</b> 华尔街金融恐慌时期的人群，1907 年（馆藏推定）· 纽约公共图书馆，Irma and Paul Milstein Division of United States History, Local History and Genealogy（Image ID 723882F）· <a href="${NYPL}" rel="noopener">NYPL Digital Collections</a>。画面经裁切、去色处理，只作开场氛围。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：会员、事实<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：压力、援助<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：此刻这一步<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：已宣布、间接、记载不一</div>
      <div><b>史实与模型</b>图 1、图 4、图 6 是史实，图上的每一条记载都标出来源代号和核验状态。图 5 的 ${C.owe} 万、${C.coll} 万美元是举例，${C.ratio}% 与 ${C.rate}% 是当年凭证的规则。图 2、图 3 是模型：信托公司甲、乙的账目、折价比例和提款数字都是假设，不是任何真实机构的账目</div>`,
  srcNote,
  figs: { 1: fig1, 2: fig2, 3: fig3, 4: fig4, 5: fig5, 6: fig6 }
};
