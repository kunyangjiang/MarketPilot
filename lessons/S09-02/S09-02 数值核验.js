// S09-02 数值核验：重算课文与图方案里的每个数字，并断言它们确实出现在文件里。
// 运行：node "S09-02 数值核验.js"。不依赖网络。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S09-02 课文 v1 候选.md');
const figs = read('S09-02 图与交互方案 v1 候选.md');

let pass = 0, fail = 0;
function ok(name, cond, note) { if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); } }
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
const inL = (s, name) => ok('课文含「' + s + '」' + (name ? '：' + name : ''), lesson.includes(s));
const inF = (s, name) => ok('图方案含「' + s + '」' + (name ? '：' + name : ''), figs.includes(s));
const usd = x => '$' + Math.round(x).toLocaleString('en-US');

// ---------- 一、模型（全部为本课假设；结构参照 Diamond–Dybvig 1983 的教学改编） ----------
const D = 100;            // 储户数
const P = 1000;           // 每人存款，也是提前取的金额
const DEP = D * P;        // 存款合计
const CASH = 20000, LOAN = 80000;
const S = 0.75;           // 提前卖贷款的折价（七五折）
const G0 = 1.125;         // 贷款到期价值 / 面值
const FORCED = 20;        // 本周必定来取的储户
const PAT = D - FORCED;   // 不急的储户

ok('资产 = 负债', CASH + LOAN === DEP);
inL('$20,000'); inL('$80,000'); inL('$100,000');
ok('贷款到期 90,000', near(LOAN * G0, 90000)); inL('$90,000'); inL('12.5%');
ok('提前卖：80,000 → 60,000', near(LOAN * S, 60000)); inL('$60,000'); inL('七五折');
ok('提前变现总计 80,000 < 存款 100,000', near(CASH + LOAN * S, 80000) && CASH + LOAN * S < DEP);
ok('到期价值 110,000 > 存款（偿付没问题）', near(CASH + LOAN * G0, 110000) && CASH + LOAN * G0 > DEP);
ok('20 人取走 20,000 = 现金', FORCED * P === CASH);
ok('平静一周留下的人每人 1,125', near(LOAN * G0 / PAT, 1125)); inL('$1,125');
inL('$90,000 ÷ 80 = $1,125');

// 留下的人拿多少：n 为本周取走的总人数（含 20 位必取者），n ∈ [20, 80]
function waitPay(n, g = G0) {
  if (n <= FORCED) return g * LOAN / PAT;
  const need = n * P - CASH;              // 超出现金的部分
  const face = need / S;                  // 要卖出的贷款面值
  const left = LOAN - face;
  if (left <= 1e-9) return 0;
  return g * left / (D - n);
}
// 取的人拿多少（先到先得；期望，位置随机）
const runPay = n => (n <= 80 ? P : P * 80 / n);

// n = 50 演算
{
  const need = 50 * P - CASH, face = need / S, left = LOAN - face;
  ok('n=50：还差 30,000', need === 30000); ok('n=50：卖出面值 40,000', near(face, 40000));
  ok('n=50：剩面值 40,000，到期 45,000', near(left, 40000) && near(left * G0, 45000));
  ok('n=50：每人 900', near(waitPay(50), 900));
  ok('比平静少 225', near(1125 - waitPay(50), 225));
  inL('$40,000'); inL('$45,000'); inL('$900'); inL('$225'); inL('$40,000 × 1.125 = $45,000');
}
// n = 60（小题 1）
{
  const need = 60 * P - CASH, face = need / S, left = LOAN - face;
  ok('n=60：还差 40,000', need === 40000);
  ok('n=60：卖出面值约 53,333', Math.round(face) === 53333);
  ok('n=60：剩面值约 26,667，到期 30,000', Math.round(left) === 26667 && near(left * G0, 30000));
  ok('n=60：每人 750', near(waitPay(60), 750));
  inL('$53,333'); inL('$26,667'); inL('$30,000'); inL('$750');
  inL('D。要付 $60,000');
}
// 公式与门槛
for (const n of [20, 30, 40, 50, 60, 70, 80]) ok('公式 n=' + n, near(waitPay(n), 1500 * (80 - n) / (100 - n)));
ok('n=40 时等 = 取 = 1,000', near(waitPay(40), 1000));
ok('n=41 时等 < 1,000', waitPay(41) < 1000); ok('n=39 时等 > 1,000', waitPay(39) > 1000);
ok('n=80 时等 = 0', near(waitPay(80), 0));
inL('1,500 × (80 − n) ÷ (100 − n)'); inL('n = 40'); inL('超过 20 位'); inL('不超过 40');
ok('门槛：不急的储户里超过 20 位', 40 - FORCED === 20);

