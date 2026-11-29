// S04-04 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S04-04/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 1、图 3 和各表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S04-04', 'data.js'), 'utf8'), box);
const { W, DA, usd, sgn, wn } = box.window.S0404Data;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 图 1：三张表（静态）。三处衔接用编号与线型标出，信息全部写在文字里 ---------- */
const lk = n => `<span class="lk lk${n}" aria-hidden="true">${'①②③'[n - 1]}</span>`;
const row = (t, v, o = {}) => `<tr${o.cls ? ` class="${o.cls}"` : ''}><th scope="row">${t}${o.sub ? `<small>${o.sub}</small>` : ''}${o.to ? `<small class="to">${o.to}</small>` : ''}</th><td class="n">${v}${o.lk ? lk(o.lk) : ''}</td></tr>`;
function fig1() {
  const is = [
    row('营业收入', usd(W.SALES)),
    row('减：销售成本', '−' + usd(W.COGS)),
    row('减：房租、工资等', '−' + usd(W.OPEX)),
    row('减：折旧', '−' + usd(W.DEP), { lk: 3, to: '→ 资产负债表：送货车净值' }),
    row('净利润', usd(W.NI), { cls: 'tot', lk: 2, to: '→ 资产负债表：股东权益' })
  ].join('');
  const cf = [
    row('年初现金', '$0'),
    row('经营活动', usd(W.ocf(W.AR, W.INV)), { sub: `收到 ${usd(W.COLLECT)}，进货付出 ${usd(W.PURCH)}，费用付出 ${usd(W.OPEX)}` }),
    row('投资活动', '−' + usd(W.VAN), { sub: '买送货车' }),
    row('融资活动', '+' + usd(W.OWNER), { sub: '老板投入' }),
    row('年末现金', usd(W.CASH), { cls: 'tot', lk: 1, to: '→ 资产负债表：现金' })
  ].join('');
  const bsL = [
    row('现金', usd(W.CASH), { lk: 1 }),
    row('应收账款', usd(W.AR)),
    row('存货', usd(W.INV)),
    row('送货车净值', usd(W.VAN_NET), { lk: 3, sub: `${usd(W.VAN)} − ${usd(W.DEP)}` }),
    row('资产合计', usd(W.ASSETS), { cls: 'tot' })
  ].join('');
  const bsR = [
    row('负债', '$0'),
    row('股东权益', usd(W.EQUITY), { lk: 2, sub: `老板投入 ${usd(W.OWNER)} + 本年利润 ${usd(W.NI)}` }),
    row('合计', usd(W.EQUITY), { cls: 'tot' })
  ].join('');
  const col = (cls, h, q, body) => `<section class="f1c ${cls}"><h3 class="f1h">${h}<small>${q}</small></h3><table class="f1t"><tbody>${body}</tbody></table></section>`;
  return `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">小批发商第一年的三张表</span><span class="kind model">假设的例子</span></figcaption>
  <p class="pf-desc">三张表各答一个问题；编号相同的数字是同一笔账</p>
  <div class="pf-stage f1">
    ${col('is', '利润表', '这一年赚了多少', is)}
    ${col('cf', '现金流量表', '这一年现金从哪来、到哪去', cf)}
    <section class="f1c bs"><h3 class="f1h">资产负债表<small>年底那一天：有什么、欠什么</small></h3>
      <div class="f1bs"><table class="f1t"><caption>资产</caption><tbody>${bsL}</tbody></table><table class="f1t"><caption>负债和股东权益</caption><tbody>${bsR}</tbody></table></div>
    </section>
  </div>
  <ol class="f1-links">
    <li class="l1">${lk(1)}<span class="sw" aria-hidden="true"></span><span>期末现金 ${usd(W.CASH)}：现金流量表的最后一行，就是资产负债表上的现金</span></li>
    <li class="l2">${lk(2)}<span class="sw" aria-hidden="true"></span><span>本年利润 ${usd(W.NI)} 进入股东权益：${usd(W.OWNER)} + ${usd(W.NI)} = ${usd(W.EQUITY)}</span></li>
    <li class="l3">${lk(3)}<span class="sw" aria-hidden="true"></span><span>折旧 ${usd(W.DEP)} 让车的账面价值从 ${usd(W.VAN)} 降到 ${usd(W.VAN_NET)}</span></li>
  </ol>
  <p class="pf-note">假设的数字：不考虑税，这一年没有借钱，也没有欠任何人的钱</p>
</figure>`;
}

