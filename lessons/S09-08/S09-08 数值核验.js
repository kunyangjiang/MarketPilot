// S09-08 数值核验：重算课文与图方案里的每个计算，并断言数字确实出现在文件里。
// 运行：node "S09-08 数值核验.js"（任意目录均可）。不依赖网络。
// 甲、乙、丙沿用 S09-06 的模型（Acemoglu、Ozdaglar 与 Tahbaz-Salehi 2015 的结构，n = 3，完全连接，外部债务优先）；
// 河岸银行沿用 S09-01 的表。官方文件与论文里的单个数字，这里只核对课文写对了（含换算与取整）；出处见《来源登记与证据核验表》。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S09-08 课文 v1 候选.md');
const figs = read('S09-08 图与交互方案 v1 候选.md');
const body = lesson.slice(lesson.indexOf('\n---') + 4);

let pass = 0, fail = 0;
function ok(name, cond, note) {
  if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); }
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));

// ---------- 一、甲乙丙支付均衡 ----------
const a = 12, y = 9, N = ['甲', '乙', '丙'];
const COMP = [[0, y / 2, y / 2], [y / 2, 0, y / 2], [y / 2, y / 2, 0]];
function solve(v, z, start = 'full') {
  const n = 3, out = COMP.map(r => r.reduce((s, x) => s + x, 0));
  let x = COMP.map(r => r.map(e => start === 'full' ? e : 0));
  for (let it = 0; it < 20000; it++) {
    let diff = 0; const nx = COMP.map(r => r.map(() => 0));
    for (let i = 0; i < n; i++) {
      let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
      const ratio = Math.min(1, Math.max(0, z[i] + inflow - v) / out[i]);
      for (let j = 0; j < n; j++) { nx[i][j] = COMP[i][j] * ratio; diff = Math.max(diff, Math.abs(nx[i][j] - x[i][j])); }
    }
    x = nx; if (diff < 1e-14) break;
  }
  const rep = [];
  for (let i = 0; i < n; i++) {
    let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
    const res = z[i] + inflow;
    rep.push({ res, left: res - v - out[i], def: res < v + out[i] - 1e-9, ext: Math.min(v, Math.max(0, res)), paidOut: x[i].reduce((s, e) => s + e, 0) });
  }
  return { x, rep, d: rep.filter(r => r.def).length, extLoss: rep.reduce((s, r) => s + v - r.ext, 0) };
}
// 老板所得（有限责任）：甲收入 z，其余两家照常付款时
const owner = (z, v) => Math.max(0, z + y - v - y);

// 缓冲 2：原模型
ok('缓冲 12 + 9 − 10 − 9 = 2', a + y - 10 - y === 2);
ok('好年景老板 15 + 9 − 10 − 9 = 5', owner(15, 10) === 5);
inL('15 + 9 − 10 − 9 = 5', '缓冲是 2', '平均下来是 10，比稳的少 2');
ok('险的平均 10', (15 + 5) / 2 === 10 && 12 - 10 === 2);
const riskyNoPrice = b => b < 7 ? (3 + b) / 2 : ((15 - (12 - b)) + (5 - (12 - b))) / 2;
const riskyPriced = b => b < 7 ? (3 + b - (7 - b)) / 2 : riskyNoPrice(b);
ok('缓冲 2：险的对老板 2.5，比稳的多 0.5', riskyNoPrice(2) === 2.5 && riskyNoPrice(2) - 2 === 0.5);
inL('险的方案对老板值 2.5，比稳的多 0.5');
{
  const r = solve(10, [5, 12, 12]);
  ok('坏年景（缓冲 2）：三家违约', r.d === 3);
  ok('坏年景：外部少拿 1', near(r.extLoss, 1));
  ok('坏年景：乙、丙缓冲用光', near(Math.max(0, r.rep[1].left), 0) && near(Math.max(0, r.rep[2].left), 0));
  ok('坏年景：别人分担 2 + 2 + 1 = 5 = 7 − 2', near(2 + 2 + r.extLoss, 5));
  ok('从零付款出发同一结果', solve(10, [5, 12, 12], 'zero').d === 3 && near(solve(10, [5, 12, 12], 'zero').extLoss, 1));
  ok('乙、丙各还出 4', near(r.rep[1].paidOut, 4) && near(r.rep[2].paidOut, 4));
}
inL('剩下的 5 落到别人身上', '乙和丙的缓冲各用光 2，甲的外部债权人少拿 1');
// 平均分担
ok('别人平均分担 2.5；乙丙每家 1，外部 0.5', near(5 / 2, 2.5) && near(2 / 2, 1) && near(1 / 2, 0.5));
ok('社会少 2 = 别人 2.5 − 老板多 0.5', near(2.5 - 0.5, 2));
inL('差出来的 2.5 由谁出', '每家每年替甲的选择付 1，外部债权人付 0.5');
// 要价
ok('要价：好年景多付 5，老板剩 0', near(2.5 / 0.5, 5) && owner(15, 10) - 5 === 0 && riskyPriced(2) === 0);
inL('好年景多付 5', '5 − 5 = 0');
// 救助预期
inL('平均每年要拿出 2.5');
ok('救助成本平均 2.5', near(0.5 * 5, 2.5));