// 两个均衡
ok('安静均衡：谁单独取，只拿 1,000 < 1,125', P < waitPay(20));
ok('少 125', near(waitPay(20) - P, 125)); inL('少了 $125');
ok('挤兑均衡：n=100 期望 800', near(runPay(100), 800)); inL('$800'); inL('$1,000 × 80 ÷ 100 = $800');
ok('挤兑均衡：不取则拿 0', near(waitPay(100), 0));
const totalCalm = FORCED * P + PAT * waitPay(20);
const totalRun = 80 * P;
ok('平静分出去 110,000', near(totalCalm, 110000)); inL('20 × $1,000 + 80 × $1,125 = $110,000');
ok('挤兑付出 80,000', totalRun === 80000); inL('$80,000');
ok('差额 30,000', near(totalCalm - totalRun, 30000)); inL('$30,000');

// ---------- 二、账面变差：图 2 ----------
const thr = g => (320 * g - 300) / (4 * g - 3);       // 总人数门槛（g > 3/4）
const extra = g => thr(g) - FORCED;                   // 超过多少位不急的先取
const table2 = [[0.95], [1.0], [1.0625], [1.125], [1.25]];
ok('g=1.125 门槛 40', near(thr(1.125), 40)); ok('g=1.0625 门槛 32', near(thr(1.0625), 32));
ok('g=1.25 门槛 50', near(thr(1.25), 50)); ok('g=1.0 门槛 20', near(thr(1.0), 20));
for (const g of [1.0, 1.0625, 1.125, 1.25]) ok('门槛处等待者拿 1,000：g=' + g, near(waitPay(thr(g), g), 1000));
ok('先行者：12 / 20 / 30 / 0', near(extra(1.0625), 12) && near(extra(1.125), 20) && near(extra(1.25), 30) && near(extra(1.0), 0));
inL('超过 12 位'); inL('超过 20 位'); inL('超过 30 位'); inL('门槛是 0');
// 资不抵债边界
const mature = g => CASH + LOAN * g;
ok('g=1 刚好够还 100,000', near(mature(1.0), DEP)); ok('g=0.95 到期总额 96,000', near(mature(0.95), 96000));
inL('$96,000'); inL('$76,000'); inL('$950'); inL('95 美分');
ok('g=0.95：贷款到期 76,000', near(LOAN * 0.95, 76000));
ok('g=0.95：只有 20 人取走，留下的人 950', near(waitPay(20, 0.95), 950) && near(76000 / 80, 950));
ok('g=0.95 时等 < 取（无需别人先动）', waitPay(20, 0.95) < P);
ok('g=1.0 时只要 21 人取，等就 < 取', waitPay(21, 1.0) < P && near(waitPay(20, 1.0), P));
ok('收回不足 1 美元即资不抵债：g=0.99', mature(0.99) < DEP);
// 好账面下，即使 g 很高，坏均衡仍在（提前变现打折）：门槛始终低于 80
for (const g of [1.0625, 1.125, 1.25, 1.5, 3]) ok('g=' + g + ' 门槛 < 80', thr(g) < 80);