/* ---------- 图 2：分步阶梯图 + 两个滑块（图在 lesson.js 里按滑块重画） ---------- */
function fig2() {
  const s = [
    ['1', '净利润', usd(W.NI), usd(W.NI), '利润表算出来的'],
    ['2', '加回折旧', '+' + usd(W.DEP), usd(W.NI + W.DEP), '扣了，但没付现金'],
    ['3', '减去应收账款增加', '−' + usd(W.AR), usd(W.NI + W.DEP - W.AR), '记了收入，钱还在商店手里'],
    ['4', '减去存货增加', '−' + usd(W.INV), usd(W.ocf(W.AR, W.INV)), '付了现金，成本还没记；累计即经营现金流'],
    ['5', '资本开支、老板投入', `−${usd(W.VAN)}；+${usd(W.OWNER)}`, usd(W.CASH), '资本开支在投资活动，不在经营现金流里；累计即年末现金']
  ].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]}</td><td>${r[4]}</td></tr>`).join('');
  const c = [0, W.AR, 100000].map(ar => `<tr><td class="n">${usd(ar)}</td><td class="n">${usd(W.NI)}</td><td class="n">${usd(W.ocf(ar, W.INV))}</td><td class="n">${usd(W.cash(ar, W.INV))}</td></tr>`).join('');
  return `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">从净利润走到经营现金流</span><span class="kind model">假设的例子</span></figcaption>
  <p class="pf-desc">点「下一步」，从利润表的最后一行一项一项调回现金</p>
  <div class="pf-stage f2">
    <svg class="f2w" id="fig2-w" viewBox="0 0 640 372" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-n" viewBox="0 0 340 380" aria-hidden="true"></svg>
    <p class="wf-key" aria-hidden="true"><span class="k-tot"></span>合计<span class="k-up"></span>加<span class="k-dn"></span>减<span class="k-now"></span>这一步</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <div class="f2-sl" id="fig2-sl">
    <div class="ctl">
      <label class="rng" for="fig2-ar">年底没收回的货款 <span class="val" id="fig2-arv"></span><input type="range" id="fig2-ar" min="${W.AR_MIN}" max="${W.AR_MAX}" step="${W.STEP}" value="${W.AR}"></label>
      <label class="rng" for="fig2-inv">年底仓库里剩的货 <span class="val" id="fig2-invv"></span><input type="range" id="fig2-inv" min="${W.INV_MIN}" max="${W.INV_MAX}" step="${W.STEP}" value="${W.INV}"></label>
    </div>
    <dl class="outs">
      <div><dt>净利润</dt><dd id="fig2-ni"></dd></div>
      <div><dt>经营现金流</dt><dd id="fig2-ocf"></dd></div>
      <div><dt>年末现金</dt><dd id="fig2-cash"></dd></div>
    </dl>
    <p class="verdict" id="fig2-st" aria-live="polite"></p>
  </div>
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：每一步与三种收款情形</summary><div class="tblw">
    <table class="bs"><caption>从净利润到年末现金</caption><thead><tr><th>步</th><th>这一项</th><th>金额</th><th>累计</th><th>说明</th></tr></thead><tbody>${s}</tbody></table>
    <table class="bs"><caption>只改年底没收回的货款（仓库里剩 ${usd(W.INV)} 的货）</caption><thead><tr><th>没收回的货款</th><th>净利润</th><th>经营现金流</th><th>年末现金</th></tr></thead><tbody>${c}</tbody></table>
  </div></details>
  <p class="pf-note">进货 = 销售成本 ${usd(W.COGS)} + 年底存货；收入、销售成本、费用和折旧不随滑块变</p>
