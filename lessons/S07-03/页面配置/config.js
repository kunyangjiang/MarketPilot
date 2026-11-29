// S07-03 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S07-03/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场与各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S07-03', 'data.js'), 'utf8'), box);
const D = box.window.S0703Data, ZH = D.ZH;

const ctrl = (nx) => `<div class="pf-ctrl"><button type="button" data-a="prev">上一${nx}</button><button type="button" class="pri" data-a="next">下一${nx}</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>`;
const ball = (b, cls) => `<i class="ball ${b === 'L' ? 'lt' : 'dk'}${cls ? ' ' + cls : ''}" aria-hidden="true"></i>`;

/* ---------- 开场：形式 D，原创教学图。情景二（反向瀑布）的三行记录 ---------- */
function hero() {
  const s = D.SC[1], f = D.fixedRun(s.balls), c = D.count(s.balls);
  const cell = (inner, cls) => `<li class="${cls || ''}">${inner}</li>`;
  const balls = [...s.balls].map((b, i) => cell(ball(b) + `<span>${ZH[b]}</span>`, b === 'D' ? 'dkc' : '')).join('');
  const guesses = f.rows.map(r => cell(`<b>${r.g}</b>`)).join('');
  const ledger = f.rows.map((r, i) => i < f.cas - 1 ? cell(ball(f.ledger[i]) + `<span>${ZH[f.ledger[i]]}</span>`, 'cnt') : cell('<s>不算数</s>', 'void')).join('');
  return `    <figure class="hcas" aria-labelledby="hcas-t">
      <div class="hcas-hd"><span id="hcas-t">八个人，一个接一个地猜</span><span class="hcas-k">教学模型</span></div>
      <div class="hcas-n" aria-hidden="true"><span></span>${[...Array(8)].map((_, i) => `<span>${i + 1}</span>`).join('')}</div>
      <div class="hcas-row"><p class="rk">手里的球<small>只有自己看得见</small></p><ol aria-label="八个人摸到的球">${balls}</ol></div>
      <div class="hcas-row pub"><p class="rk">公开记录<small>写下的猜测</small></p><ol aria-label="八个人写下的猜测">${guesses}</ol></div>
      <div class="hcas-row"><p class="rk">账本里算数的<small>能推出来的球</small></p><ol aria-label="公开账本">${ledger}</ol></div>
      <p class="hcas-sum">用的是${s.urn}罐。${D.cn(c.D)}个人摸到深色球，<b>八个人全猜了甲</b></p>
      <p class="hcas-src">罐子按安德森与霍尔特 1997 年的实验设计；这组球是本课的假设</p>
    </figure>`;
}

/* ---------- 图 1：数一数，球来自哪个罐 ---------- */
function fig1Rows() {
  const cnt = (arr, k) => [...arr].filter(x => x === k).length;
  const rows = [
    ['一个浅', cnt(D.ONE.A, 'L'), cnt(D.ONE.B, 'L')],
    ['两个浅', cnt(D.TWO.A, 'LL'), cnt(D.TWO.B, 'LL')],
    ['一浅一深（先浅后深）', cnt(D.TWO.A, 'LD'), cnt(D.TWO.B, 'LD')]
  ];
  return rows.map(([k, a, b]) => `<tr><td>${k}</td><td class="n">${a}</td><td class="n">${b}</td><td class="n">${D.pct(a / (a + b))}</td></tr>`).join('');
}
const col = (u, t) => `<div class="f1-col" data-u="${u}"><p class="f1-h">${t}<span class="f1-c"><b></b> 局</span></p><ol class="f1-g" aria-hidden="true">${'<li></li>'.repeat(9)}</ol></div>`;
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">数一数，球来自哪个罐</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">想象这一局玩了 18 次：9 次用甲罐（2 浅 1 深），9 次用乙罐（1 浅 2 深）</p>
  <div class="pf-stage f1">
    <p class="f1-q" id="fig1-q"></p>
    <div class="f1-cols">${col('A', '用甲罐的 9 局')}${col('B', '用乙罐的 9 局')}</div>
    <p class="f1-r" id="fig1-r"></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl('步')}
  <ol class="pf-steps"></ol>
  <details class="tbl"><summary>表格：看到的球与甲罐的可能性</summary><div class="tblw">
    <table class="bs"><thead><tr><th>看到的球</th><th>甲罐用 9 次，出现几次</th><th>乙罐用 9 次，出现几次</th><th>甲罐的可能性</th></tr></thead><tbody>${fig1Rows()}</tbody></table>
  </div></details>
  <p class="pf-note">每次摸完都放回。两个球按摸的先后数：先深后浅同样是 2 比 2</p>