// ---------- 三、保险：图 3、小题 3、4 ----------
const insured = (n, cover) => Math.max(waitPay(n), cover);
ok('保本金 1,000：等不比取差', [20, 30, 40, 50, 60, 70, 80].every(n => insured(n, 1000) >= Math.min(P, runPay(n))));
ok('保本金：n=20 保险机构不用赔', insured(20, 1000) === waitPay(20));
ok('保 90%：n=60 等的人至少 900', near(insured(60, 900), 900));
ok('保 90%：n=60 取 1,000 > 等 900', runPay(60) > insured(60, 900) && runPay(60) - insured(60, 900) === 100);
ok('保 90%：n=41 起等仍 < 取', insured(41, 900) < runPay(41));
ok('没有保险：n=60 等 750', near(waitPay(60), 750));
inL('$900（本金的 90%）'); inL('比取少 $100');
// 坏账面下的赔付
const claim = (1000 - waitPay(20, 0.95)) * PAT;
ok('g=0.95 保险赔 80 × 50 = 4,000', near(claim, 4000) && 80 * 50 === 4000); inL('80 × $50 = $4,000');
// 图 3 各档保险机构赔付（假设挤兑仍然发生）：(1000 − w) × 留下的人
const payout = n => Math.max(0, 1000 - waitPay(n)) * (D - n);
const exp3 = { 20: 0, 30: 0, 40: 0, 50: 5000, 60: 10000, 70: 15000, 80: 20000 };
for (const n in exp3) ok('图 3 赔付 n=' + n, near(payout(+n), exp3[n]));
for (const s of ['5,000', '10,000', '15,000', '20,000']) inF(s);
// 图 3「只保 90%」档的赔付（页面按同一公式显示）：(900 − w) × 留下的人
const payout90 = n => Math.max(0, 900 - waitPay(n)) * (D - n);
const exp90 = { 20: 0, 30: 0, 40: 0, 50: 0, 60: 6000, 70: 12000, 80: 18000 };
for (const n in exp90) ok('图 3 只保 90% 赔付 n=' + n, near(payout90(+n), exp90[n]));

// ---------- 四、图方案表 ----------
for (const n of [20, 30, 40, 50, 60, 70, 80, 90, 100]) {
  const w = n <= 80 ? waitPay(n) : 0;
  const r = runPay(n);
  inF('| ' + n + ' | ' + usd(w) + ' |', '图 1 表 n=' + n);
  ok('图 1 取：n=' + n, near(r, n <= 80 ? 1000 : 80000 / n));
}
inF('$1,071'); inF('$889');   // n=30 等；n=90 取的期望
ok('n=30 等 1,071.43', near(waitPay(30), 1071.4285714));
ok('n=90 取 888.9', near(runPay(90), 888.8888889));
for (const lab of ['0.95', '1.00', '1.0625', '1.125', '1.25']) inF('| ' + lab + ' |', '图 2 表');

// ---------- 五、引用的真实数字（来源见核验记录；此处核对课文写法与简单换算） ----------
inL('4,574'); inL('10,691'); inL('2001 年 3 月'); inL('75%');
inL('23 个'); inL('9 个'); inL('11.9%'); inL('11.4%'); inL('2.1 美分');
ok('卡洛米里斯与戈顿：9/23 约 39%', near(9 / 23, 0.3913, 1e-3));
inL('2,000 英镑'); inL('2007 年 9 月 17 日'); inL('1866 年');
inL('25 万美元'); inL('1933 年'); inL('50 万元'); inL('7 个工作日'); inL('2015 年 5 月 1 日');
inL('1983'); inL('2005'); inL('1991'); inL('2012');
inL('上一课说的期限错配'); // 回指 S09-01 的期限错配

// ---------- 六、课文结构与小题 ----------
ok('小题 4 道', (lesson.match(/【小题 \d+】/g) || []).length === 4);
ok('图 3 张', new Set((lesson.match(/【图 (\d+)】/g) || [])).size === 3);
const ans = [...lesson.matchAll(/\*\*答案：\*\*\s*(\S+)/g)].map(m => m[1].replace(/[。.]$/, ''));
ok('小题答案：D、B、B、错', ans.length === 4 && ans[0].startsWith('D') && ans[1].startsWith('B') && ans[2].startsWith('B') && ans[3].startsWith('错'), JSON.stringify(ans));
ok('不含「本阶段最后一课」', !lesson.includes('本阶段最后一课')); ok('国民银行时代的数字在【展开】里', /【展开】国民银行时代的几组数字[\s\S]*?11\.9%/.test(lesson));
ok('不含北岭银行', !lesson.includes('北岭银行')); ok('不含轧空', !lesson.includes('轧空'));
ok('用桥头银行', lesson.includes('桥头银行')); ok('极简银行不叫河岸银行', !lesson.includes('河岸银行') && !figs.includes('河岸银行'));

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