</figure>`;
}

/* ---------- 图 3：Delta Apparel 的阶梯图（静态，由七项归并数直接生成；宽屏竖柱、窄屏横条各一份） ---------- */
const LO = -5200, HI = 4600;
function steps3() {
  let c = 0;
  return DA.map(d => {
    if (d.total) { const r = { ...d, a: 0, b: d.v }; c = d.v; return r; }
    const r = { ...d, a: c, b: c + d.v }; c += d.v; return r;
  });
}
const lab2 = { ni: ['净利润'], da: ['折旧与', '摊销'], nc: ['其他非现金', '项目'], inv: ['存货'], ap: ['应付账款'], ar: ['应收账款'], wc: ['其他经营', '资产与负债'], ocf: ['经营', '现金流'] };
const vtxt = d => d.total ? wn(d.v) : (d.v < 0 ? '−' : '+') + Math.abs(d.v).toLocaleString('en-US');
const cls = d => d.total ? 'tot' : d.v < 0 ? 'dn' : 'up';
function fig3Wide() {
  const Wd = 640, H = 330, L = 14, R = 626, T = 24, B = 270;
  const y = v => T + (HI - v) / (HI - LO) * (B - T), cw = (R - L) / DA.length, bw = 48;
  const g = [`<line class="zero" x1="${L}" x2="${R}" y1="${y(0).toFixed(1)}" y2="${y(0).toFixed(1)}"/>`];
  const S = steps3();
  S.forEach((d, i) => {
    const x = L + i * cw + (cw - bw) / 2, top = y(Math.max(d.a, d.b)), bot = y(Math.min(d.a, d.b));
    g.push(`<rect class="bar ${cls(d)}${d.key ? ' key' : ''}" x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw}" height="${Math.max(1.5, bot - top).toFixed(1)}" rx="2"/>`);
    const up = d.total ? d.v >= 0 : d.v >= 0;
    g.push(`<text class="bv${d.key ? ' key' : ''}" x="${(x + bw / 2).toFixed(1)}" y="${(up ? top - 6 : bot + 15).toFixed(1)}" text-anchor="middle">${vtxt(d)}</text>`);
    if (i < S.length - 1) { const nx = L + (i + 1) * cw + (cw - bw) / 2; g.push(`<line class="cn" x1="${(x + bw).toFixed(1)}" x2="${nx.toFixed(1)}" y1="${y(d.b).toFixed(1)}" y2="${y(d.b).toFixed(1)}"/>`); }
    lab2[d.k].forEach((t, j) => g.push(`<text class="cat${d.key || d.total ? ' b' : ''}" x="${(x + bw / 2).toFixed(1)}" y="${B + 24 + j * 15}" text-anchor="middle">${t}</text>`));
  });
  g.push(`<text class="zl" x="${L}" y="${(y(0) - 5).toFixed(1)}">0</text>`);
  return `<svg class="f3w" viewBox="0 0 ${Wd} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}
function fig3Tall() {
  const Wd = 340, L = 8, R = 332, T = 18, rh = 44, H = T + rh * DA.length + 8;
  const x = v => L + (v - LO) / (HI - LO) * (R - L);
  const g = [`<line class="zero" x1="${x(0).toFixed(1)}" x2="${x(0).toFixed(1)}" y1="${T - 10}" y2="${H - 4}"/><text class="zl" x="${(x(0) + 4).toFixed(1)}" y="${T - 4}">0</text>`];
  steps3().forEach((d, i) => {
    const yy = T + i * rh, a = x(Math.min(d.a, d.b)), b = x(Math.max(d.a, d.b));
    g.push(`<text class="cat${d.key || d.total ? ' b' : ''}" x="${L}" y="${yy + 13}">${lab2[d.k].join('')}</text>`);
    g.push(`<text class="bv${d.key ? ' key' : ''}" x="${R}" y="${yy + 13}" text-anchor="end">${vtxt(d)}</text>`);
    g.push(`<rect class="bar ${cls(d)}${d.key ? ' key' : ''}" x="${a.toFixed(1)}" y="${yy + 20}" width="${Math.max(1.5, b - a).toFixed(1)}" height="16" rx="2"/>`);
  });
  return `<svg class="f3t" viewBox="0 0 ${Wd} ${H}" aria-hidden="true">${g.join('')}</svg>`;
}
function fig3() {
  const rows = DA.map(d => `<tr${d.total ? ' class="tot"' : ''}><td>${d.t}</td><td class="n">${vtxt(d)}</td></tr>`).join('');
  return `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">Delta Apparel 2022 财年：从净利润到经营现金流</span><span class="kind">真实数据 · 年报</span></figcaption>
  <p class="pf-desc">截至 2022 年 10 月 1 日的 52 周，单位：万美元</p>
  <div class="pf-stage f3">${fig3Wide()}${fig3Tall()}
    <p class="f3-cue"><b>存货 −8,864 万</b>年报的解释：经营现金流下降，主要因为原材料成本上涨和年底存货水平较高</p>
  </div>
  <p class="sr">净利润 1,974 万美元，加回折旧与摊销 1,503 万和其他非现金项目 565 万，存货占用 8,864 万，应付账款增加带来 3,044 万，应收账款 −144 万，其他 −90 万，经营现金流 −2,012 万。各项见下表</p>
  <details class="tbl"><summary>表格：七项与合计</summary><div class="tblw"><table class="bs"><thead><tr><th>项目</th><th>万美元</th></tr></thead><tbody>${rows}</tbody></table></div></details>
  <p class="pf-note">数据：Delta Apparel 向美国证券交易委员会提交的 2022 财年 10-K，合并现金流量表经营活动部分；「其他」两项是把若干小项合并后的结果，千美元换算为万美元后四舍五入</p>
