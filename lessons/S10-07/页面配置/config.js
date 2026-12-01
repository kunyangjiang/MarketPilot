// S10-07 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S10-07/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 1 的初始画面和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S10-07', 'data.js'), 'utf8'), box);
const D = box.window.S1007Data, A = D.A, n1 = D.n1, n2 = D.n2;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const stepParts = '<div class="pf-now" aria-live="polite"></div>\n  ' + ctrl + '\n  <ol class="pf-steps"></ol>';
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;
const seg = (k, lab, items, v0) => `<span class="sg"><span class="sgl" id="${k}-l">${lab}</span><span class="seg" role="radiogroup" aria-labelledby="${k}-l">${items.map(([v, t]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === v0}" tabindex="${v === v0 ? 0 : -1}">${t}</button>`).join('')}</span></span>`;

/* ---------- 开场：形式 C，联储 2007 年 12 月 12 日的新闻稿（原文节选，重新排版） ---------- */
const PR = 'https://www.federalreserve.gov/newsevents/pressreleases/monetary20071212a.htm';
const hero = `    <figure class="pr" aria-labelledby="pr-cap">
      <div class="pr-doc" lang="en">
        <p class="pr-org">Board of Governors of the Federal Reserve System</p>
        <p class="pr-meta"><span>Press Release</span><span>December 12, 2007</span></p>
        <p class="pr-h">Federal Reserve and other central banks announce measures designed to address elevated pressures in short-term funding markets</p>
        <p class="pr-p">… The Federal Open Market Committee has authorized temporary reciprocal currency arrangements (<mark>swap lines</mark>) with the European Central Bank (ECB) and the Swiss National Bank (SNB). These arrangements will provide dollars in amounts of up to <mark>$20 billion</mark> and <mark>$4 billion</mark> to the ECB and the SNB, respectively, for use in their jurisdictions. …</p>
      </div>
      <div class="pr-side">
        <p class="pr-k">第一批美元互换线<small>联储把美元交给两家外国央行，由它们在本地借出去</small></p>
        <dl class="pr-n">
          <div><dt>欧洲央行</dt><dd>200 亿<span>美元，最多</span></dd></div>
          <div><dt>瑞士国家银行</dt><dd>40 亿<span>美元，最多</span></dd></div>
        </dl>
        <p class="pr-t">到 2008 年底，用到的互换近 6,000 亿美元</p>
        <figcaption id="pr-cap"><a href="${PR}">联储新闻稿，2007 年 12 月 12 日 · 原文节选，重新排版</a></figcaption>
      </div>
    </figure>`;

/* ---------- 图 1：利差交易的一本账（交互） ---------- */
const s0 = D.svg1(D.S_DEF, D.K_DEF, false), s1 = D.svg1(D.S_DEF, D.K_DEF, true);
const pc = v => n1(v * 100) + '%';
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">利差交易的一本账</span><span class="kind model">假设</span></figcaption>
  <p class="pf-desc">数字为本课假设，不是任何真实基金或汇率。借 15 亿日元换成约 ${n1(A.B / 1e4)} 万美元；选第二天的汇率和基金自己出的本钱，看这一跳亏掉多少</p>
  <div class="ctl f1-ctl">
    ${seg('fig1-s', '第二天的汇率（1 美元换多少日元）', D.RATES.map(S => [String(S), String(S)]), String(D.S_DEF))}
    ${seg('fig1-k', '基金自己出的本钱', D.KS.map(K => [String(K), K + ' 万美元']), String(D.K_DEF))}
  </div>
  <div class="pf-stage f1">
    <svg class="f1w" id="fig1-w" viewBox="${s0.vb}" aria-hidden="true">${s0.inner}</svg>
    <svg class="f1n" id="fig1-n" viewBox="${s1.vb}" aria-hidden="true">${s1.inner}</svg>
    <ul class="f1-lg" aria-hidden="true"><li><i class="st"></i>台阶：每月约 ${n1(A.monthly / 1e4)} 万美元的利差</li><li><i class="lf"></i>竖条：第二天这一跳的账面亏损</li><li><i class="cp"></i>虚线：基金自己出的本钱</li></ul>
  </div>
  <dl class="outs f1-outs" aria-live="polite">
    <div><dt>账面亏损</dt><dd id="fig1-l">—</dd></div>
    <div><dt>占本钱</dt><dd id="fig1-p">—</dd></div>
    <div><dt>相当于几个月的利差</dt><dd id="fig1-m">—</dd></div>
    <div><dt>本钱够不够</dt><dd id="fig1-o">—</dd></div>
  </dl>
  <p class="verdict" id="fig1-say"></p>
  ${tbl('表格：七种汇率（单位：万美元）', `<table class="bs"><thead><tr><th>第二天的汇率</th><th>账面亏损</th><th>占 100 万本钱</th><th>占 200 万本钱</th><th>相当于几个月的利差</th></tr></thead><tbody>
    ${D.rows.map(r => `<tr><td class="n">${r.S}</td><td class="n">${n2(r.a.loss)}</td><td class="n">${pc(r.a.share)}${r.a.short ? '（本钱不够）' : ''}</td><td class="n">${pc(r.b.share)}${r.b.short ? '（本钱不够）' : ''}</td><td class="n">${n1(r.a.months)}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">手里的美元约 ${n2(A.B / 1e4)} 万；欠的 15 亿日元按第二天的汇率折算，差额就是账面亏损，不计这一天的利息。每月利差 = 汇率不变时一年的 ${n2(A.carry / 1e4)} 万 ÷ 12，简化为均匀累积。本钱是现金，不计利息；100 万本钱在约 ${n2(D.wipe(100))} 亏光，200 万在约 ${n2(D.wipe(200))}</p>
</figure>`;

/* ---------- 图 2：一条美元互换线怎样走（分步） ---------- */
// 三个方框：联储、外国央行、辖区内的银行。每支箭头 {s 步, a→b, 车道, 文字}；宽版横排，窄版竖排
const NODES = [['fed', '联储'], ['cb', '外国央行'], ['bk', '辖区内的一家银行']];
const ARROWS = [
  { s: 1, a: 'cb', b: 'fed', lane: 0, t: '① 本币' },
  { s: 1, a: 'fed', b: 'cb', lane: 1, t: '① 美元' },
  { s: 4, a: 'cb', b: 'fed', lane: 2, t: '④ 美元' },
  { s: 4, a: 'cb', b: 'fed', lane: 3, t: '④ 利息', dash: 1 },
  { s: 4, a: 'fed', b: 'cb', lane: 4, t: '④ 本币' },
  { s: 2, a: 'cb', b: 'bk', lane: 0, t: '② 美元' },
  { s: 2, a: 'bk', b: 'cb', lane: 1, t: '② 抵押品', dash: 1 },
  { s: 3, a: 'bk', b: 'cb', lane: 2, t: '③ 美元' }
];
const NOTES = [
  { s: 1, gap: 0, row: 0, t: '① 按当时的市场汇率' },
  { s: 4, gap: 0, row: 1, t: '④ 按第 1 步的同一汇率' },
  { s: 2, gap: 1, row: 0, t: '② 外国央行承担信用风险' },
  { s: 2, gap: 1, row: 1, t: '联储不是这笔贷款的一方' }
];
function swapSvg(narrow) {
  const g = [], mk = narrow ? 'f2an' : 'f2aw', r = v => Math.round(v * 10) / 10;
  g.push(`<defs><marker id="${mk}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M0,0L10,5L0,10z" class="ah"/></marker></defs>`);
  let L, box, arrow, note;
  if (!narrow) {
    // 宽：三个方框横排；箭头在方框之间横走
    L = { W: 760, H: 248, bw: 150, top: 18, bh: 164, xs: [0, 305, 610], lane0: 44, lane: 28, fs: 14 };
    const cx = k => L.xs[NODES.findIndex(n => n[0] === k)];
    box = (k, t, i) => `<g class="bx bx-${k}"><rect x="${L.xs[i] + 1}" y="${L.top}" width="${L.bw - 2}" height="${L.bh}" rx="14"/>${(t.length > 5 ? ['辖区内的', '一家银行'] : [t]).map((s, j, a) => `<text x="${L.xs[i] + L.bw / 2}" y="${r(L.top + L.bh / 2 + 6 + (j - (a.length - 1) / 2) * 22)}" text-anchor="middle">${s}</text>`).join('')}</g>`;
    arrow = A => {
      const ax = cx(A.a), bx = cx(A.b), l2r = ax < bx, x1 = l2r ? ax + L.bw : ax, x2 = l2r ? bx : bx + L.bw, y = L.top + L.lane0 + A.lane * L.lane;
      const xa = x1 + (l2r ? 6 : -6), xb = x2 + (l2r ? -6 : 6);
      return `<g class="aw${A.dash ? ' ds' : ''}" data-s="${A.s}"><line x1="${xa}" y1="${y}" x2="${xb}" y2="${y}" marker-end="url(#${mk})"/><text x="${r((xa + xb) / 2)}" y="${y - 6}" text-anchor="middle">${A.t}</text></g>`;
    };
    note = N => { const x0 = L.xs[N.gap] + L.bw, x1 = L.xs[N.gap + 1]; return `<text class="nt" data-s="${N.s}" x="${r((x0 + x1) / 2)}" y="${L.top + L.bh + 26 + N.row * 22}" text-anchor="middle">${N.t}</text>`; };
  } else {
    // 窄：三个方框竖排；箭头在方框之间竖走，文字写在箭头右边
    L = { W: 340, H: 560, bx: 14, bw: 312, bh: 48, ys: [8, 262, 504], lx0: 36, lane: 62, fs: 13 };
    const cy = k => L.ys[NODES.findIndex(n => n[0] === k)];
    box = (k, t, i) => `<g class="bx bx-${k}"><rect x="${L.bx}" y="${L.ys[i]}" width="${L.bw}" height="${L.bh}" rx="12"/><text x="${L.W / 2}" y="${L.ys[i] + L.bh / 2 + 6}" text-anchor="middle">${t}</text></g>`;
    arrow = A => {
      const ay = cy(A.a), by = cy(A.b), down = ay < by, y1 = (down ? ay + L.bh : ay) + (down ? 6 : -6), y2 = (down ? by : by + L.bh) + (down ? -6 : 6);
      const gapH = Math.abs(y2 - y1), yB = down ? y1 : y2, yE = yB + gapH - 50;
      const ya = down ? yB : yE, yb = down ? yE : yB, x = L.lx0 + A.lane * L.lane;
      return `<g class="aw${A.dash ? ' ds' : ''}" data-s="${A.s}"><line x1="${x}" y1="${ya}" x2="${x}" y2="${yb}" marker-end="url(#${mk})"/><text x="${x + 7}" y="${r((yB + yE) / 2 + 5)}">${A.t.replace(' ', '')}</text></g>`;
    };
    note = N => `<text class="nt" data-s="${N.s}" x="${L.W / 2}" y="${L.ys[N.gap + 1] - 40 + N.row * 20}" text-anchor="middle">${N.t}</text>`;
  }
  NODES.forEach((n, i) => g.push(box(n[0], n[1], i)));
  ARROWS.forEach(a => g.push(arrow(a)));
  NOTES.forEach(n => g.push(note(n)));
  const H = narrow ? L.ys[2] + L.bh + 8 : L.H;
  return `<svg class="${narrow ? 'f2n' : 'f2w'}" viewBox="0 0 ${L.W} ${H}" role="img" aria-label="联储、外国央行、辖区内的一家银行之间的美元互换：外国央行用本币换入美元，借给本地银行，银行到期还款，外国央行按同一汇率换回并付利息">${g.join('')}</svg>`;
}
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一条美元互换线怎样走</span><span class="kind">机制示意</span></figcaption>
  <p class="pf-desc">机制据联储对央行流动性互换的官方说明，图中不放金额</p>
  <div class="pf-stage f2">
    ${swapSvg(false)}
    ${swapSvg(true)}
    <div class="f2-sum" data-s="5">
      <p><b>汇率风险</b>没有，换回用的是同一个汇率</p>
      <p><b>借款银行的信用风险</b>外国央行承担</p>
    </div>
  </div>
  ${stepParts}
  ${tbl('表格：四步', `<table class="bs"><thead><tr><th>步</th><th>谁给谁</th><th>给什么</th><th>风险由谁担</th></tr></thead><tbody>
    <tr><td class="n">1</td><td>外国央行 ⇄ 联储</td><td>外国央行交出本币，换入美元，按当时的市场汇率</td><td>约定按同一汇率换回，联储没有汇率风险</td></tr>
    <tr><td class="n">2</td><td>外国央行 → 辖区内的银行</td><td>美元贷款；银行交抵押品</td><td>信用风险由外国央行承担，联储不是这笔贷款的一方</td></tr>
    <tr><td class="n">3</td><td>辖区内的银行 → 外国央行</td><td>到期还美元</td><td>银行还不上，损失落在外国央行</td></tr>
    <tr><td class="n">4</td><td>外国央行 ⇄ 联储</td><td>外国央行交回美元并付利息，取回本币，按第 1 步的同一汇率</td><td>利息按市场定；汇率早已锁定</td></tr>
  </tbody></table>`)}
  <p class="pf-note">联储面对的只有外国央行；借给本地银行的那一段，抵押品好不好由外国央行来看</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S10-07 课文 v1 候选.md'),
  n: 7,
  q: '美元融资和跨境资本流动怎样传递货币政策？',
  goal: '能说明利差交易的收益与风险，并解释美元在全球融资中的角色',
  desc: 'MarketPilot S10-07：2024 年 8 月 5 日东京股市的单日暴跌，利差交易的盈亏平衡点为什么就是平价远期，收益走楼梯、亏损坐电梯，藏在外汇掉期里的美元债务，美元强弱怎样改变全球信贷，全球金融周期的两派证据，以及联储的央行货币互换怎样充当美元的最后贷款人。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场：美国联邦储备委员会（Board of Governors of the Federal Reserve System）新闻稿，2007 年 12 月 12 日，原文节选，按原文重新排版，没有改动文字 · <a href="${PR}">federalreserve.gov</a>。课内两张图为原创示意；图 1 的基金、本钱和汇率跳动都是本课的假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：台阶、美元与本币的流向<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：一天的亏损、信用风险<br><span class="sw" style="border-top:3px dashed var(--ink)"></span>虚线：本钱、抵押品、利息<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>开场是联储 2007 年 12 月 12 日新闻稿的原文节选。图 1 的基金、${n1(A.B / 1e4)} 万美元、利率和汇率跳动都是本课的假设，不是任何真实基金或汇率。图 2 是按联储官方说明画的机制示意，不对应某一笔真实的互换</div>`,
  figs: { 1: fig1, 2: fig2 }
};