// 缓冲 b
ok('小题 2：b = (3 + b) ÷ 2 解得 3', near(3, (3 + 3) / 2) && riskyNoPrice(2.99) > 2.99 && riskyNoPrice(3.01) < 3.01);
ok('缓冲 4：险的 3.5，比稳的少 0.5', riskyNoPrice(4) === 3.5 && 4 - 3.5 === 0.5);
ok('小题 2 答案为 B', /\*\*答案：\*\* B。b = \(3 \+ b\) ÷ 2/.test(lesson));
inL('15 − (12 − b) = 3 + b', '(3 + b) ÷ 2', '缓冲 2 时，险的方案值 2.5', '缓冲 4 时，险的值 3.5');
ok('要价时险的值 b − 2 < b（任何缓冲都选稳的）', [2, 3, 4, 7].every(b => riskyPriced(b) === b - 2 && riskyPriced(b) < b));
{
  const r = solve(9, [5, 12, 12]);
  ok('缓冲 3 坏年景：只有甲违约', r.d === 1 && r.rep[0].def);
  ok('缓冲 3：甲还同业 5，乙丙各少收 2', near(r.rep[0].paidOut, 5) && near(4.5 - r.x[0][1], 2));
  ok('缓冲 3：乙丙各剩 1', near(r.rep[1].left, 1) && near(r.rep[2].left, 1));
  ok('7 − 3 = 4', 7 - 3 === 4);
  inL('窟窿 7 先吞掉 3，剩下 4，乙和丙各少收 2', '三家违约变成了一家');
}
// 图 1 状态表：逐格
{
  const choose = (s, r) => s > r + 1e-12 ? '稳的' : r > s + 1e-12 ? '险的' : '一样';
  for (const b of [2, 3, 4, 7]) {
    const line = figs.split('\n').find(l => l.startsWith('| ' + b + ' |'));
    ok('图 1 有 b=' + b + ' 一行', !!line); if (!line) continue;
    const c = line.split('|').slice(2, 9).map(s => s.trim());
    const r = solve(12 - b, [5, 12, 12]);
    const others = (b - Math.max(0, r.rep[1].left)) + (b - Math.max(0, r.rep[2].left)) + r.extLoss;
    const expect = [String(b), String(riskyNoPrice(b)), String(riskyPriced(b)), choose(b, riskyNoPrice(b)), choose(b, riskyPriced(b)), String(r.d), String(Math.round(others * 1e6) / 1e6)];
    ok('图 1 b=' + b + ' 整行', JSON.stringify(c) === JSON.stringify(expect), c.join(' / ') + ' ≠ ' + expect.join(' / '));
    ok('图 1 b=' + b + ' 别人分担 = 7 − b', near(others, 7 - b));
  }
  inF('甲有 5 + 9 = 14，付外部 9，同业还 5', '甲 5 + 9 − 5 − 9 = 0', 'b − 2', '(3 + b) ÷ 2');
}

// ---------- 二、河岸银行流动性覆盖率 ----------
const cash = 1.2 + 0.1, sec = 2.7 * 0.88, dep = 9.0;
const hqla = cash + sec;
ok('HQLA 1.3 + 2.376 = 3.676', near(hqla, 3.676) && near(sec, 2.376));
inL('准备金与金库现金 1.3 亿，国债按市价 2.376 亿，高质量流动性资产合计 3.676 亿');
const out1 = 6.0 * 0.05 + 1.5 * 0.10 + 1.5 * 0.40;
ok('构成一 6.0 + 1.5 + 1.5 = 9.0', near(6.0 + 1.5 + 1.5, dep));
ok('构成一流出 1.05', near(out1, 1.05)); ok('构成一覆盖率约 350%', Math.round(hqla / out1 * 100) === 350);
inL('6.0 × 5% + 1.5 × 10% + 1.5 × 40% = 1.05 亿', '覆盖率约 350%');
const out2 = 0.5 * 0.05 + 8.5 * 0.40;
ok('构成二 0.5 + 8.5 = 9.0', near(0.5 + 8.5, dep));
ok('构成二流出 3.425', near(out2, 3.425)); ok('构成二覆盖率约 107%', Math.round(hqla / out2 * 100) === 107);
inL('0.025 + 3.4 = 3.425 亿', '3.676 ÷ 3.425 ≈ 107%');
ok('两天 85% = 7.65；差 3.974 ≈ 3.97', near(dep * 0.85, 7.65) && near(dep * 0.85 - hqla, 3.974) && Math.round((dep * 0.85 - hqla) * 100) / 100 === 3.97);
inL('9.0 × 85% = 7.65 亿，比 3.676 亿多约 3.97 亿');
ok('小题 3 答案为 B', /\*\*答案：\*\* B。流出 0\.025/.test(lesson));
ok('一天四分之一 2.25 < 3.676', near(dep * 0.25, 2.25) && dep * 0.25 < hqla);
inF('0.30 + 0.15 + 0.60 = 1.05', '0.025 + 3.4 = 3.425', '9.0 × 25% = 2.25', '比 3.676 多 3.974', '差 3.974');
// 小题 3 题干：85% 是一天实际流出加次日预计流出（v1.1 改写修正）
ok('小题 3 题干写明实际加预计', lesson.includes('一天的实际流出加上次日的预计流出，合计达到存款的 85%') && !lesson.includes('两天之内要付出'));
inF('实际加次日预计 85%');
ok('图方案不再写「两天取走 85%」', !figs.includes('两天取走 85%'));

