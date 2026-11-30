// S09-07 数值核验：重算课文与图方案里的每个计算，并断言数字确实出现在文件里。
// 运行：node "S09-07 数值核验.js"（任意目录均可）。不依赖网络。
// 河岸银行沿用 S09-01 的教学设定；甲、乙、丙沿用 S09-06 的模型（Acemoglu、Ozdaglar 与 Tahbaz-Salehi 2015 的结构，n = 3）。
// 官方文件与《伦巴第街》中的单个数字，这里只核对课文写对了（含换算与取整）；出处见《来源登记与证据核验表》。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S09-07 课文 v1 候选.md');
const figs = read('S09-07 图与交互方案 v1 候选.md');
const body = lesson.slice(lesson.indexOf('\n---') + 4);

let pass = 0, fail = 0;
function ok(name, cond, note) {
  if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); }
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));
const r2 = x => Math.round(x * 100 + 1e-9) / 100;

// ---------- 一、《伦巴第街》里的数字（换算与取整） ----------
ok('10,721,000 英镑 ≈ 1,072 万', Math.round(10721000 / 1e4) === 1072);
ok('1,260,000 英镑 = 126 万', 1260000 / 1e4 === 126);
ok('5,812,000 英镑 ≈ 581 万', Math.round(5812000 / 1e4) === 581);
ok('13,000,000 英镑 = 1,300 万', 13000000 / 1e4 === 1300);
ok('1866 − 1825 = 41', 1866 - 1825 === 41);
inL('约 1,072 万英镑', '只剩约 126 万', '581 万英镑', '1,300 万英镑', '四十一年后', '1873 年出版');

// ---------- 二、河岸银行（S09-01 设定） ----------
const cash = 1.3, secBook = 2.7, secMkt = 0.88, loanBook = 6.0, loanFire = 0.85, dep = 9.0, eq = 1.0;
ok('S09-01 资产合计 = 负债 + 权益', near(cash + secBook + loanBook, dep + eq));
const eqMkt = cash + secBook * secMkt + loanBook - dep;           // 0.676
const eqFire = cash + secBook * secMkt + loanBook * loanFire - dep; // −0.224
ok('按市价权益 0.676', near(eqMkt, 0.676)); ok('甩卖权益 −0.224', near(eqFire, -0.224));
inL('是 1.00 亿美元', '是 0.68 亿', '是 −0.22 亿');
const need = dep - cash;
ok('全部提款要借 7.7', near(need, 7.7));
inL('还差 7.7 亿');
const capA = secBook * secMkt + loanBook * loanFire;   // 7.476
const capB = secBook * secMkt + loanBook * 0.9;        // 7.776
const capC = secBook * 1.0 + loanBook * 0.9;           // 8.1
ok('估价一 2.376 + 5.1 = 7.476', near(capA, 7.476) && near(secBook * secMkt, 2.376) && near(loanBook * loanFire, 5.1));
ok('估价二 2.376 + 5.4 = 7.776', near(capB, 7.776) && near(loanBook * 0.9, 5.4));
ok('估价三 2.7 + 5.4 = 8.1', near(capC, 8.1));
ok('小题 2：差约 0.22（0.224）', near(need - capA, 0.224) && near(need - capA, -eqFire));
ok('估价二够付', capB >= need); ok('估价二多出 0.076', near(capB - need, 0.076));
inL('证券按市价 2.376 亿，贷款按急售价 5.1 亿', '2.376 + 5.1 = 7.476 亿', '比 7.7 亿少约 0.22 亿', '5.4 亿', '合计 7.776 亿，够付 7.7 亿');
ok('小题 2 答案为 B', /\*\*答案：\*\* B。2\.376 \+ 5\.1/.test(lesson));
// 90% 时连小气的出借人也借得够
ok('90% 要借 6.8 ≤ 7.476', near(dep * 0.9 - cash, 6.8) && dep * 0.9 - cash <= capA);
inL('提款到 90%，连小气的出借人也借得够');
// 罚息
const extra = 7.7 * 0.02 * 3 / 12;
ok('罚息 7.7 × 2% × 3/12 = 0.0385 ≈ 0.04', near(extra, 0.0385) && r2(extra) === 0.04);
ok('扣罚息后按市价权益 ≈ 0.64', r2(eqMkt - extra) === 0.64);
inL('7.7 × 2% × 3/12 ≈ 0.04 亿', '从 0.68 亿降到约 0.64 亿');
// 图 2 状态表：逐格
{
  const caps = [capA, capB, capC];
  const rows = [[0.4, '40%（2.3）'], [0.6, '60%（4.1）'], [0.8, '80%（5.9）'], [0.9, '90%（6.8）'], [1.0, '100%（7.7）']];
  for (const [w, label] of rows) {
    const n = r2(dep * w - cash);
    ok('图 2 行标签 ' + label, label.includes('（' + n + '）'));
    const line = figs.split('\n').find(l => l.startsWith('| ' + label));
    ok('图 2 有一行 ' + label, !!line);
    if (!line) continue;
    const cells = line.split('|').slice(2, 5).map(s => s.trim());
    caps.forEach((c, k) => {
      const expect = dep * w - cash <= c + 1e-12 ? '付得清，0.68' : '差 ' + (Math.round((dep * w - cash - c) * 1000) / 1000) + '，−0.22';
      ok('图 2 ' + label + ' 第 ' + (k + 1) + ' 列', cells[k] === expect, cells[k] + ' ≠ ' + expect);
    });
  }
  inF('合计 7.476', '合计 7.776', '合计 8.1', '1.3 + 2.376 + 5.1 − 9.0 = −0.224');
}
inL('证券 2.376 / 2.376 / 2.7 亿、贷款 5.1 / 5.4 / 5.4 亿');

