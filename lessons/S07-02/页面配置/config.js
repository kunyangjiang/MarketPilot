// S07-02 课程页配置：课文之外的部分（开场版面、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S07-02/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S07-02', 'data.js'), 'utf8'), box);
const D = box.window.S0702Data, f1 = D.f1;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* 图 1 的层级表（表格视图） */
const LV = [['第 0 层', '不考虑别人', '约 ' + f1(D.LEVELS[0])], ['第 1 层', '第 0 层', '约 ' + f1(D.LEVELS[1])], ['第 2 层', '第 1 层', '约 ' + f1(D.LEVELS[2])], ['第 3 层', '第 2 层', '约 ' + f1(D.LEVELS[3])], ['第 4 层', '第 3 层', '约 ' + f1(D.LEVELS[4])], ['第 5 层', '第 4 层', '约 ' + f1(D.LEVELS[5])], ['一直推下去', '每个人都推到底', '0']];
const payTable = pg => `<table class="bs"><caption>${pg.tab}（每格前一个数是你的收益，后一个是对方的）</caption><thead><tr><th>你 \\ 对方</th>${pg.cols.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${pg.rows.map((rw, r) => `<tr><th>${rw}</th>${pg.cols.map((c, k) => { const eq = D.analyse(pg, r, k).eq; return `<td class="n${eq ? ' eq' : ''}">${pg.pay[r][k][0]}，${pg.pay[r][k][1]}${eq ? ' · 均衡' : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table>`;

function fig3(id, pageIdx) {
  const lab = id === 'fig3' ? '图 3' : '图 3（续）';
  const pg = D.PAGES[pageIdx];
  return `<figure class="pf f3fig" id="${id}" data-page="${pageIdx}" aria-labelledby="${id}-t">
  <figcaption class="pf-hd"><span class="flab">${lab}</span><span id="${id}-t">两张收益表：<span class="f3-tm">${pg.tab}</span></span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">点表里的任何一格，问自己：对方不动，我单独改，会更好吗</p>
  <div class="ctl"><span class="seg" role="group" aria-label="看哪一张表">${D.PAGES.map((p, i) => `<button type="button" data-pg="${i}" aria-pressed="${i === pageIdx}">${p.tab}</button>`).join('')}</span></div>
  <div class="pf-stage f3s">
    ${D.PAGES.map((p, i) => `<div class="f3-pg" data-pg="${i}"${i === pageIdx ? '' : ' hidden'}><p class="f3-ph">${p.tab}</p><div class="f3-grid" role="group" aria-label="${p.tab}的收益表"></div><div class="f3-q" aria-live="polite"></div><p class="f3-fin" hidden>${p.final}</p><div class="f3-bar"><button type="button" data-a="all">显示全部均衡</button><button type="button" data-a="reset">清除</button></div><p class="pf-note">${p.foot}</p></div>`).join('\n    ')}
  </div>
  <details class="tbl"><summary>表格：两张收益表</summary><div class="tblw">${D.PAGES.map(payTable).join('')}</div></details>
</figure>`;
}

module.exports = {
  md: path.join(__dirname, '..', 'S07-02 课文 v1 候选.md'),
  n: 2,
  q: '当回报取决于他人的选择时，决策逻辑怎样改变？',
  goal: '能用凯恩斯的选美比赛说明策略依赖，并解释同样的基本面为什么可能对应不止一种结果',
  desc: 'MarketPilot S07-02：凯恩斯的选美比赛与「猜平均数的三分之二」，推理层级与均衡，实验室里的人只猜一两层，协调博弈与多重均衡，以及一个可能自己干涸的市场模型。',
  scripts: ['data.js'],
  hero: `    <figure class="h72 card" aria-labelledby="h72-cap">
      <p class="h72-k" id="h72-cap">先玩一局</p>
      <p class="h72-rule">每人在纸上写一个 0 到 100 的数<br>目标数 = 所有数的平均数 × <b>2/3</b></p>
      <p class="h72-win">离目标最近的人，赢</p>
      <p class="h72-q" aria-hidden="true">你写<span class="blank">　　　</span>？</p>
      <p class="h72-src">凯恩斯选美比赛的数字版本 · 答案取决于别人写什么</p>
    </figure>`,
  credits: `  <p class="credits">开场与课内各图均为原创示意；图 2 只用论文报告的统计量；图 3 的收益表是教学假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>实线：事实、计算结果<br><span class="sw" style="border-top:3px dashed var(--vio)"></span>紫色虚线：实验的结果、均衡<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步<br><span class="sw" style="background:var(--ink);height:12px;width:12px"></span>三角：你的数</div>
      <div><b>史实与模型</b>图 1 的层级是计算；第 7 步和图 2 是内格尔 1995 年实验里报告的平均数，不是价格或指数。图 3 的收益表是教学假设，数字仿照马勒布 2014 年模型例子的价格，真实模型里有大量参与者</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">猜平均数的三分之二</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">先写下你的数，再一层层看推理；不填也可以直接往下看</p>
  <form class="f1-in" id="fig1-form" novalidate>
    <label for="fig1-x">你写的数（0 到 100）</label>
    <input id="fig1-x" type="text" inputmode="decimal" autocomplete="off" aria-describedby="fig1-msg">
    <button type="submit" class="pri">交出这个数</button>
    <button type="button" id="fig1-clr" hidden>改一个数</button>
  </form>
  <p class="f1-msg" id="fig1-msg" role="status"></p>
  <div class="pf-stage f1n2">
    <svg class="f1w" id="fig1-w" viewBox="0 0 640 190" aria-hidden="true"></svg>
    <svg class="f1s" id="fig1-s" viewBox="0 0 340 200" aria-hidden="true"></svg>
    <p class="f1-dist" id="fig1-d" hidden></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">层级：第 n 层写 50 ×（2/3）的 n 次方；实验：内格尔 1995 年，目标数为平均数的三分之二的四场，第一轮</p>
  <details class="tbl"><summary>表格：推理层级</summary><div class="tblw">
    <table class="bs"><thead><tr><th>推理层级</th><th>你认为别人在</th><th>你写的数</th></tr></thead><tbody>
${LV.map(r => `      <tr><td>${r[0]}</td><td>${r[1]}</td><td class="n">${r[2]}</td></tr>`).join('\n')}
    </tbody></table>
    <p class="pf-note">真实实验的第一轮：平均 ${D.EXP.mean}，中位数 ${D.EXP.median}，目标数约 ${f1(D.EXP.target)}</p>
  </div></details>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">四个房间，四轮下来</span><span class="kind">真实数据 · 论文统计</span></figcaption>
  <p class="pf-desc">每轮所有人写的数的平均数；目标数 = 平均数 × 2/3</p>
  <div class="pf-stage f2r">
    <svg class="f2w" id="fig2-w" viewBox="0 0 640 300" aria-hidden="true"></svg>
    <svg class="f2s" id="fig2-s" viewBox="0 0 340 300" aria-hidden="true"></svg>
    <p class="f2-hl" id="fig2-hl" hidden>四轮下来都在往 0 走，但没有一场走到 0</p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">数字取自内格尔 1995 年论文的表 1（目标数为平均数的三分之二的四场）；实验参与者多是学生，奖金不大，和真实市场相去甚远</p>
  <details class="tbl"><summary>表格：每轮的平均数</summary><div class="tblw">
    <table class="bs"><thead><tr><th>场次</th><th>第 1 轮</th><th>第 2 轮</th><th>第 3 轮</th><th>第 4 轮</th></tr></thead><tbody>
${D.ROOMS.map(r => `      <tr><td>${r.name}</td>${r.v.map(v => `<td class="n">${v.toFixed(1)}</td>`).join('')}</tr>`).join('\n')}
    </tbody></table>
  </div></details>
</figure>`,
    3: fig3('fig3', 0),
    '3b': fig3('fig3b', 1)
  }
};
