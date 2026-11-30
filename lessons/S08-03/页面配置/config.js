// S08-03 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S08-03/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、图 3 和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S08-03', 'data.js'), 'utf8'), box);
const D = box.window.S0803Data, P = D.P, usd = D.usd, usd0 = D.usd0, num = D.num;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;

/* ---------- 开场：形式 D，原创教学图。看对了结局，却先退场：老虎基金的时间线，日期为史实，涨势只是示意 ---------- */
function heroSvg(narrow) {
  const T = D.TIGER, f = n => n.toFixed(1);
  const W = narrow ? 340 : 640, L = narrow ? 22 : 60, R = narrow ? 300 : 560, n = T.months.length - 1;
  const x = m => L + m / n * (R - L), xc = x(T.close.m);
  const top = narrow ? 64 : 70, wb = narrow ? 172 : 200;           // 涨势楔形的顶与底
  const bandY = wb + (narrow ? 30 : 30), laneY = bandY + (narrow ? 40 : 42), tickY = laneY + (narrow ? 62 : 66);
  const g = [];
  g.push(`<polygon class="wd" points="${f(x(0))},${wb} ${f(xc)},${top} ${f(xc)},${wb}"/>`);
  g.push(`<line class="wde" x1="${f(x(0))}" y1="${wb}" x2="${f(xc)}" y2="${top}"/>`);
  g.push(`<text class="wl" x="${f(xc - 10)}" y="${wb - 12}" text-anchor="end">${narrow ? '科技股猛涨（示意）' : '科技股一路猛涨（示意，不是真实指数）'}</text>`);
  g.push(`<line class="vl" x1="${f(xc)}" x2="${f(xc)}" y1="${top - 26}" y2="${laneY}"/>`);
  g.push(`<circle class="pk" cx="${f(xc)}" cy="${top}" r="6"/><text class="pkl" x="${f(xc - 12)}" y="${top - 10}" text-anchor="end">见顶，开始掉头</text>`);
  // 老虎基金一行
  g.push(`<text class="ln" x="${f(x(0))}" y="${bandY - 10}">老虎基金：不肯买科技股</text>`);
  g.push(`<rect class="bd" x="${f(x(T.outflow.from))}" y="${bandY}" width="${f(x(T.outflow.to) - x(T.outflow.from))}" height="22" rx="4"/><text class="bdl" x="${f(x(T.outflow.from) + 8)}" y="${bandY + 15.5}">${narrow ? '撤资' + T.outflow.share + '资产' : '第四季度撤资：美洲豹基金' + T.outflow.share + '的资产'}</text>`);
  g.push(`<line class="lane" x1="${f(x(0))}" x2="${f(xc)}" y1="${laneY}" y2="${laneY}"/>`);
  g.push(`<circle class="ev" cx="${f(x(T.notice.m))}" cy="${laneY}" r="6"/><text class="evl" x="${f(x(T.notice.m))}" y="${laneY + 24}">赎回通知 ${T.notice.from} → ${T.notice.to} 个月</text>`);
  g.push(`<circle class="end" cx="${f(xc)}" cy="${laneY}" r="9"/><text class="endl" x="${f(xc + (narrow ? 0 : 0))}" y="${laneY + 26}" text-anchor="end">清盘</text>`);
  // 时间轴
  g.push(`<line class="ax" x1="${f(x(0))}" x2="${f(x(n))}" y1="${tickY - 16}" y2="${tickY - 16}"/>`);
  T.months.forEach((m, k) => {
    if (narrow && ![0, 3, n].includes(k)) return;
    g.push(`<line class="tk" x1="${f(x(k))}" x2="${f(x(k))}" y1="${tickY - 20}" y2="${tickY - 12}"/><text class="tl" x="${f(x(k))}" y="${tickY + 2}" text-anchor="${k === 0 ? 'start' : k === n ? 'end' : 'middle'}">${m}</text>`);
  });
  return `<svg class="${narrow ? 'h83n' : 'h83w'}" viewBox="0 0 ${W} ${tickY + 10}" aria-hidden="true">${g.join('')}</svg>`;
}
const hero = `    <figure class="h83" aria-labelledby="h83-hd">
      <div class="h83-hd"><span id="h83-hd">看对了结局，却先退场</span><span class="h83-k">原创示意 · 日期为史实</span></div>
      ${heroSvg(false)}
      ${heroSvg(true)}
      <p class="sr">示意图：1999 年 10 月，老虎基金把赎回提前通知从 ${D.TIGER.notice.from} 个月延长到 ${D.TIGER.notice.to} 个月；1999 年第四季度，撤资带走美洲豹基金${D.TIGER.outflow.share}的资产；2000 年 3 月，罗伯逊宣布清盘，正是科技股开始掉头的时候</p>
      <p class="h83-say">它不肯买科技股，后来证明看对了结局；可清盘恰好落在见顶的时候</p>
      <p class="h83-src">日期与撤资比例为史实，撤资比例据布伦纳迈尔与纳格尔 2004 年的论文；涨势只是示意</p>
    </figure>`;

