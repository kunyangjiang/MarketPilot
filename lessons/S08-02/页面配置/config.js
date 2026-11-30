// S08-02 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S08-02/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成各图的静态部分与表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S08-02', 'data.js'), 'utf8'), box);
const D = box.window.S0802Data, usd = D.usd, I = D.IND;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* ---------- 开场：形式 B，文字排版叙事。同一个人的两句话，隔了将近六年 ---------- */
const hero = `    <figure class="hq" aria-labelledby="hq-t">
      <p class="hq-k" id="hq-t">同一个人，隔了将近六年</p>
      <div class="hq-row"><p class="hq-d"><b>1996</b><small>12 月 5 日</small></p><p class="hq-x">我们怎么知道「非理性繁荣」什么时候把资产价值抬得过高？</p></div>
      <p class="hq-mid">中间是科技股的大涨大跌</p>
      <div class="hq-row end"><p class="hq-d"><b>2002</b><small>8 月 30 日</small></p><p class="hq-x">很难在事前确定地认出一个泡沫，要等它破裂了才算得到确认</p></div>
      <p class="hq-src">时任美联储主席格林斯潘的两次演讲 · 中文为大意</p>
    </figure>`;

/* ---------- 图 1：同一个 $300，四种解释 ---------- */
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">同一个 $300，四种解释</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">假设：明年每股自由现金流 $${D.BASE.f}，折现率 ${D.pc(D.BASE.r)}，增长率 ${D.pc(D.BASE.g)}，价值 $100。点一种解释，看价值怎样算到 $${D.PRICE}</p>
  <div class="ctl"><span class="seg f1-seg" role="group" aria-label="选一种解释">${D.F1.map((m, i) => `<button type="button" data-m="${m.key}" aria-pressed="${i === 0}">${m.lab}</button>`).join('')}</span></div>
  <div class="pf-stage f1s">
    <div class="f1-bars">
      <div class="f1-row"><span class="f1-lab">价格</span><span class="f1-trk"><i class="f1-p" style="width:100%"></i></span><b class="f1-v">$${D.PRICE}</b></div>
      <div class="f1-row"><span class="f1-lab">按这种解释算出的价值</span><span class="f1-trk"><i class="f1-val" id="fig1-bar"></i><i class="f1-gap" id="fig1-gap" hidden></i></span><b class="f1-v" id="fig1-v">—</b></div>
      <p class="f1-gl" id="fig1-gl" hidden>多出来的 $200：只靠以后能更高价卖出</p>
    </div>
    <dl class="f1-par">
      <div><dt>明年现金流 f</dt><dd id="fig1-f">—</dd></div>
      <div><dt>折现率 r</dt><dd id="fig1-r">—</dd></div>
      <div><dt>增长率 g</dt><dd id="fig1-g">—</dd></div>
      <div><dt>r − g</dt><dd id="fig1-rg">—</dd></div>
    </dl>
    <p class="f1-eq" id="fig1-eq"></p>
    <p class="f1-why" id="fig1-why" aria-live="polite"></p>
  </div>
  <details class="tbl"><summary>表格：四种解释</summary><div class="tblw"><table class="bs"><thead><tr><th>解释</th><th>现金流 f</th><th>折现率 r</th><th>增长率 g</th><th>价值</th></tr></thead><tbody>
${D.F1.map(m => `    <tr><td>${m.lab}</td><td class="n">${m.fs}</td><td class="n">${m.rs}</td><td class="n">${m.gs}</td><td class="n">$${m.v}${m.key === 'none' ? '<small>（其余 $200 只靠以后能更高价卖出）</small>' : ''}</td></tr>`).join('\n')}
  </tbody></table></div></details>
  <p class="pf-note">全部为假设：价值 = 明年的每股自由现金流 ÷（r − g），不对应任何真实公司。四种解释下的价格都是同一个 $${D.PRICE}</p>