// ---------- 三、大额敞口 ----------
ok('25% × 缓冲 2 = 0.5', near(0.25 * 2, 0.5)); ok('0.5 < 2，乙吞得下', 0.5 < 2);
ok('环形 9、完全连接 4.5 都超过 0.5', 9 > 0.5 && 4.5 > 0.5);
inL('它借给甲的钱最多 0.5', '一级资本的 25%', '上限是 15%', '达到 10% 就要向监管者报告');

// ---------- 四、官方文件与论文里的单个数字 ----------
inL('4.5%', '一级资本和全部资本另有 6% 和 8% 的下限', '2.5% 的留存缓冲', '1% 到 2.5%', '3.5% 的空组', '最低要求是 3%');
inL('在 3% 之外再留 2%', '6% 才算资本充足', '但最多 1%', '不超过 4%', '2026 年 4 月 1 日', '2026 年 1 月 1 日', '2025 年 11 月 25 日');
ok('子公司总要求 3% + 最多 1% = 不超过 4%', 3 + 1 === 4);
inL('30 天流走 5%；不那么稳定的零售存款至少 10%', '无担保存款，40%', '30 天');
inL('2018 年起');
inL('102% 上下', '约差 9%', '约差 17%', '12%');
inL('36 亿美元', '45 亿美元贷款', '10 万美元', '45 亿美元坏账', '10 亿美元资本', '近 2,300 家', '其中 66 家', '另有 113 家', '11 家银行', '13 次');
inL('约 0.28 个百分点', '超过 1.2 个百分点', '约 200 亿美元', '超过 1,000 亿美元', '约 700 亿美元', '约 3,000 亿美元', '约 163 亿美元');
ok('28 基点 = 0.28 个百分点；120 基点 = 1.2', 28 / 100 === 0.28 && 120 / 100 === 1.2);
ok('$20bn = 200 亿；$100bn = 1,000 亿；$70bn = 700 亿；$300bn = 3,000 亿', 20e9 / 1e8 === 200 && 100e9 / 1e8 === 1000 && 70e9 / 1e8 === 700 && 300e9 / 1e8 === 3000);
// 中国对照
inL('0.25%、0.5%、0.75%、1% 和 1.5%', '第四条', '第六条', '第十条', '附加资本要求的 50%', '不得低于 5%', '第二十六条', '不得低于 4%', '第三十条', '2021 年 9 月 30 日', '12 月 1 日起施行', '2024 年 1 月 1 日');
ok('中国附加杠杆比例与巴塞尔相同（都是一半）', 0.5 === 0.5);

// ---------- 五、结构与用词 ----------
const quizzes = (body.match(/> \*\*【小题 \d+】\*\*/g) || []).length;
ok('小题 3 道', quizzes === 3, String(quizzes));
ok('小题都有提示与答案', (body.match(/\*\*提示：\*\*/g) || []).length === 3 && (body.match(/\*\*答案：\*\*/g) || []).length === 3);
const figN = [...new Set((body.match(/【图 (\d+)】/g) || []))].length;
ok('图 2 张', figN === 2, String(figN));
ok('章节 10 个', (body.match(/^## /gm) || []).length === 10, String((body.match(/^## /gm) || []).length));
ok('展开 2 个', (body.match(/【展开】/g) || []).length === 2);
ok('中国对照 1 个', (body.match(/【中国对照】/g) || []).length === 1);
ok('不出现「北岭银行」与「轧空」', !/北岭银行|轧空/.test(body));
ok('正文不出现课号式回指', !/本阶段第|第 ?\d+ ?阶段第|S0\d-\d\d/.test(body.split('### 参考来源')[0]));
ok('「道德风险」不再加粗或加英文（S09-02 已点名）', !/\*\*道德风险\*\*/.test(body) && !/道德风险（moral hazard）/.test(body));
ok('「系统性风险」若出现不再加英文', !/系统性风险（systemic/.test(body));
ok('不重复《存款保险条例》与《人民银行法》', !/存款保险条例|人民银行法/.test(body));

{
  const kp = lesson.split('### 本课要点')[1].split('### 参考来源')[0];
  ok('要点 4 条', (kp.match(/^- /gm) || []).length === 4);
  ok('要点不重抄数字', !/\d/.test(kp));
}
console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
