// S09-05 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S09-05/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、图 1 的初始状态与表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S09-05', 'data.js'), 'utf8'), box);
const D = box.window.S0905Data, yi = D.yi;

/* ---------- 开场：形式 D，原创教学图。同一份 100 美元的债券，作抵押能借到多少 ---------- */
function hero() {
  const rows = D.HERO.map((r, i) => {
    const lend = 100 - r.hc;
    const val = r.hc === 0 ? '100 美元' : lend < 50 ? '不到一半' : `约 ${Math.round(lend)} 美元`;
    const gone = r.hc === 0 ? '' : '−' + (lend < 50 ? r.hc : Math.round(r.hc));
    return `        <li class="h95-r">
          <p class="h95-w"><b>${r.when}</b>${r.what}</p>
          <div class="h95-t"><span class="h95-l" style="width:${lend}%"><b>${val}</b></span>${gone ? `<span class="h95-g" style="width:${r.hc}%"><i>${gone}</i></span>` : ''}</div>
        </li>`;
  }).join('\n');
  return `    <figure class="h95 card" aria-labelledby="h95-cap">
      <p class="h95-k" id="h95-cap">市值 100 美元的债券，拿去作抵押借一夜的钱，平均能借到多少</p>
      <ol class="h95-rows">
${rows}
      </ol>
      <p class="h95-sum">门前没有一位储户排队，借到的钱却少了</p>
      <p class="h95-src">平均值，来自研究者从交易商那里收集的借款条件</p>
    </figure>`;
}

/* ---------- 图 1：折扣率实验台（两根条与读数由 data.js 算出，lesson.js 在点按钮时重画） ---------- */
const B = D.ALL[D.key(D.BASE.h, D.BASE.d)];
const seg = (o, lab, opts) => `<div class="f1-o"><span class="f1-ol" id="f1-${o}">${lab}</span><span class="seg" role="group" aria-labelledby="f1-${o}" data-o="${o}">${opts.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === D.BASE[o]}">${v ? v + '%' : '0'}</button>`).join('')}</span></div>`;
const tblRows = [`<tr><td class="n">5%</td><td>任意</td><td class="n">0</td><td class="n">1,000</td><td class="n">950</td><td class="n">50</td></tr>`]
  .concat(D.HS.filter(h => h !== D.H0).map(h => D.DS.map(d => {
    const r = D.ALL[D.key(h, d)];
    return `<tr><td class="n">${h}%</td><td class="n">${d ? d + '%' : '0'}</td><td class="n">${yi(r.S)}</td><td class="n">${yi(r.A2)}</td><td class="n">${yi(r.repo)}</td><td class="n">${yi(r.E2)}</td></tr>`;
  }).join('\n    '))).join('\n    ');
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">折扣率实验台</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选一个新的折扣率和卖出时的折价。虚线框是原来的 1,000 亿证券和 950 亿回购借款</p>
  <div class="ctl f1-ctl">
    ${seg('h', '出借方要求的折扣率', D.HS)}
    ${seg('d', '被迫卖出时的折价', D.DS)}
  </div>
  <div class="pf-stage f1" id="fig1-st">
    ${D.bars(B, false)}
    ${D.bars(B, true)}
  </div>
  <dl class="outs f1-outs" aria-live="polite">
    <div><dt>最后持有的证券</dt><dd id="f1-a">${yi(B.A2)} 亿</dd></div>
    <div><dt>回购借款还剩</dt><dd id="f1-b">${yi(B.repo)} 亿</dd></div>
    <div><dt>卖出的证券</dt><dd id="f1-s">${yi(B.S)} 亿</dd></div>
    <div><dt>自有资本还剩</dt><dd id="f1-e">${yi(B.E2)} 亿</dd></div>
  </dl>
  <p class="verdict" id="f1-say">${D.say(B)}</p>
  <details class="tbl"><summary>表格：全部组合</summary><div class="tblw"><table class="bs"><thead><tr><th>折扣率</th><th>卖出折价</th><th>卖出</th><th>持有</th><th>回购借款</th><th>资本</th></tr></thead><tbody>
    ${tblRows}
  </tbody></table><p class="pf-note">单位亿美元，保留一位小数</p></div></details>
  <p class="pf-note">这是一家假设的交易商；真实的交易商还可以用别的资产作抵押、找别的出借方或向官方机构借款，模型里都没有。卖出的损失由资本承担，没卖的证券按原市值计</p>
</figure>`;

