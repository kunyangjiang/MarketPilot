// S07-04 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S07-04/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场与各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S07-04', 'data.js'), 'utf8'), box);
const D = box.window.S0704Data, usd = D.usd, sh = D.sh;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 开场：形式 B，文字排版叙事 ---------- */
function hero() {
  const v = [D.P0, ...D.G1.map(r => r.close)], t = [D.P0, ...D.G2.map(r => r.close)];
  const path = (a, cls) => `<ol class="hdl-p ${cls}" aria-label="第 0 天到第 4 天的收盘价">${a.map((x, i) => `<li${i === a.length - 1 ? ' class="end"' : ''}><small>第 ${i} 天</small><b>${i === a.length - 1 ? '约 ' + usd(Math.round(x * 100) / 100) : usd(x)}</b></li>`).join('')}</ol>`;
  return `    <figure class="hdl" aria-labelledby="hdl-t">
      <div class="hdl-hd"><span id="hdl-t">同样的 $2，两种结局</span><span class="hdl-k">全部为假设</span></div>
      <p class="hdl-s">第 0 天，一笔 ${D.num(D.SHOCK)} 股的买单把北岭电池从 <b>$${D.START}</b> 推到 <b>${usd(D.P0)}</b>，公司没有任何新消息</p>
      <div class="hdl-r"><p class="hdl-w">对面是<b>价值型</b>：价格高于估值就卖</p>${path(v, 'back')}<p class="hdl-e">往 $50 走回去</p></div>
      <div class="hdl-r"><p class="hdl-w">对面是<b>趋势型</b>：涨了就买</p>${path(t, 'fwd')}<p class="hdl-e">往 $54 走过去</p></div>
      <p class="hdl-src">同一家公司，同一个做市商。不同的只有一样：站在这 $2 对面的是什么人</p>
    </figure>`;
}

/* ---------- 图 1、图 2：四格圆环 + 逐日表（同一个组件） ---------- */
function cycle(id, n, title, desc, modes) {
  const seg = modes.map((m, i) => `<button type="button" data-m="${m.key}" aria-pressed="${i === 0}">${m.lab}</button>`).join('');
  const runs = modes.map((m, i) => `<div class="cy-run${i ? ' idle' : ''}" data-m="${m.key}"><p class="cy-rh">${m.lab}</p><div class="pf-now" aria-live="polite"></div>${ctrl}<ol class="pf-steps"></ol></div>`).join('\n  ');
  const tbls = modes.map(m => `<table class="bs"><caption>${m.cap}</caption><thead><tr><th>天</th><th>${m.sigH}</th><th>${m.actH}</th><th>价格变动</th><th>收盘</th></tr></thead><tbody>${m.rows.map(r => `<tr><td class="n">${r.day}</td><td class="n">${usd(Math.abs(r.sig))}</td><td>${m.act(r)}</td><td class="n">${r.ch === 0 ? '0' : (r.ch > 0 ? '+' : '−') + usd(Math.abs(r.ch))}</td><td class="n">${usd(r.close)}</td></tr>`).join('')}</tbody></table>`).join('');
  return `<figure class="pf cyfig" id="${id}" aria-labelledby="${id}-t">
  <figcaption class="pf-hd"><span class="flab">图 ${n}</span><span id="${id}-t">${title}</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">${desc}</p>
  <div class="ctl"><span class="seg" role="group" aria-label="${n === 1 ? '价值型有没有上限' : '趋势型的规则'}">${seg}</span></div>
  <div class="pf-stage cy">
    <div class="cy-l">
      <ol class="cy-cells" aria-label="循环的四个环节">
        ${[1, 2, 3, 4].map(k => `<li data-c="${k}"><span class="cn">${k}</span><b class="ck"></b><span class="cv"></span></li>`).join('\n        ')}
      </ol>
      <p class="cy-g"><small>循环增益</small><b></b></p>
    </div>
    <div class="cy-r"><table class="bs cy-t"><thead><tr><th>天</th><th class="c-s"></th><th>买卖</th><th class="c-p">价格变动</th><th>收盘</th></tr></thead><tbody></tbody></table><p class="cy-sum" aria-live="polite"></p></div>
  </div>
  ${runs}
  <details class="tbl"><summary>表格：每天的买卖与收盘</summary><div class="tblw">${tbls}</div></details>
  <p class="pf-note">全部为假设：净买卖每 1,000 股挪动价格 $0.10，冲击 $${D.P0 - D.START}。圆环的四格对应本课说的四个环节</p>
</figure>`;
}
const act1 = r => r.did === 0 ? '卖出 0 股' : (r.capped ? `要卖 ${D.num(r.want)}，只卖 ${D.num(r.did)} 股` : `卖出 ${sh(r.did)}`);
const actT = r => r.did === 0 ? '买进 0 股' : (r.capped ? `要买 ${D.num(r.want)}，只买 ${D.num(r.did)} 股` : `买进 ${sh(r.did)}`);
const fig1 = cycle('fig1', 1, '负反馈循环：一天一天走回 $50', '价值型每高于估值 $1 卖 5,000 股。点「下一步」，一天一天往下走', [
  { key: 'free', lab: '没有上限', cap: '价值型，没有上限', sigH: '比估值高', actH: '卖出', rows: D.G1, act: act1 },
  { key: 'cap', lab: '他们最多只能卖 12,000 股', cap: '价值型，最多只能卖 12,000 股', sigH: '比估值高', actH: '卖出', rows: D.G1c, act: act1 }]);