// ---------- 三、甲、乙、丙（S09-06 模型，完全连接，外部优先） ----------
const a = 12, v = 10, y = 9, N = ['甲', '乙', '丙'];
const COMP = [[0, y / 2, y / 2], [y / 2, 0, y / 2], [y / 2, y / 2, 0]];
function solve(Y, z, start = 'full') {
  const n = z.length, out = Y.map(r => r.reduce((s, x) => s + x, 0));
  let x = Y.map(r => r.map(e => start === 'full' ? e : 0));
  for (let it = 0; it < 20000; it++) {
    let diff = 0; const nx = Y.map(r => r.map(() => 0));
    for (let i = 0; i < n; i++) {
      let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
      const res = z[i] + inflow;
      const ratio = out[i] > 0 ? Math.min(1, Math.max(0, res - v) / out[i]) : 1;
      for (let j = 0; j < n; j++) { nx[i][j] = Y[i][j] * ratio; diff = Math.max(diff, Math.abs(nx[i][j] - x[i][j])); }
    }
    x = nx; if (diff < 1e-14) break;
  }
  const rep = [];
  for (let i = 0; i < n; i++) {
    let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
    const res = z[i] + inflow, owe = v + out[i];
    rep.push({ inflow, res, outside: Math.min(v, Math.max(0, res)), left: res - owe, def: res < owe - 1e-9 });
  }
  return { x, rep, d: rep.filter(r => r.def).length, who: rep.map((r, i) => r.def ? N[i] : '').join('') || '无',
           loss: rep.reduce((s, r) => s + v - r.outside, 0) };
}
const withG = (G, start) => solve(COMP, [a - 7 + G, a, a], start);
ok('缓冲 12 + 9 − 10 − 9 = 2', a + y - v - y === 2);
inL('每家的缓冲是 2', '甲的投资只收回 5，少了 7', '整个体系实际上只差 1');
{
  const r = withG(0);
  ok('G=0：三家违约', r.d === 3); ok('G=0：外部少拿 1', near(r.loss, 1));
  ok('G=0：甲付同业 0', near(r.x[0][1] + r.x[0][2], 0)); ok('G=0：乙还出 4', near(r.x[1][0] + r.x[1][2], 4));
  ok('G=0：从零付款出发同一结果', near(withG(0, 'zero').loss, 1) && withG(0, 'zero').d === 3);
}
{
  const r = withG(1);
  ok('G=1：只有甲违约', r.who === '甲'); ok('G=1：甲还乙丙各 2.5', near(r.x[0][1], 2.5) && near(r.x[0][2], 2.5));
  ok('G=1：乙收 19、正好付清', near(r.rep[1].res, 19) && near(r.rep[1].left, 0));
  ok('G=1：外部一分不少', near(r.loss, 0));
  ok('G=1：甲 5 + 1 + 9 = 15', near(r.rep[0].res, 15));
  // 最小性：G 略小于 1，乙丙违约
  ok('G=0.99：乙丙违约', withG(0.99).d === 3);
  // 9 − 4 = 5；14 − 10 = 4
  ok('甲至少要还出 9 − 4 = 5', 9 - 2 * 2 === 5); ok('甲 5 + 9 = 14，付完外部剩 4', 5 + 9 - v === 4);
  inL('9 − 4 = 5 的同业欠款，每家 2.5', '共 14，付完外部 10 只剩 4，差 1', '注入 1，甲能还出 5');
  ok('小题 3 答案为 B', /\*\*答案：\*\* B。乙和丙的缓冲各是 2/.test(lesson));
}
{
  const r = withG(3);
  ok('G=3：只有甲违约', r.who === '甲'); ok('G=3：甲还各 3.5', near(r.x[0][1], 3.5)); ok('G=3：乙丙剩 1', near(r.rep[1].left, 1) && near(r.rep[2].left, 1));
}
{
  const r = withG(5);
  ok('G=5：无人违约', r.d === 0); ok('G=5：乙丙缓冲原封不动 2', near(r.rep[1].left, 2) && near(r.rep[2].left, 2));
  ok('G=5：甲正好付清', near(r.rep[0].left, 0));
  // 借：明天甲无资产，出借人收回 0
  const tomorrowAssets = r.rep[0].left;           // 付清今天之后甲剩下的
  ok('借 5：明天甲能还 0，出借人少 5', near(5 - Math.min(5, tomorrowAssets), 5));
}
// 图 3 状态表
{
  const expect = { 0: ['三家', '0', '0（且各自违约）', '1', '0', '0'], 1: ['甲', '2.5', '0', '0', '1', '1'], 3: ['甲', '3.5', '1', '0', '3', '3'], 5: ['无', '4.5', '2', '0', '5', '5（甲明天违约于这笔借款）'] };
  for (const G of [0, 1, 3, 5]) {
    const line = figs.split('\n').find(l => l.startsWith('| ' + G + ' |'));
    ok('图 3 有 G=' + G + ' 一行', !!line); if (!line) continue;
    const cells = line.split('|').slice(2, 8).map(s => s.trim());
    const r = withG(G);
    const who = r.d === 3 ? '三家' : r.d === 0 ? '无' : r.who;
    ok('图 3 G=' + G + ' 违约', cells[0] === who && who === expect[G][0]);
    ok('图 3 G=' + G + ' 甲还各', near(+cells[1], r.x[0][1]));
    ok('图 3 G=' + G + ' 外部少拿', near(+cells[3], r.loss));
    ok('图 3 G=' + G + ' 送/借', cells[4] === String(G) && cells[5].startsWith(String(G)));
    if (G > 0) ok('图 3 G=' + G + ' 缓冲', near(+cells[2], r.rep[1].left));
    ok('图 3 G=' + G + ' 整行', JSON.stringify(cells) === JSON.stringify(expect[G]), cells.join(' / '));
  }
  inF('甲有 5 + 1 + 9 = 15', '乙有 12 + 4.5 + 2.5 = 19');
}
inL('外部债权人少拿 1', '出钱的人少了 1', '出钱的人少了 5');