/* ---------- 图 1：一股 3Com 里装着什么（分步） ---------- */
const lock = '<svg class="f1-lock" viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="10.5" width="15" height="10.5" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.6" r="1.4"/></svg>';
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">一股 3Com 里装着什么</span><span class="kind">史实 · 2000 年 3 月 2 日收盘</span></figcaption>
  <p class="pf-desc">点「下一步」，把一股 3Com 拆开来看</p>
  <div class="pf-stage f1">
    <div class="f1-box">
      <div class="f1-top"><span class="f1-name">1 股 3Com</span><span class="f1-price" data-s="3"><small>当天收盘</small><b>${usd(P.com)}</b><small>前一天 ${usd(P.comPrev)}</small></span></div>
      <div class="f1-cells">
        <div class="f1-c ca"><span class="k">约 1.5 股 Palm</span><span class="qm" data-q="2">？</span><span class="v" data-s="2"><small>${usd(P.palm)} × ${P.ratio}</small><b>≈ ${usd0(P.implied)}</b></span></div>
        <div class="f1-c cb" data-s="4"><span class="k">3Com 其余业务与现金</span><span class="qm" data-q="4">？</span><span class="v"><small>${usd(P.com)} − ${usd0(P.implied)}</small><b>≈ ${usd0(P.stub)}</b></span><span class="f1-warn">股票最低只值 0，这一格不该是负数（应为非负）</span></div>
      </div>
    </div>
    <div class="f1-trade" data-s="5">
      <div class="leg"><small>一条腿</small><b>买 1 股 3Com</b></div>
      <div class="leg lk">${lock}<small>另一条腿</small><b>卖空约 1.5 股 Palm</b><span>要先借到 Palm</span></div>
    </div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  ${tbl('表格：一股 3Com 拆开的数字', `<table class="bs"><thead><tr><th>项目</th><th>数字</th></tr></thead><tbody>
    <tr><td>Palm 上市首日收盘</td><td class="n">${usd(P.palm)}</td></tr>
    <tr><td>每股 3Com 能分到的 Palm</td><td class="n">${P.ratio} 股</td></tr>
    <tr><td>第一格：约 1.5 股 Palm 的市值</td><td class="n">约 ${usd0(P.implied)}</td></tr>
    <tr><td>3Com 当天收盘（前一天 ${usd(P.comPrev)}）</td><td class="n">${usd(P.com)}</td></tr>
    <tr><td>第二格：3Com 其余部分</td><td class="n">约 ${usd0(P.stub)}</td></tr>
  </tbody></table>`)}
  <p class="pf-note">价格与比例取自拉蒙特与塞勒的论文，只用当天的几个收盘数字，不画价格走势</p>
