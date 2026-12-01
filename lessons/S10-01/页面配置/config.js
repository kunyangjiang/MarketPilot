// S10-01 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S10-01/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成各图的文字和表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S10-01', 'data.js'), 'utf8'), box);
const D = box.window.S1001Data, n1 = D.n1, num = D.num, pct = D.pct;
const F1 = D.F1, F2 = D.F2, F3 = D.F3, d0 = D.def;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const stepParts = '<div class="pf-now" aria-live="polite"></div>\n  ' + ctrl + '\n  <ol class="pf-steps"></ol>';
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;

/* ---------- 开场：形式 D，原创教学图。被动的份额往哪边走：两种说法，方向相反 ---------- */
const hero = `    <figure class="hd" aria-labelledby="hd-t">
      <div class="hd-hd"><span id="hd-t">被动的份额会停在哪里</span><span class="hd-k">原创示意</span></div>
      <div class="hd-ax" role="img" aria-label="示意：一条横轴表示被动投资的份额，从 0 到全部。夏普的算术把钱推向指数基金一端；信息成本悖论把研究的人拉回来。两股力量方向相反，中间是否有一条边界是个问题">
        <div class="hd-ar r" aria-hidden="true">
          <p><b>夏普的算术</b>扣掉成本，主动的钱整体比不过被动</p>
          <span class="hd-arw"><em>钱流向指数基金</em></span>
        </div>
        <div class="hd-trk" aria-hidden="true">
          <span class="hd-q">边界在哪？</span>
          <span class="hd-end">全部被动</span>
        </div>
        <div class="hd-tk" aria-hidden="true"><span>被动的份额 0</span><span>全部</span></div>
        <div class="hd-ar l" aria-hidden="true">
          <span class="hd-arw"><em>研究的人回来</em></span>
          <p><b>信息成本悖论</b>没人研究，价格里就没有信息，谁研究谁赚钱</p>
        </div>
      </div>
      <p class="hd-say">两种说法各有道理，指向的却是相反的方向</p>
      <p class="hd-src">示意图，横轴不按比例，不对应任何真实的份额</p>
    </figure>`;

/* ---------- 图 1：把市场切成两块（交互） ---------- */
const rng = (k, lab, [a, b, s], v, txt) => `<label class="rng" for="${k}">${lab} <span class="val" id="${k}-v">${txt}</span><input type="range" id="${k}" min="${a}" max="${b}" step="${s}" value="${v}" aria-valuetext="${txt}"></label>`;
const t1rows = F1.rows.map(([p, R]) => { const s = D.split(p, R, 0); return `<tr><td class="n">${p}%</td><td class="n">${pct(R)}</td><td class="n">${pct(s.rP)}</td><td class="n">${pct(s.rA)}</td><td class="n">${n1(s.netP - s.netA)} 个百分点</td></tr>`; }).join('\n    ');
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">把市场切成两块</span><span class="kind model">假设</span></figcaption>
  <p class="pf-desc">假设一个市场年初总市值 ${num(F1.M)} 亿美元，回报含股息。调被动的份额和市场回报，看两块各赚多少</p>
  <div class="ctl">
    ${rng('fig1-p', '被动的份额', F1.PS, F1.P0, F1.P0 + '%')}
    ${rng('fig1-r', '市场全年回报', F1.RS, F1.R0, pct(F1.R0))}
  </div>
  <div class="ctl">
    <label class="tg"><input type="checkbox" id="fig1-x"> 展开主动的一块：赢的一半、输的一半</label>
    <label class="tg"><input type="checkbox" id="fig1-c"> 扣除成本（被动每年 ${F1.cP}%，主动 ${F1.cA}%）</label>
  </div>
  <div class="ctl" id="fig1-wc" hidden>
    ${rng('fig1-w', '赢的一半的回报', F1.DS, F1.D0, pct(F1.R0 + F1.D0))}
  </div>
  <div class="pf-stage f1">
    <div class="f1-row"><span class="f1-k">年初</span><div class="f1-trk"><div class="f1-bar" id="fig1-b0"></div></div><span class="f1-t" id="fig1-t0"></span></div>
    <div class="f1-row"><span class="f1-k">年底</span><div class="f1-trk"><div class="f1-bar" id="fig1-b1"></div></div><span class="f1-t" id="fig1-t1"></span></div>
    <div class="tblw"><table class="bs f1-led" id="fig1-led"></table></div>
  </div>
  <dl class="outs">
    <div><dt id="fig1-lp">被动的回报</dt><dd id="fig1-op">—</dd></div>
    <div><dt id="fig1-la">主动的平均回报</dt><dd id="fig1-oa">—</dd></div>
    <div class="od"><dt>被动减主动（百分点）</dt><dd id="fig1-od">—</dd></div>
  </dl>
  <p class="verdict" id="fig1-say" aria-live="polite"></p>
  ${tbl('表格：三种情形，以及默认画面里主动的两半', `<table class="bs"><thead><tr><th>被动份额</th><th>市场回报</th><th>被动回报</th><th>主动平均回报</th><th>扣成本后之差</th></tr></thead><tbody>
    ${t1rows}
  </tbody></table>
  <table class="bs"><caption>被动 ${F1.P0}%、市场 ${pct(F1.R0)}：主动的 ${num(d0.A)} 亿美元对半分</caption><thead><tr><th></th><th>年初</th><th>年底</th><th>赚了</th><th>回报</th></tr></thead><tbody>
    <tr><td>赢的一半</td><td class="n">${num(d0.half)} 亿</td><td class="n">${num(d0.wEnd)} 亿</td><td class="n">${num(d0.wEnd - d0.half)} 亿</td><td class="n">${pct(d0.w)}</td></tr>
    <tr><td>输的一半</td><td class="n">${num(d0.half)} 亿</td><td class="n">${num(d0.lEnd)} 亿</td><td class="n">${num(d0.lEnd - d0.half)} 亿</td><td class="n">${pct(d0.l)}</td></tr>
    <tr class="tot"><td>主动合计</td><td class="n">${num(d0.A)} 亿</td><td class="n">${num(d0.aEnd)} 亿</td><td class="n">${num(d0.aEnd - d0.A)} 亿</td><td class="n">${pct(d0.rA)}</td></tr>
  </tbody></table>`)}
  <p class="pf-note">被动的回报就是市场回报。主动的平均回报 =（整个市场赚的 − 被动赚的）÷ 主动的钱，份额和涨跌怎么调都等于市场回报。扣除成本后，被动 ${pct(F1.R0 - F1.cP)}、主动平均 ${pct(F1.R0 - F1.cA)}，差 ${n1(F1.cA - F1.cP)} 个百分点，与份额无关</p>