// ---------- 四、官方文件里的单个数字 ----------
// 2008
inL('0.25 个百分点', '1 个百分点', '2007 年 12 月 12 日', '2008 年 3 月 16 日', '2010 年 2 月 1 日', '2010 年 3 月 8 日', '从 30 天延长到 90 天');
inL('最多 850 亿美元', '8.5 个百分点', '79.9%');
ok('850 基点 = 8.5 个百分点', 850 / 100 === 8.5);
inL('最多 500 亿美元', '2009 年 9 月 18 日', '约 12 亿美元');
inL('7,000 亿美元', '最多 2,500 亿美元', '风险加权资产的 1%', '250 亿美元或风险加权资产的 3%', '前五年每年 5%，之后 9%');
inL('2009 年 6 月 30 日', '2012 年 6 月 30 日', '到 2009 年底', '0.75 个百分点', '0.1 个百分点');
ok('75 基点 = 0.75 个百分点，10 基点 = 0.1', 75 / 100 === 0.75 && 10 / 100 === 0.1);
// 2023
inL('三分之二', '3 月 13 日', '约 163 亿美元', '约 114 家', '50 亿美元', '250 亿美元为它提供信用保护', '加 0.1 个百分点');
// 中国对照
inL('第二十八条', '第三十条第一款', '第三十二条', '第三十条第二款', '不得超过一年');

// ---------- 五、结构与用词 ----------
const quizzes = (body.match(/> \*\*【小题 \d+】\*\*/g) || []).length;
ok('小题 4 道', quizzes === 4, String(quizzes));
const figN = [...new Set((body.match(/【图 (\d+)】/g) || []))].length;
ok('图 3 张', figN === 3, String(figN));
ok('章节 9 个', (body.match(/^## /gm) || []).length === 9);
ok('展开 3 个', (body.match(/【展开】/g) || []).length === 3);
ok('中国对照 1 个', (body.match(/【中国对照】/g) || []).length === 1);
ok('不出现「北岭银行」与「轧空」', !/北岭银行|轧空/.test(body));
// v1.1：「系统性风险」只指金融体系的风险；分散投资那边只叫「市场风险」，正文不再拿两者对比
ok('「系统性风险」首次出现带 systemic risk', body.slice(body.indexOf('系统性风险'), body.indexOf('系统性风险') + 40).includes('systemic risk'));
ok('正文不出现 systematic risk', !/systematic/.test(body));
ok('正文不出现「那一课」', !/那一课/.test(body.split('### 参考来源')[0]));
// v1.1：资本购买计划与临时流动性担保计划的比例、费率只在【展开】里
{
  const main = body.split('\n').filter(l => !l.startsWith('>')).join('\n');
  ['2,500 亿', '风险加权资产', '之后 9%', '0.75 个百分点', '2012 年 6 月 30 日'].forEach(t => ok('「' + t + '」不在正文主线', !main.includes(t)));
  const pts = body.slice(body.indexOf('### 本课要点'), body.indexOf('### 参考来源'));
  ok('要点不抄 7.476 / 7.776 / 0.64 / 163', !/7\.476|7\.776|0\.64|163/.test(pts));
}
ok('正文不出现课号式回指', !/本阶段第|第 ?\d+ ?阶段第|S0\d-\d\d/.test(body.split('### 参考来源')[0]));
ok('「道德风险」不在正文展开定义', !/\*\*道德风险\*\*/.test(body));
ok('小题都有提示与答案', (body.match(/\*\*提示：\*\*/g) || []).length === 4 && (body.match(/\*\*答案：\*\*/g) || []).length === 4);

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