const fig2 = cycle('fig2', 2, '正反馈循环：放大，还是失控', '趋势型每涨 $1 买进一些股票。点「下一步」，一天一天往下走', [
  { key: 'slow', lab: '增益 +0.5', cap: '趋势型，增益 +0.5（每涨 $1 买 5,000 股）', sigH: '前一天涨了', actH: '买进', rows: D.G2, act: actT },
  { key: 'fast', lab: '增益 +1.5（最多持有 90,000 股）', cap: '趋势型，增益 +1.5（每涨 $1 买 15,000 股，最多持有 90,000 股）', sigH: '前一天涨了', actH: '买进', rows: D.G2c, act: actT }]);

/* ---------- 图 3：两种循环同时在场（折线） ---------- */
const M = D.mix;
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">两种循环同时在场：慢一拍，再冲过头</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">价值型和趋势型同时在场，同样的 $2 冲击。每点一次推进一天</p>
  <div class="pf-stage f3">
    <svg class="f3w" id="fig3-w" viewBox="0 0 640 250" aria-hidden="true"></svg>
    <svg class="f3n" id="fig3-n" viewBox="0 0 340 250" aria-hidden="true"></svg>
    <p class="f3-key" aria-hidden="true"><span class="k-m"></span>两种规则同时在场<span class="k-r"></span>只有价值型时的路径</p>
    <dl class="f3-card" id="fig3-card"><div><dt>价值型</dt><dd id="fig3-v">—</dd></div><div><dt>趋势型</dt><dd id="fig3-t2">—</dd></div><div><dt>合计</dt><dd id="fig3-n2">—</dd></div><div class="cl"><dt>收盘</dt><dd id="fig3-c">$52</dd></div></dl>
    <p class="f3-tag" id="fig3-tag" hidden></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：第 0 天到第 8 天</summary><div class="tblw"><table class="bs"><thead><tr><th>天</th><th>价值型</th><th>趋势型</th><th>合计</th><th>收盘</th></tr></thead><tbody>
    <tr><td class="n">0</td><td colspan="3">一笔 ${D.num(D.SHOCK)} 股的买单</td><td class="n">${usd(D.P0)}</td></tr>
    ${M.rows.map(r => { const f = n => n === 0 ? '0' : (n > 0 ? '买 ' : '卖 ') + D.num(Math.abs(n)); return `<tr><td class="n">${r.day}</td><td class="n">${f(r.v)}</td><td class="n">${f(r.t)}</td><td class="n">${f(r.net)}</td><td class="n">${usd(r.close)}</td></tr>`; }).join('\n    ')}
  </tbody></table></div></details>
  <p class="pf-note">全部为假设：虚线是价值型的估值 $${D.V}；灰色菱形是只有价值型时每天的收盘价（$51、$50.50、$50.25、$50.125 ……）</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S07-04 课文 v1 候选.md'),
  n: 4,
  q: '价格变化通过哪些渠道反过来影响交易？什么让循环停下？',
  goal: '能逐步写出一个正反馈和一个负反馈循环的每个环节，并指出中断条件',
  desc: 'MarketPilot S07-04：价格一变，一些人的规则就给出新的交易，交易又改变价格。把这个来回拆成四个环节，看正反馈、负反馈、循环增益，价格回到交易的几条渠道，以及什么让循环停下。',
  scripts: ['data.js'],
  hero: hero(),
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创示意，没有使用任何真实的价格序列。北岭电池是虚构的公司，价格、股数与规则都是本课的教学假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：买进、两种规则同时在场的路径<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：卖出<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：当前这一天<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：估值；灰色格：这一环断了</div>
      <div><b>史实与模型</b>本课的价格、股数、规则全部是假设：北岭电池是虚构的，每 1,000 股净买卖挪动 $0.10 只为这一课设。开场与三张图都是教学模型，不代表任何真实的价格走势。奥斯勒对外汇市场止损单的研究只在正文转述</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