/* ---------- 图 2：短期资金从哪里来，流到哪里去（关系示意，点按一条通道看说明） ---------- */
const NODES = {
  inv: ['个人、企业', '与机构投资者'], sla: ['证券出借机构'], mmf: ['货币市场基金'], deal: ['交易商'], hf: ['对冲基金等'],
  spv: ['票据载体', '持有证券化资产'], dep: ['储户'], bank: ['银行']
};
const CH = [
  { id: 'mmf', pill: '基金份额', say: '投资者把现金交给货币市场基金，按每份 1 美元随时赎回，没有存款保险' },
  { id: 'tri', pill: '三方回购', say: '货币市场基金和证券出借机构把现金借给交易商，清算银行在中间保管抵押品、核对折扣率' },
  { id: 'abcp', pill: '资产支持商业票据', say: '货币市场基金买票据载体发行的商业票据。期限多为几天到一个月，到期发新还旧' },
  { id: 'bil', pill: '双边回购', say: '交易商之间、交易商对对冲基金的回购，双方直接成交。戈顿和梅特里克的折扣率数据来自这一段' },
  { id: 'dpst', pill: '存款', say: '传统通道：储户随时可取，额度之内有存款保险' },
  { id: 'lsp', pill: '流动性支持承诺', say: '票据发不出去时，银行承诺提供资金。虚线是承诺，不是已经借出的钱' }
];
// 每条通道：经过的点（节点或通道标签的位置），最后一段带箭头
const LAY = {
  w: { W: 760, H: 440, nw: 150, nh: 50, ph: 26, fs: 14,
    n: { inv: [80, 150], sla: [335, 42], mmf: [335, 150], deal: [670, 90], hf: [670, 200], spv: [670, 290], dep: [80, 405], bank: [505, 405] },
    p: { mmf: [207, 150], tri: [505, 90], abcp: [505, 290], bil: [670, 145], dpst: [290, 405], lsp: [588, 348] },
    r: { mmf: [['inv', 'mmf']], tri: [['mmf', 'tri'], ['sla', 'tri'], ['tri', 'deal']], abcp: [['mmf', 'abcp'], ['abcp', 'spv']], bil: [['deal', 'bil'], ['bil', 'hf']], dpst: [['dep', 'bank']], lsp: [['bank', 'lsp'], ['lsp', 'spv']] } },
  n: { W: 340, H: 565, nw: 140, nh: 46, ph: 24, fs: 13,
    n: { inv: [80, 34], sla: [252, 34], mmf: [80, 140], deal: [252, 230], hf: [252, 340], spv: [80, 340], dep: [252, 535], bank: [252, 440] },
    p: { mmf: [80, 87], tri: [252, 140], abcp: [80, 240], bil: [252, 285], dpst: [252, 488], lsp: [130, 395] },
    r: { mmf: [['inv', 'mmf']], tri: [['mmf', 'tri'], ['sla', 'tri'], ['tri', 'deal']], abcp: [['mmf', 'abcp'], ['abcp', 'spv']], bil: [['deal', 'bil'], ['bil', 'hf']], dpst: [['dep', 'bank']], lsp: [['bank', 'lsp'], ['lsp', 'spv']] } }
};
function flow(k) {
  const L = LAY[k], f = v => (Math.round(v * 10) / 10).toString(), g = [], mk = 'f2a' + k;
  const cjk = s => [...s].reduce((u, c) => u + (c.charCodeAt(0) < 128 ? L.fs * 0.6 : L.fs), 0);
  const pw = id => cjk(CH.find(c => c.id === id).pill) + 18;
  const box = id => NODES[id] ? { c: L.n[id], w: L.nw, h: L.nh } : { c: L.p[id], w: pw(id), h: L.ph };
  // 从 a 的中心向 b 的中心，截到两个矩形的边上
  const clip = (b, dx, dy) => { const tx = dx ? (b.w / 2 + 4) / Math.abs(dx) : Infinity, ty = dy ? (b.h / 2 + 4) / Math.abs(dy) : Infinity; return Math.min(tx, ty); };
  g.push(`<defs><marker id="${mk}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="ah"/></marker></defs>`);
  CH.forEach((ch, n) => {
    const segs = L.r[ch.id], out = [];
    segs.forEach(([a, b]) => {
      const A = box(a), Bx = box(b), dx = Bx.c[0] - A.c[0], dy = Bx.c[1] - A.c[1];
      const s = clip(A, dx, dy), e = clip(Bx, dx, dy);
      const end = NODES[b] ? ` marker-end="url(#${mk})"` : '';
      out.push(`<line class="ln${ch.id === 'lsp' ? ' dash' : ''}" x1="${f(A.c[0] + dx * s)}" y1="${f(A.c[1] + dy * s)}" x2="${f(Bx.c[0] - dx * e)}" y2="${f(Bx.c[1] - dy * e)}"${end}/>`);
    });
    const [px, py] = L.p[ch.id], w = pw(ch.id);
    out.push(`<rect class="pl" x="${f(px - w / 2)}" y="${f(py - L.ph / 2)}" width="${f(w)}" height="${L.ph}" rx="${L.ph / 2}"/><text class="pt" x="${px}" y="${f(py + L.fs * 0.36)}" text-anchor="middle">${ch.pill}</text>`);
    out.push(`<circle class="nb" cx="${f(px - w / 2 - 1)}" cy="${f(py - L.ph / 2 - 1)}" r="9"/><text class="nt" x="${f(px - w / 2 - 1)}" y="${f(py - L.ph / 2 + 3)}" text-anchor="middle">${n + 1}</text>`);
    g.push(`<g class="ch" data-c="${ch.id}">${out.join('')}</g>`);
  });
  Object.keys(NODES).forEach(id => {
    const [x, y] = L.n[id], t = NODES[id], lh = L.fs + 4;
    g.push(`<g class="nd${id === 'dep' || id === 'bank' ? ' old' : ''}"><rect x="${f(x - L.nw / 2)}" y="${f(y - L.nh / 2)}" width="${L.nw}" height="${L.nh}" rx="8"/>${t.map((s, i) => `<text class="${i ? 'sm' : ''}" x="${x}" y="${f(y - (t.length - 1) * lh / 2 + i * lh + L.fs * 0.36)}" text-anchor="middle">${s}</text>`).join('')}</g>`);
  });
  return `<svg class="${k === 'n' ? 'f2n' : 'f2w'}" viewBox="0 0 ${L.W} ${L.H}" aria-hidden="true">${g.join('')}</svg>`;
}
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">短期资金从哪里来，流到哪里去</span><span class="kind model">关系示意</span></figcaption>
  <p class="pf-desc">箭头是现金借出的方向。点按一条通道，或点下面的说明</p>
  <div class="pf-stage f2" id="fig2-st">
    ${flow('w')}
    ${flow('n')}
  </div>
  <ol class="f2-list" id="fig2-list">
    ${CH.map((c, i) => `<li data-c="${c.id}"><button type="button" aria-pressed="false"><b>${i + 1}</b><span><strong>${c.pill}</strong>${c.say}</span></button></li>`).join('\n    ')}
  </ol>
  <p class="pf-note">依据克里希纳穆尔蒂等人论文中的资金流向示意与科维茨等人对银行流动性支持的描述自行重绘，只画关系，不画金额</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S09-05 课文 v1 候选.md'),
  n: 5,
  q: '传统的存款挤兑与依赖回购、货币基金和批发融资的机构所遭遇的融资挤兑有何异同？',
  goal: '能解释回购是以证券作抵押的短期融资，说明折扣率上升和拒绝续借如何形成融资挤兑，并指出 2008 年传统存款挤兑同样发生过',
  desc: 'MarketPilot S09-05：2007 到 2008 年，借短钱给金融机构的人不再续借，或者提高折扣率。手算一家交易商的回购账，再看资产支持商业票据、货币市场基金跌破一美元，以及同一年的两次储户挤兑，和「回购挤兑」是否主因的争论。',
  scripts: ['data.js'],
  hero: hero(),
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创示意。开场的三个数是戈顿与梅特里克从交易商收集的隔夜回购平均折扣率换算的（2007 年上半年与 2008 年全年各一个数，不是价格或指数的走势）；图 1 的交易商与图 2 的通道都是教学示意，没有使用任何真实的金额序列。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>墨黑：回购借款、借到的钱<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：资本、借不到的部分<br><span class="sw" style="border-top:8px solid var(--ink3)"></span>灰色斜纹：卖掉的证券<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线框：原来的规模<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：点中的通道</div>
      <div><b>史实与模型</b>开场的三个数是研究者从交易商收集的平均值。图 1 的交易商、5% 的初始折扣率和卖出折价都是假设，模型只算一个早上的续借，不模拟留下的证券跌价。图 2 只画谁把短期现金借给谁，不代表各条通道的规模</div>`,
  figs: { 1: fig1, 2: fig2 }
};