</figure>`;

/* ---------- 图 2：一个接一个地猜 ---------- */
function fig2Table(s, k) {
  const f = D.fixedRun(s.balls), c = D.count(s.balls);
  const body = f.rows.map((r, i) => {
    const note = i === f.cas - 1 ? '从这里起进入瀑布' : r.inCas ? '不算数' : r.tie ? '打平，按自己的球' : '';
    return `<tr><td class="n">${i + 1}</td><td>${ZH[r.b]}</td><td>${r.ledger.length ? r.ledger.map(x => ZH[x]).join(' ') : '没有'}</td><td>${D.net(r.e)}</td><td class="n">${D.pct(r.post)}</td><td>${r.g}</td><td>${note}</td></tr>`;
  }).join('');
  return `<table class="bs"><caption>情景${s.name}：用${s.urn}罐；八个球浅 ${c.L}、深 ${c.D}；从第 ${f.cas} 人起进入瀑布</caption><thead><tr><th>人</th><th>摸到</th><th>账本里推出来的球</th><th>加上自己的球</th><th>甲罐的可能性</th><th>写下</th><th>备注</th></tr></thead><tbody>${body}</tbody></table>`;
}
const tabs = (id, lab) => `<span class="seg" role="group" aria-label="${lab}" id="${id}">${D.SC.map((s, k) => `<button type="button" data-k="${k}" aria-pressed="${k === 0}">情景${s.name}</button>`).join('')}</span>`;
const people = cls => `<ol class="${cls}" aria-label="八个人">${[...Array(8)].map((_, i) => `<li data-i="${i}"><span class="pn">第 ${i + 1} 人</span><span class="pb"></span><span class="pg"></span><span class="pt"></span></li>`).join('')}</ol>`;
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一个接一个地猜</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">点「下一步」请出一个人。可以先替他猜，再看他算的账</p>
  <div class="ctl">${tabs('fig2-seg', '选一组球')}</div>
  <div class="pf-stage f2">
    ${people('f2-ppl')}
    <div class="f2-ask" id="fig2-ask"></div>
    <div class="f2-rec">
      <div class="rr"><p class="rk">公开记录</p><ol class="rv" id="fig2-pub"></ol></div>
      <div class="rr"><p class="rk">公开账本</p><ol class="rv" id="fig2-led"></ol></div>
      <p class="rs" id="fig2-sum"></p>
    </div>
    <p class="f2-end" id="fig2-end" hidden></p>
  </div>
  ${D.SC.map((s, k) => `<div class="f2-run${k ? ' idle' : ''}" data-k="${k}"><div class="pf-now" aria-live="polite"></div>${ctrl('步')}<ol class="pf-steps"></ol></div>`).join('\n  ')}
  <details class="tbl"><summary>表格：三组球，每个人的账</summary><div class="tblw">${D.SC.map(fig2Table).join('')}</div></details>
  <p class="pf-note">三组球是事先定好的，不随机。打平时按自己的球猜</p>
</figure>`;