</figure>`;

/* ---------- 图 2：一次纳入，两种成交价（分步） ---------- */
const sq = Array.from({ length: 24 }, () => '<i></i>').join('');
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一次纳入，两种成交价</span><span class="kind model">假设</span></figcaption>
  <p class="pf-desc">一个按市值加权的指数，成分股合计 ${num(F2.idx)} 亿美元；跟踪它的指数基金持有每只成分股的 ${F2.frac}%。不对应任何真实的指数调整</p>
  <div class="pf-stage f2">
    <div class="f2-top">
      <div class="f2-idx" data-s="1"><p class="f2-h">指数的成分股 · 合计 ${num(F2.idx)} 亿美元</p><div class="f2-sq" aria-hidden="true">${sq}</div></div>
      <div class="f2-c" data-s="1"><p class="f2-h">指数外的丙</p><div class="f2-cbox"><b>丙</b><span>${num(F2.shares)} 万股</span><span class="f2-px" id="fig2-px">$${F2.p0}</span></div></div>
    </div>
    <p class="f2-ann" data-s="2">公告：丙两周后的生效日纳入指数</p>
    <div class="f2-mid">
      <div class="f2-act" data-s="3">
        <p class="f2-h">主动投资者</p>
        <p class="f2-tx">宣布后有人先买进丙，原本的股东也不急着按 $${F2.p0} 卖</p>
        <div class="f2-lad" aria-hidden="true">${F2.ladder.map((v, i) => `<span style="height:${(28 + i * 16)}px"><em>$${n1(v)}</em></span>`).join('')}</div>
      </div>
      <div class="f2-arw" data-s="4"><span class="f2-ln"><em>${num(F2.buy)} 万股</em></span><p><b>${num(F2.paid)} 万美元</b>比宣布前多 ${num(F2.extra)} 万</p></div>
      <div class="f2-fund" data-s="1">
        <p class="f2-h">指数基金 · ${num(F2.fund)} 亿美元</p>
        <p class="f2-tx">持有每只成分股的 ${F2.frac}%</p>
        <p class="f2-tik" data-s="2">生效日收盘买 ${num(F2.buy)} 万股，价格不限</p>
        <p class="f2-done" data-s="4">成交：${num(F2.buy)} 万股 × $${F2.p1}</p>
      </div>
    </div>
    <p class="f2-yr" data-s="5"><span>换算成一年</span>新纳入的公司合计占指数 ${F2.newShare}% × 每家涨 ${F2.rise}% ≈ 指数基金一年多付 ${D.n2(F2.year)}%</p>
  </div>
  ${stepParts}
  ${tbl('表格：五步', `<table class="bs"><thead><tr><th>步</th><th>发生了什么</th><th>数字</th></tr></thead><tbody>
    <tr><td class="n">1</td><td>指数的成分股与指数外的丙</td><td>丙 ${num(F2.shares)} 万股 × $${F2.p0} = ${num(F2.cap0)} 亿美元</td></tr>
    <tr><td class="n">2</td><td>公告两周后纳入；指数基金的买单写好了</td><td>${num(F2.shares)} 万股 × ${F2.frac}% = ${num(F2.buy)} 万股，价格不限</td></tr>
    <tr><td class="n">3</td><td>主动投资者先买进，原股东惜售</td><td>$${F2.p0} → $${F2.p1}，涨 ${n1(F2.up)}%</td></tr>
    <tr><td class="n">4</td><td>生效日收盘，指数基金从主动投资者手里买进</td><td>${num(F2.buy)} 万股 × $${F2.p1} = ${num(F2.paid)} 万美元，比 ${num(F2.worth)} 万多 ${num(F2.extra)} 万（基金的 ${D.n2(F2.extraPct)}%）</td></tr>
    <tr><td class="n">5</td><td>一年换算</td><td>${F2.newShare}% × ${F2.rise}% ≈ ${D.n2(F2.year)}%</td></tr>
  </tbody></table>`)}
  <p class="pf-note">指数自己也按生效日的价格换股，所以基金完美地跟上了指数，多付的钱埋在指数里，不出现在任何一张账单上</p>
</figure>`;