</figure>`;

/* ---------- 图 2：理性泡沫 ---------- */
const runs = [D.P90, D.P80].map((P, i) => `<div class="f2-run${i ? ' idle' : ''}" data-m="${Math.round(P.p * 100)}"><p class="f2-rh">每年延续概率 ${Math.round(P.p * 100)}%</p><div class="pf-now" aria-live="polite"></div>${ctrl}<ol class="pf-steps"></ol></div>`).join('\n  ');
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">理性泡沫：延续时越长越快，破裂时一次归零</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">假设：每年付 $${D.RB.d}，利率 ${D.pc(D.RB.r)}，基本价值 $${D.RB.F}，起始泡沫部分 $${D.RB.B0}。点「下一步」，一年一年往下走，最多 ${D.RB.YEARS} 年</p>
  <div class="ctl"><span class="seg" role="group" aria-label="每年延续概率">${[D.P90, D.P80].map((P, i) => `<button type="button" data-m="${Math.round(P.p * 100)}" aria-pressed="${i === 0}">每年延续 ${Math.round(P.p * 100)}%</button>`).join('')}</span></div>
  <div class="pf-stage f2">
    <svg class="f2w" id="fig2-w" viewBox="0 0 640 290" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-n" viewBox="0 0 340 300" aria-hidden="true"></svg>
    <p class="f2-key" aria-hidden="true"><span class="ki kn"><span class="k-p"></span>一直没破时的价格</span><span class="ki kb" hidden><span class="k-p"></span>每年延续 90% 时</span><span class="ki kb" hidden><span class="k-q"></span>每年延续 80% 时</span><span class="ki"><span class="k-f"></span>基本价值 $${D.RB.F}</span><span class="ki ka"><span class="k-a"></span>若这一年破</span></p>
    <dl class="f2-card"><div><dt>第几年</dt><dd id="fig2-y">0</dd></div><div class="cl"><dt>一直没破时的价格</dt><dd id="fig2-p">${usd(D.RB.F + D.RB.B0)}</dd></div><div><dt>泡沫部分</dt><dd id="fig2-b">${usd(D.RB.B0)}</dd></div><div><dt>活到这一年的概率</dt><dd id="fig2-a">100%</dd></div></dl>
  </div>
  ${runs}
  <details class="tbl"><summary>表格：逐年的价格与概率</summary><div class="tblw"><table class="bs"><thead><tr><th>年</th><th>90%：价格</th><th>90%：活到这年</th><th>80%：价格</th><th>80%：活到这年</th></tr></thead><tbody>
${D.P90.rows.map((a, y) => { const b = D.P80.rows[y]; return `    <tr><td class="n">${y}</td><td class="n">${usd(a.price)}</td><td class="n">${D.alive(a.alive, y)}</td><td class="n">${usd(b.price)}</td><td class="n">${D.alive(b.alive, y)}</td></tr>`; }).join('\n')}
  </tbody></table></div></details>
  <p class="pf-note">全部为假设：只画「一直没破」的那条路；任何一年破了，价格都回到 $${D.RB.F}。纵轴固定为 $0 到 $${D.RB.YMAX}，切换概率时不重新缩放</p>
</figure>`;

