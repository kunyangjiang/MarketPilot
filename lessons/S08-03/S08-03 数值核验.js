// S08-03 数值核验：重算课文与图方案里的计算，并断言这些数字出现在文件里。
// 运行：node "S08-03 数值核验.js"。不联网。论文报告的数字只核对课文与转述一致，不能代替读原文。
'use strict';
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, '');
const lesson = read('S08-03 课文 v1 候选.md');
const figs = read('S08-03 图与交互方案 v1 候选.md');

let pass = 0, fail = 0;
function ok(name, cond, note) { if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); } }
const near = (a, b, eps) => Math.abs(a - b) < (eps === undefined ? 1e-9 : eps);
const inL = s => ok('课文含「' + s + '」', lesson.includes(s));
const inF = s => ok('图方案含「' + s + '」', figs.includes(s));
const n0 = x => Math.round(x).toLocaleString('en-US');
const usd = x => '$' + n0(x);

// 一、Palm 与 3Com
const palm = 95.06, ratio = 1.525, com = 81.81, comPrev = 104.13;
const implied = palm * ratio, stub = com - implied;
ok('隐含价约 $145', Math.round(implied) === 145);
ok('剩余部分约 −$63', Math.round(stub) === -63);
ok('3Com 当天下跌', com < comPrev);
ok('卖出 5%，保留 95%', 100 - 95 === 5);
for (const s of ['$95.06', '1.525', '$145', '$81.81', '$104.13', '**−$63**', '大约 5% 的股份', '约 95%', '1.5 股 Palm', '年化 35%', '147.6%']) inL(s);
for (const s of ['$95.06 × 1.525 ≈ $145', '$81.81 − $145 ≈ −$63']) inF(s);
// 期权合成价
const synth = 39.12, actual = 55.25;
ok('合成价低约 29%', Math.round((1 - synth / actual) * 100) === 29);
for (const s of ['$39.12', '$55.25', '大约 29%']) inL(s);

// 二、路径模型（课文以「你」为主角，全部为假设）
const N = 100, S0 = 100, END = 50, MM = 0.30;
function run(M, H) {
  const cash = N * S0 + M, E = cash - N * H, req = MM * N * H;
  let k = 0;
  if (E < req) k = Math.min(N, Math.ceil((req - E) / (MM * H) - 1e-9));
  const cash2 = cash - k * H, left = N - k;
  if (k < N) ok(`M=${M} H=${H} 买回后达标`, cash2 - left * H >= MM * left * H - 1e-6);
  if (k > 0 && k < N) ok(`M=${M} H=${H} 少买一股不达标`, cash2 + H - (left + 1) * H < MM * (left + 1) * H);
  const final = cash2 - left * END;
  return { k, left, final, pnl: final - M };
}
const call = M => (N * S0 + M) / (N * (1 + MM));
ok('追缴价 5,000', near(call(5000), 115.38, 0.005)); ok('追缴价 10,000', near(call(10000), 153.85, 0.005));
inL('约 $115.38'); inL('约 $153.85'); inF('约 $115.38'); inF('约 $153.85');
const expect = { 110: [0, 10000, 5000], 130: [49, 6080, 1080], 140: [77, 3070, -1930], 150: [100, 0, -5000] };
const sign = x => (x >= 0 ? '+' : '−') + usd(Math.abs(x));
for (const [H, [k, fin, pnl]] of Object.entries(expect)) {
  const r = run(5000, +H);
  ok('路径 ' + H, r.k === k && r.final === fin && r.pnl === pnl, JSON.stringify(r));
  inL(`| $${H} | ${r.k} 股 | ${usd(r.final)} | ${sign(r.pnl)} |`);
  inF(`| $5,000 | $${H} | ${r.k} | ${usd(r.final)} | ${sign(r.pnl)} |`);
  const b = run(10000, +H);
  ok('本钱 10,000 撑得过 ' + H, b.k === 0 && b.pnl === 5000);
  inF(`| $10,000 | $${H} | ${b.k} | ${usd(b.final)} | ${sign(b.pnl)} |`);
}
ok('$140 时剩 23 股', run(5000, 140).left === 23); inL('只剩 23 股');
ok('回报率 100% 与 50%', 5000 / 5000 === 1 && 5000 / 10000 === 0.5); inL('从 100% 降到 50%');
ok('防得住 150 防不住 200', call(10000) > 150 && call(10000) < 200); inL('防不住 $200');
inL('另交 $5,000'); inL('$15,000 现金');
inL('从赚一倍到赔光');