</figure>`;
}

module.exports = {
  md: path.join(__dirname, '..', 'S04-04 课文 v1 候选.md'),
  n: 4,
  q: '利润、现金流和资产负债表分别回答什么问题？',
  goal: '能在一个简例中找出利润与现金流的差异，并说明每股收益从哪里来',
  desc: 'MarketPilot S04-04：利润表、资产负债表、现金流量表各答一个问题。权责发生制与收付实现制，应收账款、存货、折旧和资本开支怎样把利润和现金分开，每股收益怎样算，以及 Delta Apparel 赚钱却申请破产的那几年。',
  scripts: ['data.js'],
  hero: `    <figure class="dly" aria-labelledby="dly-t">
      <p class="dly-k" id="dly-t">Delta Apparel · 2022 财年年报</p>
      <p class="dly-q">「又一个出色的年度」</p>
      <dl class="dly-n">
        <div><dt>净利润</dt><dd>+1,974<small>万美元</small></dd></div>
        <div class="dn"><dt>经营现金流</dt><dd>−2,012<small>万美元</small></dd></div>
        <div><dt>年末现金<small>年初 938 万</small></dt><dd>30<small>万美元</small></dd></div>
      </dl>
      <p class="dly-end"><b>2024 年 6 月 30 日</b>申请破产保护</p>
      <figcaption class="dly-src">2022 年 11 月 21 日提交美国证券交易委员会的 10-K · 截至 2022 年 10 月 1 日的财年</figcaption>
    </figure>`,
  credits: `  <p class="credits"><b>数据</b> Delta Apparel, Inc. 向美国证券交易委员会提交的 2022 财年 10-K（2022 年 11 月 21 日）、2023 财年 10-K、2024 年 5 月 10-Q 与 2024 年的 8-K · 小批发商是假设的例子 · 开场与图均为原创排版</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>墨黑：合计（净利润、经营现金流、年末现金）<br><span class="sw" style="height:8px;border:1.5px solid var(--ink)"></span>白底：加上的项<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：减去的项、现金不够<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步</div>
      <div><b>史实与模型</b>小批发商是假设的例子，图 1、图 2 的数字都是为演示设的。开场和图 3 是 Delta Apparel 年报里的真实数字；「2022 年压进存货的现金让公司后来没有余地」是本课的解读</div>`,
  figs: { 1: fig1(), 2: fig2(), 3: fig3() }
};