/* ---------- 图 3：40 次大涨之后（静态双联图） ---------- */
function bars() {
  const W = 340, H = 270, L = 44, R = W - 12, T = 34, B = 206;
  const y = p => B - p / 100 * (B - T), f = n => n.toFixed(1);
  const BR = R - 56, bw = 54, gap = (BR - L - 3 * bw) / 3, x = i => L + gap / 2 + i * (bw + gap);
  const g = [];
  for (const p of [0, 50, 100]) g.push(`<line class="g" x1="${L}" x2="${R}" y1="${f(y(p))}" y2="${f(y(p))}"/><text class="ax" x="${L - 6}" y="${f(y(p) + 4)}" text-anchor="end">${p}%</text>`);
  I.thr.forEach((t, i) => {
    const cx = x(i) + bw / 2;
    g.push(`<rect class="${t.t === 100 ? 'b cur' : 'b'}" x="${f(x(i))}" y="${f(y(t.p))}" width="${bw}" height="${f(B - y(t.p))}"/>`);
    g.push(`<text class="bv" x="${f(cx)}" y="${f(y(t.p) - 8)}" text-anchor="middle">约 ${t.p}%</text>`);
    g.push(`<text class="bl" x="${f(cx)}" y="${B + 20}" text-anchor="middle">超过 ${t.t}%</text>`);
    if (t.n) g.push(`<text class="bn" x="${f(cx)}" y="${B + 38}" text-anchor="middle">只有 ${t.n} 次</text>`);
    else if (t.t === 100) g.push(`<text class="bn" x="${f(cx)}" y="${B + 38}" text-anchor="middle">即左边 ${I.n} 次</text>`);
  });
  g.push(`<line class="ref" x1="${L}" x2="${R}" y1="${f(y(I.base))}" y2="${f(y(I.base))}"/><text class="rt" x="${R}" y="${f(y(I.base) - 22)}" text-anchor="end">全样本</text><text class="rt" x="${R}" y="${f(y(I.base) - 6)}" text-anchor="end">约 ${I.base}%</text>`);
  g.push(`<text class="xt" x="${f((L + BR) / 2)}" y="${H - 6}" text-anchor="middle">按过去两年涨幅挑出的美国行业</text>`);
  return `<svg class="f3b" viewBox="0 0 ${W} ${H}" role="img" aria-label="门槛 50%、100%、150% 时，之后两年内崩盘的比例约 20%、53%、80%；全样本约 14%">${g.join('')}</svg>`;
}
const sq = Array.from({ length: I.n }, (_, i) => `<i class="${i < I.crash ? 'c' : 'o'}"></i>`).join('');
const avgS = (I.avg < 0 ? '−' : '+') + Math.abs(I.avg).toFixed(1) + '%';
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">40 次大涨之后：两种结局，一个接近零的平均</span><span class="kind">真实数据 · 论文统计</span></figcaption>
  <p class="pf-desc">美国行业，1928 年以来。崩盘 = 此后两年内从某个高点回落至少 40%</p>
  <div class="pf-stage f3">
    <div class="f3-l">
      <p class="f3-h">两年涨幅超过 100% 的 ${I.n} 次，之后两年</p>
      <div class="f3-sq" role="img" aria-label="${I.n} 个方格：${I.crash} 个实心表示两年内崩盘，${I.nocrash} 个空心表示没有崩盘">${sq}</div>
      <ul class="f3-lg">
        <li><i class="c"></i><span><b>两年内崩盘 ${I.crash} 次</b>之后两年平均约 −${Math.abs(I.rCrash)}%</span></li>
        <li><i class="o"></i><span><b>没有崩盘 ${I.nocrash} 次</b>之后两年平均约 +${I.rNo}%</span></li>
      </ul>
      <p class="f3-sum">${I.n} 次合计：（${I.crash} ×（−${Math.abs(I.rCrash)}%）+ ${I.nocrash} × ${I.rNo}%）÷ ${I.n} ≈ ${avgS}，约为 0</p>
    </div>
    <div class="f3-r">
      <p class="f3-h">门槛越高，崩盘的比例越高</p>
      ${bars()}
    </div>
  </div>
  <details class="tbl"><summary>表格：两组结局与三个门槛</summary><div class="tblw">
    <table class="bs"><caption>两年涨幅超过 100% 的 ${I.n} 次</caption><thead><tr><th>之后两年</th><th>次数</th><th>平均回报</th></tr></thead><tbody>
      <tr><td>两年内崩盘</td><td class="n">${I.crash}</td><td class="n">约 −${Math.abs(I.rCrash)}%</td></tr>
      <tr><td>没有崩盘</td><td class="n">${I.nocrash}</td><td class="n">约 +${I.rNo}%</td></tr>
      <tr class="tot"><td>合计</td><td class="n">${I.n}</td><td class="n">约 ${avgS}</td></tr>
    </tbody></table>
    <table class="bs"><caption>按过去两年涨幅门槛挑选时，之后两年内崩盘的比例</caption><thead><tr><th>门槛</th><th>崩盘比例</th></tr></thead><tbody>
${I.thr.map(t => `      <tr><td>超过 ${t.t}%${t.n ? `（只有 ${t.n} 次）` : t.t === 100 ? `（${I.n} 次）` : ''}</td><td class="n">约 ${t.p}%</td></tr>`).join('\n')}
      <tr><td>全样本（随便挑一个时点）</td><td class="n">约 ${I.base}%</td></tr>
    </tbody></table>
  </div></details>
  <p class="pf-note">数字取自格林伍德、施莱弗等人 2017 年工作论文报告的汇总结果，重新绘制；都是约数。除涨幅外，作者还要求扣掉大盘涨幅之后也超过同一门槛</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S08-02 课文 v1 候选.md'),
  n: 2,
  q: '「泡沫」有没有可操作的定义？事前识别的证据如何？',
  goal: '能说明关于泡沫定义的主要分歧，并解释为什么「涨得多」本身不足以判定泡沫',
  desc: 'MarketPilot S08-02：涨得多为什么判定不了泡沫；「泡沫」的几种用法；理性泡沫；实验室里写明的基本价值；历史上大涨之后崩盘的比例，以及哪些事前特征能改进判断。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场为文字排版，课内各图均为原创示意。图 1、图 2 的数字是教学假设；图 3 依据格林伍德、施莱弗等人 2017 年工作论文报告的汇总数字重新绘制，没有使用任何价格或指数序列。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：价格、一直没破的路径；实心方格：崩盘<br><span class="sw" style="border-top:3px dashed var(--vio)"></span>紫色虚线：基本价值、若这一年破<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：当前的解释、当前这一年<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>灰色虚线：全样本的比例；空心方格：没有崩盘</div>
      <div><b>史实与模型</b>图 1、图 2 的公司、资产和数字全是假设，只为说明道理，不对应任何真实公司或价格。图 3 是论文报告的汇总数字（美国行业），不是价格或指数序列。开场两句是格林斯潘 1996 年、2002 年两次演讲的中文大意；实验室的阶梯与戈茨曼的数字只在正文转述</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