// 三、小题 2
const q = run(5000, 120);
ok('小题 2：买回 17 股', q.k === 17); ok('小题 2：最后赚 3,810', q.pnl === 3810, q.pnl);
const E = 15000 - 100 * 120, req = 0.3 * 100 * 120;
ok('权益 3,000、要求 3,600、差 600', E === 3000 && req === 3600 && req - E === 600);
ok('6 股只降 216', 6 * 120 === 720 && near(720 * 0.3, 216));
ok('16.7 股', near(600 / 0.3 / 120, 16.7, 0.05));
for (const s of ['$15,000 − $12,000 = $3,000', '$12,000 × 30% = $3,600', '$600 ÷ 30% = $2,000', '16.7 股', '17 股', '$720', '$216', '$3,810']) inL(s);
ok('83 股为剩余', 100 - q.k === 83);

// 四、借券费
const fee = (r, m) => 10000 * r * m / 12;
ok('3% 一年半 450', near(fee(0.03, 18), 450)); ok('35% 一年半 5,250', near(fee(0.35, 18), 5250));
const be = 5000 / (10000 * 0.35) * 12;
ok('约 17 个月', Math.round(be) === 17, be);
for (const s of ['等一年半要付 $450', '一年半要付 $5,250', '大约等到 17 个月']) inL(s);
for (const r of [0.03, 0.35]) inF(`| ${r * 100}% | ${usd(fee(r, 6))} | ${usd(fee(r, 12))} | ${usd(fee(r, 18))} |`);

// 五、基金赎回算例（单位：万美元）
const cap0 = 10000, short0 = 10000, fair = 5000;
const short1 = short0 * 1.2, cap1 = cap0 - (short1 - short0);
ok('涨 20% 后本金 8,000、空头 12,000', cap1 === 8000 && short1 === 12000);
ok('高估部分 5,000 → 7,000', short0 - fair === 5000 && short1 - fair === 7000);
const cap2 = cap1 - 2000, keep = cap2 / short1;
ok('赎回后本金 6,000，买回一半', cap2 === 6000 && keep === 0.5);
const gain = cap2 - fair * keep;
ok('剩余一半赚 3,500', gain === 3500);
ok('整笔 1,500；不减仓 5,000', gain - (short1 - short0) === 1500 && short0 - fair === 5000);
for (const s of ['1 亿美元', '5,000 万', '1.2 亿', '亏 2,000 万', '剩 8,000 万', '扩大到 7,000 万', '撤走 2,000 万', '只剩 6,000 万', '能赚 3,500 万', '只赚 1,500 万', '本来能赚 5,000 万']) inL(s);

// 六、论文数字的内部一致性与课文出现
ok('科技股比重超配', 16 > 14 && 29 > 17 && 31 > 21);
for (const s of ['16%、29%、31%', '14%、17%、21%', '从 16% 猛提到 29%', '从 14% 升到 17%', '比重是 31%，市场是 21%', '53 家', '0.54%', '0.40%', '约 4.5 个百分点', '约 0.3%', '不到 20% 提到约 60%', '四分之一的资产', '从 3 个月延长到 6 个月', '2.8%', '1.8%', '1.08 个百分点', '翻了两番', '第八局', '第九局']) inL(s);
for (const s of ['| 1999 年 6 月末 | 16% | 14% |', '| 1999 年 9 月末 | 29% | 17% |', '| 2000 年 3 月末 | 31% | 21% |']) inF(s);
// 回指 S08-02：40 次中 19 次未崩
ok('将近一半没崩', 19 / 40 > 0.45 && 19 / 40 < 0.5); inL('有将近一半没有崩'); inL('平均还涨了约 30%');
// v1.1 改写：展开块里的借券成本差、结尾回到 −$63、正文不再出现「这位投资者」与课号回指
inL('只差约 1 个百分点'); inL('## 那 −$63 后来怎样了');
ok('正文不再用「这位投资者」', !lesson.includes('这位投资者'));
ok('无课号式回指', !/第 ?\d+ ?阶段第|本阶段第 ?\d+ ?课/.test(lesson));
// 引语考证
ok('凯恩斯去世 53 年后', 1999 - 1946 === 53); for (const s of ['1986 年', '1999 年', '53 年']) inL(s);

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