</figure>`;

/* ---------- 图 2：看对了终点，结果取决于路径（交互） ---------- */
const M = D.M;
const seg = (id, lab, items, on) => `<div class="cg"><span class="cl" id="${id}-l">${lab}</span><span class="seg" role="group" aria-labelledby="${id}-l" id="${id}">${items.map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === on}">${t}</button>`).join('')}</span></div>`;
const rows2 = M.CAPS.flatMap(c => M.HIGHS.map(h => D.run(c, h)));
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">看对了终点，结果取决于路径</span><span class="kind model">假设的例子</span></figcaption>
  <p class="pf-desc">假设的例子：价格一步跳到高点；没有新资金；买回凑整股</p>
  <div class="ctl f2-ctl">
    ${seg('fig2-h', '中途最高价', M.HIGHS.map(h => [h, '$' + h]), 140)}
    ${seg('fig2-m', '自己交的钱', M.CAPS.map(c => [c, usd0(c)]), 5000)}
  </div>
  <div class="pf-stage f2">
    <svg class="f2w" id="fig2-w" viewBox="0 0 600 260" aria-hidden="true"></svg>
    <svg class="f2n" id="fig2-n" viewBox="0 0 340 260" aria-hidden="true"></svg>
    <dl class="outs f2-outs"><div><dt>被迫买回</dt><dd id="fig2-k">—</dd></div><div><dt>剩下的空头</dt><dd id="fig2-left">—</dd></div><div><dt>最后账户里</dt><dd id="fig2-fin">—</dd></div><div class="pl"><dt>盈亏</dt><dd id="fig2-pnl">—</dd></div></dl>
    <p class="verdict" id="fig2-say" aria-live="polite"></p>
  </div>
  <div class="f2-fee">
    <p class="f2-fh">时间也要花钱：借券费<small>按卖空时的市值 ${usd0(M.BASE)} 粗算</small></p>
    <div class="ctl">
      ${seg('fig2-rate', '年费率', M.RATES.map(r => [r, Math.round(r * 100) + '%']), 0.35)}
      ${seg('fig2-mon', '等待时间', M.MONTHS.map(m => [m, m + ' 个月']), 18)}
    </div>
    <div class="f2-bar" aria-hidden="true"><i id="fig2-bar"></i><span class="gm" style="left:${(D.GROSS / D.fee(0.35, 18) * 100).toFixed(2)}%"><em>全部毛利 ${usd0(D.GROSS)}</em></span></div>
    <p class="f2-fo" id="fig2-fee" aria-live="polite"></p>
  </div>
  ${tbl('表格：八种组合与借券费', `<table class="bs"><caption>价格最后都到 $${M.END}</caption><thead><tr><th>自己交的钱</th><th>中途最高价</th><th>被迫买回</th><th>最后账户里</th><th>盈亏</th></tr></thead><tbody>
    ${rows2.map(r => `<tr><td class="n">${usd0(r.M)}</td><td class="n">$${r.H}</td><td class="n">${r.k} 股</td><td class="n">${usd0(r.final)}</td><td class="n">${D.sgn(r.pnl)}</td></tr>`).join('\n    ')}
  </tbody></table><table class="bs"><caption>借券费</caption><thead><tr><th>年费率</th>${M.MONTHS.map(m => `<th>${m} 个月</th>`).join('')}</tr></thead><tbody>
    ${M.RATES.map(r => `<tr><td class="n">${Math.round(r * 100)}%</td>${M.MONTHS.map(m => `<td class="n">${usd0(D.fee(r, m))}</td>`).join('')}</tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">全部为假设：卖空 ${M.N} 股 @$${M.S0}，卖得 ${usd0(M.BASE)}；维持要求是空头市值的 30%；追缴价 = 账户现金 ÷ 130。路径表不计借券费、股息和利息</p>
</figure>`;

/* ---------- 图 3：对冲基金持仓里科技股的比重（静态，由数字生成） ---------- */
function bars3(narrow) {
  const f = n => n.toFixed(1), g = [];
  if (!narrow) {
    const W = 600, L = 52, R = W - 16, T = 24, B = 236, MAX = 35;
    const y = v => B - v / MAX * (B - T), gw = (R - L) / 3, bw = 54;
    for (const v of [10, 20, 30]) g.push(`<line class="g" x1="${L}" x2="${R}" y1="${f(y(v))}" y2="${f(y(v))}"/><text class="ax" x="${L - 8}" y="${f(y(v) + 4)}" text-anchor="end">${v}%</text>`);
    g.push(`<line class="base" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`);
    D.HF.forEach((d, i) => {
      const cx = L + gw * (i + .5);
      [['hf', d.hf, cx - bw - 4], ['mk', d.mkt, cx + 4]].forEach(([c, v, x]) => {
        g.push(`<rect class="${c}" x="${f(x)}" y="${f(y(v))}" width="${bw}" height="${f(B - y(v))}" rx="3"/><text class="v" x="${f(x + bw / 2)}" y="${f(y(v) - 8)}" text-anchor="middle">${v}%</text>`);
      });
      g.push(`<text class="lb" x="${f(cx)}" y="${B + 22}" text-anchor="middle">${d.when}</text>`);
    });
    return `<svg class="f3w" viewBox="0 0 600 270" aria-hidden="true">${g.join('')}</svg>`;
  }
  const W = 340, L = 8, R = W - 46, MAX = 35, x = v => L + v / MAX * (R - L);
  let yy = 4;
  D.HF.forEach(d => {
    g.push(`<text class="lb" x="${L}" y="${yy + 14}">${d.when}</text>`); yy += 22;
    [['hf', d.hf], ['mk', d.mkt]].forEach(([c, v]) => {
      g.push(`<rect class="${c}" x="${L}" y="${yy}" width="${f(x(v) - L)}" height="20" rx="3"/><text class="v" x="${f(x(v) + 6)}" y="${yy + 15}">${v}%</text>`); yy += 26;
    });
    yy += 12;
  });
  return `<svg class="f3n" viewBox="0 0 340 ${yy}" aria-hidden="true">${g.join('')}</svg>`;
}
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">对冲基金持仓里科技股的比重</span><span class="kind">真实数据 · 论文统计</span></figcaption>
  <p class="pf-desc">同一批高估的科技股，在对冲基金的股票持仓里占多少，在全市场里占多少</p>
  <div class="pf-stage f3">
    <p class="f3-key" aria-hidden="true"><span class="k-hf"></span>对冲基金股票持仓中的比重<span class="k-mk"></span>全市场中的比重</p>
    ${bars3(false)}
    ${bars3(true)}
    <p class="sr">${D.HF.map(d => `${d.when}：对冲基金持仓中 ${d.hf}%，全市场中 ${d.mkt}%`).join('；')}</p>
  </div>
  ${tbl('表格：三个时点的比重', `<table class="bs"><thead><tr><th>时点</th><th>对冲基金持仓中的比重</th><th>全市场中的比重</th></tr></thead><tbody>
    ${D.HF.map(d => `<tr><td>${d.when}</td><td class="n">${d.hf}%</td><td class="n">${d.mkt}%</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">53 家管理公司的 13F 申报，只含多头持仓；「科技股」指纳斯达克市销率最高的五分之一；取自布伦纳迈尔与纳格尔 2004 年的论文</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S08-03 课文 v1 候选.md'),
  n: 3,
  q: '纠正错误价格有哪些成本和风险？',
  goal: '能用借券、路径、别人的钱和同步四道限制，解释明显的错价为什么能持续，并说出对冲基金在科技股泡沫里实际做了什么',
  desc: 'MarketPilot S08-03：聪明人看出泡沫，为什么不提前做空？从 3Com 与 Palm 的「部分比整体贵」讲借券的难处，用一个假设的卖空例子算路径风险与借券费，再讲客户撤资、职业风险、同步风险，以及对冲基金在科技股泡沫里的真实持仓。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场示意图与课内各图均为原创，没有使用照片或任何价格序列；开场的涨势只是示意。图 1 的收盘价与比例转述自拉蒙特与塞勒的论文，开场的撤资比例与图 3 的六个比重转述自布伦纳迈尔与纳格尔 2004 年的论文，只用论文正文报告的数字，不复制原图。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>墨黑：事实、价格路径、对冲基金的比重<br><span class="sw" style="height:8px;border:2px solid var(--ink);vertical-align:1px"></span>空心：全市场的比重<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：不该出现的负数、被追缴的那一段<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：当前这一步<br><span class="sw" style="border-top:2px dashed var(--vio2)"></span>虚线：追缴价</div>
      <div><b>史实与模型</b>开场的日期与撤资比例是史实，那道上涨的楔形只是示意。图 1、图 3 是史实：图 1 是 2000 年 3 月 2 日的几个收盘数字，图 3 是论文报告的持仓比重。图 2 全部是假设：股票、价格路径、本钱和借券费率都只为这一课设，价格一步跳到高点也是简化。「谁先走」一节的十位投资者同样是假设的场景</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