/* ---------- 图 3：让价格动起来 ---------- */
function fig3Summary() {
  return D.SC.map(s => {
    const fx = D.fixedMkt(s.balls), fl = D.flexRun(s.balls);
    const fa = fx.rows.map(r => r.act), fs = fa.every(a => a === '买') ? '买 ×8' : fa.join(' ');
    return `<tr><td>${s.name}（${s.urn}罐，值 $${s.urn === '甲' ? D.HI : D.LO}）</td><td>${fs}</td><td>${fl.rows.map(r => r.act).join(' ')}</td><td class="n">${D.usd(fl.final)}</td></tr>`;
  }).join('');
}
function fig3Detail(s) {
  const fl = D.flexRun(s.balls);
  return `<table class="bs"><caption>价格会动 · 情景${s.name}（${s.urn}罐，值 $${s.urn === '甲' ? D.HI : D.LO}）</caption><thead><tr><th>人</th><th>摸到</th><th>价格</th><th>他的估计</th><th>决定</th><th>交易后价格</th></tr></thead><tbody>${fl.rows.map((r, i) => `<tr><td class="n">${i + 1}</td><td>${ZH[r.b]}</td><td class="n">${D.usd(r.price)}</td><td class="n">${D.usd(r.est)}</td><td>${r.act}</td><td class="n">${D.usd(r.after)}</td></tr>`).join('')}</tbody></table>`;
}
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">让价格动起来</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">同样三组球放进一只股票：用甲罐值 $${D.HI}，用乙罐值 $${D.LO}。每人可以买一股或卖一股</p>
  <div class="ctl"><span class="seg" role="group" aria-label="哪一种市场" id="fig3-mode"><button type="button" data-m="fixed" aria-pressed="false">价格固定 $50</button><button type="button" data-m="flex" aria-pressed="true">价格会动</button></span>${tabs('fig3-seg', '选一组球')}</div>
  <div class="pf-stage f3">
    ${people('f3-ppl')}
    <div class="f3-ch">
      <svg class="f3w" id="fig3-w" viewBox="0 0 640 230" aria-hidden="true"></svg>
      <svg class="f3n" id="fig3-n" viewBox="0 0 340 230" aria-hidden="true"></svg>
    </div>
    <div class="f3-cmp" id="fig3-cmp" hidden></div>
  </div>
  ${['fixed', 'flex'].map(m => D.SC.map((s, k) => `<div class="f3-run${m === 'flex' && !k ? '' : ' idle'}" data-r="${m}-${k}"><div class="pf-now" aria-live="polite"></div>${ctrl('步')}<ol class="pf-steps"></ol></div>`).join('\n  ')).join('\n  ')}
  <details class="tbl"><summary>表格：两种市场的八笔买卖</summary><div class="tblw">
    <table class="bs"><thead><tr><th>情景</th><th>价格固定 $50：八个人的买卖</th><th>价格会动：八个人的买卖</th><th>价格会动：八笔之后的价格</th></tr></thead><tbody>${fig3Summary()}</tbody></table>
    ${D.SC.map(fig3Detail).join('')}
  </div></details>
  <p class="pf-note">做市商只报一个价、不设价差，这个价就是根据前面所有买卖算出的平均价值。价格只取几个值：净多一个浅球${D.usd(D.value(1))}，两个 ${D.usd(D.value(2))}，三个${D.usd(D.value(3))}，四个${D.usd(D.value(4))}；净多一个深球${D.usd(D.value(-1))}，两个 ${D.usd(D.value(-2))}，三个${D.usd(D.value(-3))}；打平 ${D.usd(D.value(0))}</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S07-03 课文 v1 候选.md'),
  n: 3,
  q: '观察他人的行动怎样取代了自己的信息？',
  goal: '能用抽球实验说明信息瀑布如何形成，并说出这个模型在价格可变的市场里的局限',
  desc: 'MarketPilot S07-03：前面的人怎么做，透露了他们知道什么。用两个罐子的抽球实验看信息瀑布怎样形成、为什么错的瀑布不少、为什么一个球就能推倒它，以及价格会动时跟风为什么不再划算。',
  scripts: ['data.js'],
  hero: hero(),
  credits: `  <p class="credits"><b>图片来源</b> 开场与课内各图均为原创示意。罐子的设计取自安德森与霍尔特（1997）的实验；三组球、股票值 $${D.HI} 与 $${D.LO}、价格路径都是本课的教学假设。</p>`,
  notes: `      <div><b>读图</b><i class="ball lt nb"></i>空心：浅色球<br><i class="ball dk nb"></i>实心：深色球<br><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：买<br><span class="sw" style="border-top:3px solid var(--vio)"></span>紫色：卖<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：当前这一位<br><s style="color:var(--ink3)">灰色删除线</s>：不算数</div>
      <div><b>史实与模型</b>班纳吉的餐馆、安德森与霍尔特的实验、西普里亚尼与瓜里诺的实验数字来自论文。三张图都是教学模型：三组球是事先定好的假设，股票值 $${D.HI} 与 $${D.LO} 沿用第 6 阶段第 3 课的设定，价格路径按论文的模型结构计算，不是任何真实股票的价格</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
