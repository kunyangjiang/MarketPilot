// S08-04 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S08-04/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、图 1 的柱子与各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S08-04', 'data.js'), 'utf8'), box);
const D = box.window.S0804Data, usd = D.usd, num = D.num;
const f1 = x => x.toFixed(1);

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 开场：形式 D，原创教学图。应当跌 $3，实际跌 $12 ---------- */
function hero() {
  const base = D.ALL[D.key(D.BASE)], exp = D.P0 - base.start, act = D.P0 - base.end, extra = act - exp;
  const pc = x => (x / act * 100).toFixed(2) + '%';
  return `    <figure class="h84 card" aria-labelledby="h84-cap">
      <p class="h84-k" id="h84-cap">北岭电池，这一天没有任何新消息</p>
      <p class="h84-s">一位投资者卖出 <b>${num(D.BASE.shock)}</b> 股。每净卖出 1,000 股，价格下跌 $0.10</p>
      <div class="h84-cols">
        <div class="h84-ax" aria-hidden="true"><span style="top:0">$${D.P0}</span><span style="top:${pc(exp)}">$${base.start}</span><span style="top:100%">$${base.end}</span></div>
        <div class="h84-col"><p class="h84-ch">照这条规则</p><div class="h84-bar"><span class="a" style="height:${pc(exp)}"><b>−$${exp}</b></span></div><p class="h84-end">停在 <b>$${base.start}</b></p></div>
        <div class="h84-col"><p class="h84-ch">收盘时</p><div class="h84-bar"><span class="a" style="height:${pc(exp)}"><b>−$${exp}</b></span><span class="x" style="height:${pc(extra)}"><b>多出来的 $${extra}</b><small>折合 ${num(Math.round(extra * 10000))} 股</small></span></div><p class="h84-end">收在 <b>$${base.end}</b></p></div>
      </div>
      <p class="h84-sum">卖这 ${num(Math.round(extra * 10000))} 股的人，没有听到坏消息。他们是谁？</p>
      <p class="h84-src">假设的数字，只在本课成立</p>
    </figure>`;
}