/* ---------- 图 3：被动的钱从哪里来（三个按钮） ---------- */
const pts3 = [10, 20, 25, 30, 40];
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">被动的钱从哪里来</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">教学模型，数字均为假设：100 位潜在研究者，每多一位知情交易者，可赚的利润缩小 ${F3.b} 万元，研究成本每人每年 ${F3.c} 万元</p>
  <div class="ctl"><span class="seg" role="group" aria-label="被动的钱从哪里来" id="fig3-seg">${F3.cases.map((c, i) => `<button type="button" data-k="${c.k}" aria-pressed="${i === 0}">${c.lab}</button>`).join('')}</span></div>
  <div class="pf-stage f3">
    <svg class="chw" id="fig3-cw" viewBox="0 0 640 300" aria-hidden="true"></svg>
    <svg class="chn" id="fig3-cn" viewBox="0 0 340 300" aria-hidden="true"></svg>
  </div>
  <dl class="outs">
    <div><dt>均衡的知情交易者</dt><dd id="fig3-n">—</dd></div>
    <div><dt>每人每年的研究收入</dt><dd id="fig3-f">—</dd></div>
    <div><dt>价格吸收的信息</dt><dd id="fig3-a">—</dd></div>
  </dl>
  <p class="verdict" id="fig3-say" aria-live="polite"></p>
  ${tbl('表格：三种情形与曲线上的几个点', `<table class="bs"><thead><tr><th>情形</th><th>没人研究时的利润</th><th>愿意研究的人</th><th>均衡人数</th><th>每人收入</th><th>价格吸收的信息</th></tr></thead><tbody>
    ${F3.cases.map(c => `<tr><td>${c.lab}</td><td class="n">${c.pi} 万元</td><td class="n">${c.cap} 位</td><td class="n">${c.n} 人</td><td class="n">${n1(c.f)} 万元</td><td>${D.absLab(c.abs)}</td></tr>`).join('\n    ')}
  </tbody></table>
  <table class="bs"><caption>知情交易者人数与每人收入（万元）</caption><thead><tr><th>人数</th>${pts3.map(n => `<th>${n}</th>`).join('')}</tr></thead><tbody>
    ${[120, 96].map(pi => `<tr><td>利润 ${pi} 万元</td>${pts3.map(n => `<td class="n">${n1(D.perHead(pi, n))}</td>`).join('')}</tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">每人收入 =（没人研究时的利润 − ${F3.b} × 人数）÷ 人数；价格吸收的信息 = ${F3.b} × 人数 ÷ 没人研究时的利润。模型不预测现实里发生哪一种；第三种情形「补位不足」是本课的教学推论，不是对任何实证估计的复算</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S10-01 课文 v1 候选.md'),
  n: 1,
  q: '被动投资的增长对定价有什么影响？',
  goal: '能说明被动投资与主动投资之间的算术关系，并指出现有证据的边界',
  desc: 'MarketPilot S10-01：如果所有人都买指数基金，谁来决定价格？夏普的主动管理算术和它藏着的两条假设，佩德森的修正与一次指数纳入的隐含成本，被动份额的几种数法，被动增多时价格里的信息会不会变少，以及指数纳入效应为什么在美国几乎消失。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图为原创示意；图 1 的小市场、图 2 的指数纳入都是本课的假设，图 3 沿用信息成本悖论那一课的教学模型，数字均为假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:8px solid var(--ink)"></span>墨黑：被动的钱、指数基金<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：主动的钱、主动投资者<br><span class="sw" style="border-top:3px dashed var(--ink2)"></span>虚线：公告、写好的买单<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步、均衡点</div>
      <div><b>史实与模型</b>三张图都没有真实数据。图 1 的 ${num(F1.M)} 亿美元市场、图 2 的丙和指数基金都是本课的假设；图 3 是沿用的教学模型，三种情形不预测现实里会发生哪一种。正文和口径表里的份额、纳入效应等数字来自所列研究与官方报告，不进图</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