/* ---------- 图 1：一个账户的三张快照（柱高 = 市值，下段欠款、上段权益） ---------- */
const S = D.snaps, A = D.ACCT;
function bars(narrow) {
  const W = narrow ? 340 : 640, slot = W / 3, bw = narrow ? 74 : 104, top = 74, BH = narrow ? 210 : 230, base = top + BH;
  const sc = v => v / 50000 * BH, g = [];
  const pid = narrow ? 'f1hn' : 'f1hw';
  g.push(`<defs><pattern id="${pid}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="gp-bg"/><line x1="0" y1="0" x2="0" y2="6" class="gp-ln"/></pattern></defs>`);
  g.push(`<line class="base" x1="6" x2="${W - 6}" y1="${base}" y2="${base}"/>`);
  S.forEach((s, i) => {
    const cx = slot * i + slot / 2, x = cx - bw / 2, yTop = base - sc(s.v), yDebt = base - sc(s.debt), yReq = yTop + sc(s.r);
    const head = i === 2 ? (narrow ? `卖出 ${A.sold} 股后` : `卖出 ${A.sold} 股还债后`) : `价格 $${s.p}`;
    const sub = narrow ? `$${s.p} · ${num(s.n)} 股` : `价格 $${s.p} · ${num(s.n)} 股`;
    const c = [];
    c.push(`<text class="hd" x="${cx}" y="18" text-anchor="middle">${i === 2 ? head : '价格 $' + s.p}</text>`);
    c.push(`<text class="sub" x="${cx}" y="36" text-anchor="middle">${i === 2 ? sub : num(s.n) + ' 股'}</text>`);
    c.push(`<text class="mv" x="${cx}" y="${f1(yTop - 7)}" text-anchor="middle">市值 $${num(s.v)}</text>`);
    c.push(`<rect class="debt" x="${f1(x)}" y="${f1(yDebt)}" width="${bw}" height="${f1(base - yDebt)}"/>`);
    c.push(`<rect class="eq" x="${f1(x)}" y="${f1(yTop)}" width="${bw}" height="${f1(yDebt - yTop)}"/>`);
    if (s.gap > 0) c.push(`<rect class="gap" fill="url(#${pid})" x="${f1(x)}" y="${f1(yDebt)}" width="${bw}" height="${f1(yReq - yDebt)}"/>`);
    c.push(`<text class="in w" x="${cx}" y="${f1((yDebt + base) / 2 - 2)}" text-anchor="middle">欠款</text><text class="iv w" x="${cx}" y="${f1((yDebt + base) / 2 + 15)}" text-anchor="middle">$${num(s.debt)}</text>`);
    c.push(`<text class="in" x="${cx}" y="${f1((yTop + yDebt) / 2 - 2)}" text-anchor="middle">权益</text><text class="iv" x="${cx}" y="${f1((yTop + yDebt) / 2 + 15)}" text-anchor="middle">$${num(s.e)}</text>`);
    c.push(`<line class="req" x1="${f1(x - 6)}" x2="${f1(x + bw + 6)}" y1="${f1(yReq)}" y2="${f1(yReq)}"/>`);
    c.push(`<text class="ft" x="${cx}" y="${base + 20}" text-anchor="middle">权益占比 ${s.pct}%</text>`);
    c.push(`<text class="ft rq" x="${cx}" y="${base + 38}" text-anchor="middle">要求 $${num(s.r)}</text>`);
    if (s.gap > 0) c.push(`<text class="ft gp" x="${cx}" y="${base + 56}" text-anchor="middle">缺口 $${num(s.gap)}</text>`);
    else c.push(`<text class="ft ok" x="${cx}" y="${base + 56}" text-anchor="middle">${s.e > s.r ? '合格' : '正好在线上'}</text>`);
    g.push(`<g class="bar" data-s="${i + 1}">${c.join('')}</g>`);
  });
  return `<svg class="${narrow ? 'f1n' : 'f1w'}" viewBox="0 0 ${W} ${base + 66}" aria-hidden="true">${g.join('')}</svg>`;
}
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">一个账户的三张快照</span><span class="kind model">假设账户</span></figcaption>
  <p class="pf-desc">柱高是股票市值：下段欠款，上段权益。紫色虚线是维持要求，市值的 ${A.m}%</p>
  <div class="pf-stage f1">
    ${bars(false)}
    ${bars(true)}
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：三张快照</summary><div class="tblw"><table class="bs"><thead><tr><th>步</th><th>价格</th><th>股数</th><th>市值</th><th>欠款</th><th>权益</th><th>权益占比</th><th>维持要求 ${A.m}%</th></tr></thead><tbody>
    ${S.map((s, i) => `<tr><td class="n">${i + 1}</td><td class="n">$${s.p}</td><td class="n">${num(s.n)}</td><td class="n">$${num(s.v)}</td><td class="n">$${num(s.debt)}</td><td class="n">$${num(s.e)}</td><td class="n">${s.pct}%</td><td class="n">$${num(s.r)}${s.gap ? `（缺口 $${num(s.gap)}）` : ''}</td></tr>`).join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">假设账户：持有 ${num(A.n)} 股北岭电池，欠券商 $${num(A.debt)}，维持要求 ${A.m}%</p>
</figure>`;

/* ---------- 图 2：连锁抛售实验台（价格尺与逐轮表由 lesson.js 画） ---------- */
const seg = (o, lab, opts) => `<div class="f2-o"><span class="f2-ol" id="f2-${o}">${lab}</span><span class="seg" role="group" aria-labelledby="f2-${o}" data-o="${o}">${opts.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(D.BASE[o])}">${t}</button>`).join('')}</span></div>`;
const modeT = m => m === 'all' ? '整户卖掉' : '只卖到线';
const allRows = D.MODES.map(mode => D.MS.map(m => D.KS.map(k => D.SHOCKS.map(shock => {
  const r = D.ALL[D.key({ mode, m, k, shock })];
  return `<tr><td>${modeT(mode)}</td><td class="n">${m}%</td><td class="n">${D.depth(k)}</td><td class="n">${num(shock)}</td><td class="n">${D.usd2(r.start)}</td><td class="n">${r.rows.length}</td><td class="n">${num(r.total)}</td><td class="n">${D.usd2(r.end)}</td></tr>`;
}).join('')).join('')).join('')).join('\n    ');
const B = D.ALL[D.key(D.BASE)];
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">连锁抛售实验台</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选好四项设定，再点「下一轮」一轮一轮往下走。换任何一项设定，都从起点重来</p>
  <div class="ctl f2-ctl">
    ${seg('shock', '外部卖单', D.SHOCKS.map(v => [v, num(v) + ' 股']))}
    ${seg('mode', '处置方式', D.MODES.map(v => [v, modeT(v)]))}
    ${seg('m', '维持要求', D.MS.map(v => [v, v + '%']))}
    ${seg('k', '市场深度', D.KS.map(v => [v, '每千股 ' + D.depth(v)]))}
  </div>
  <div class="pf-stage f2">
    <svg class="f2-svg" id="fig2-svg" viewBox="0 0 340 470" aria-hidden="true"></svg>
    <div class="f2-r">
      <dl class="f2-sum"><div><dt>外部卖单</dt><dd id="fig2-ext">—</dd></div><div class="fs"><dt>强制卖出合计</dt><dd id="fig2-tot">—</dd></div></dl>
      <p class="f2-end" id="fig2-end" hidden></p>
      <ul class="f2-key" aria-hidden="true"><li><i class="k-x"></i>斜纹：外部卖单压低的一段</li><li><i class="k-f"></i>墨黑与深灰：每一轮强制卖出压低的一段</li><li><i class="k-l"></i>紫色虚线：追缴线</li><li><i class="k-g"></i>灰色点线：已整户卖出的批次</li></ul>
    </div>
    <div class="f2-tw"><table class="bs f2-t"><thead><tr><th>轮</th><th>起始价</th><th>被卖出</th><th>股数</th><th>轮末价格</th></tr></thead><tbody id="fig2-tb"></tbody></table></div>
  </div>
  <div class="f2-runs" id="fig2-runs"></div>
  <details class="tbl"><summary>表格：初值下的三轮，与全部 32 种设定的结果</summary><div class="tblw">
    <table class="bs"><caption>初值：外部卖单 ${num(B.shock)} 股，整户卖掉，维持要求 ${B.m}%，每千股 ${D.depth(B.k)}</caption><thead><tr><th>轮</th><th>起始价</th><th>被卖出</th><th>股数</th><th>轮末价格</th></tr></thead><tbody>
    <tr><td class="n">起点</td><td class="n">$${D.P0}</td><td>外部卖单</td><td class="n">${num(B.shock)}</td><td class="n">${usd(B.start)}</td></tr>
    ${B.rows.map((r, i) => `<tr><td class="n">${i + 1}</td><td class="n">${usd(r.at)}</td><td>${r.sold.map(s => s.id + '批').join('、')}</td><td class="n">${num(r.tot)}</td><td class="n">${usd(r.after)}</td></tr>`).join('\n    ')}
    </tbody></table>
    <p class="pf-note">同样的设定只卖到线时，价格停在${usd(D.ALL[D.key({ ...D.BASE, mode: 'line' })].end)}</p>
    <table class="bs"><caption>全部 32 种设定</caption><thead><tr><th>处置方式</th><th>维持要求</th><th>每千股价格变动</th><th>外部卖单</th><th>起始价</th><th>轮数</th><th>强制卖出合计</th><th>最后价格</th></tr></thead><tbody>
    ${allRows}
    </tbody></table>
  </div></details>
  <p class="pf-note">教学模型，账户、价格冲击和处置规则均为假设。四批账户每户 1,000 股，欠款分别是 ${D.GROUPS.map(g => g.id + ' $' + num(g.d)).join('、')}；每一轮只看本轮起始价，卖出按这个价格成交，所得全部还债；没有主动买家，也没有人补钱</p>
</figure>`;

/* ---------- 图 3：两个螺旋（两个圈在「被迫卖出」处相接） ---------- */
const LOSS = [['被迫卖出'], ['价格再跌'], ['价格下跌'], ['本钱减少']];
const MARGIN = [['被迫卖出'], ['价格更不稳'], ['价格剧烈波动', '难成交'], ['保证金要求', '提高'], ['能撑住的', '持仓变小']];
function loops(narrow) {
  // 每个圈是一个椭圆（宽屏时是正圆）：C 圆心，rx、ry 半径；窄屏把两个圈上下摆，下面的圈拉高一些，让五个环节不挤
  const W = narrow ? 340 : 640, H = narrow ? 530 : 380;
  const L1 = narrow ? { C: [170, 140], rx: 105, ry: 100 } : { C: [195, 190], rx: 125, ry: 125 };
  const L2 = narrow ? { C: [170, 370], rx: 110, ry: 130 } : { C: [445, 190], rx: 125, ry: 125 };
  const a1 = narrow ? [90, 180, 270, 360] : [0, 90, 180, 270];              // 亏损螺旋：顺时针
  const a2 = narrow ? [270, 205, 140, 40, -25] : [180, 108, 36, -36, -108];  // 保证金螺旋：逆时针
  const rad = d => d * Math.PI / 180, g = [];
  const pos = (L, a) => [L.C[0] + L.rx * Math.cos(rad(a)), L.C[1] + L.ry * Math.sin(rad(a))];
  const size = t => [Math.max(...t.map(s => s.length)) * 14 + 22, t.length * 18 + 14];
  const ext = (L, t, a) => { const [w, h] = size(t), tx = -L.rx * Math.sin(rad(a)), ty = L.ry * Math.cos(rad(a)), sp = Math.hypot(tx, ty); return (Math.abs(tx / sp) * w / 2 + Math.abs(ty / sp) * h / 2 + 8) / sp * 180 / Math.PI; };
  const mk = narrow ? "f3an" : "f3aw";
  g.push(`<defs><marker id="${mk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs>`);
  function loop(L, nodes, angs, cls, cw, name) {
    g.push(`<text class="ln ${cls}" x="${L.C[0]}" y="${L.C[1] + 5}" text-anchor="middle">${name}</text>`);
    for (let i = 0; i < nodes.length; i++) {
      const j = (i + 1) % nodes.length, A0 = angs[i], A1 = j ? angs[j] : angs[0] + (cw ? 360 : -360);
      const s = A0 + (cw ? 1 : -1) * ext(L, nodes[i], A0), e = A1 - (cw ? 1 : -1) * ext(L, nodes[j], A1);
      const [x0, y0] = pos(L, s), [x1, y1] = pos(L, e);
      g.push(`<path class="arc ${cls}" d="M${f1(x0)} ${f1(y0)}A${L.rx} ${L.ry} 0 0 ${cw ? 1 : 0} ${f1(x1)} ${f1(y1)}" marker-end="url(#${mk})"/>`);
    }
    nodes.forEach((t, i) => {
      if (i === 0) return;                                   // 「被迫卖出」最后单独画
      const [x, y] = pos(L, angs[i]), [w, h] = size(t);
      g.push(`<g class="nd ${cls}"><rect x="${f1(x - w / 2)}" y="${f1(y - h / 2)}" width="${w}" height="${h}" rx="10"/>${t.map((s, k) => `<text x="${f1(x)}" y="${f1(y - h / 2 + 7 + 18 * k + 14)}" text-anchor="middle">${s}</text>`).join("")}</g>`);
    });
  }
  loop(L1, LOSS, a1, "lo", true, "亏损螺旋");
  loop(L2, MARGIN, a2, "mg", false, "保证金螺旋");
  const [sx, sy] = pos(L1, a1[0]), [w, h] = size(["被迫卖出"]);
  g.push(`<g class="nd sh"><rect x="${f1(sx - w / 2 - 4)}" y="${f1(sy - h / 2 - 2)}" width="${w + 8}" height="${h + 4}" rx="12"/><text x="${f1(sx)}" y="${f1(sy + 6)}" text-anchor="middle">被迫卖出</text></g>`);
  return `<svg class="${narrow ? "f3n" : "f3w"}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join("")}</svg>`;
}
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">两个螺旋怎样咬在一起</span><span class="kind model">机制示意</span></figcaption>
  <p class="pf-desc">两个圈在「被迫卖出」处相接，合起来就是流动性螺旋。点按钮，单独看一个圈</p>
  <div class="ctl"><span class="seg" role="group" aria-label="单独看一个圈" id="fig3-seg"><button type="button" data-h="lo" aria-pressed="false">亏损螺旋</button><button type="button" data-h="mg" aria-pressed="false">保证金螺旋</button></span></div>
  <div class="pf-stage f3" id="fig3-st">
    ${loops(false)}
    ${loops(true)}
  </div>
  <details class="tbl"><summary>文字版：两个圈的环节</summary><div class="tblw"><table class="bs"><thead><tr><th>圈</th><th>环节（最后一环回到第一环）</th></tr></thead><tbody>
    <tr><td>亏损螺旋</td><td>价格下跌 → 持仓亏损、本钱减少 → 被迫卖出 → 价格再跌</td></tr>
    <tr><td>保证金螺旋</td><td>价格剧烈波动、难成交 → 保证金要求提高 → 能撑住的持仓变小 → 被迫卖出 → 价格更不稳</td></tr>
  </tbody></table></div></details>
  <p class="pf-note">依据布伦纳迈尔与佩德森的模型机制自行绘制，不是原文的图。模型结论在一定条件下成立</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S08-04 课文 v1 候选.md'),
  n: 4,
  q: '杠杆怎样把价格下跌变成被迫卖出？',
  goal: '能手算一个保证金追缴的例子，并说明多个投资者同时被迫卖出时如何形成螺旋',
  desc: 'MarketPilot S08-04：借钱买股票的账户，价格一碰到追缴线，就变成一张卖单。手算一次保证金追缴，再看一批账户的卖单怎样把下一批推过线、维持要求提高怎样点火，以及亏损螺旋、保证金螺旋和甩卖。',
  scripts: ['data.js'],
  hero: hero(),
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创示意，没有使用任何真实的价格或账户数据。北岭电池是虚构的公司，账户、价格与规则都是本课的教学假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="background:var(--ink)"></span>墨黑：欠款、强制卖出<br><span class="sw" style="background:var(--card);border:1.5px solid var(--ink)"></span>白底：权益<br><span class="sw" style="background:repeating-linear-gradient(45deg,var(--vio) 0 2px,transparent 2px 5px)"></span>紫色斜纹：缺口、外部卖单<br><span class="sw" style="border-top:2px dashed var(--vio);border-radius:0;height:0"></span>紫色虚线：维持要求、追缴线<br><span class="sw" style="background:var(--lime)"></span>荧光：当前这一步</div>
      <div><b>史实与模型</b>北岭电池、四批融资账户和「每 1,000 股 $0.10」的价格冲击都是本课的假设，图 1、图 2 是教学模型，不代表任何真实账户或价格。25% 取自美国金融业监管局规定的最低维持保证金。图 3 依据布伦纳迈尔与佩德森的模型机制自行绘制。2015 年中国股市的研究结果只在正文转述，不画图</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
