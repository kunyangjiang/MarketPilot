// S08-01 数值核验：node "lessons/S08-01/S08-01 数值核验.js"
// 读取《S08-01 课文 v1 候选.md》与《S08-01 图与交互方案 v1 候选.md》。
// 教学模型与换股算术：先独立重算，再断言课文里确实以该写法出现。
// 文献数字：重算其中的和、差、比值，并断言原值出现；原值出处见核验记录。
'use strict';
const fs = require('fs');
const path = require('path');

const LESSON = fs.readFileSync(path.join(__dirname, 'S08-01 课文 v1 候选.md'), 'utf8').replace(/\r/g, '');
const FIG = fs.readFileSync(path.join(__dirname, 'S08-01 图与交互方案 v1 候选.md'), 'utf8').replace(/\r/g, '');

let pass = 0, fail = 0;
function ok(id, cond, msg) { if (cond) pass++; else { fail++; console.log('失败 ' + id + '：' + (msg || '')); } }
const near = (a, b, tol) => Math.abs(a - b) <= (tol === undefined ? 1e-9 : tol);
const inL = (id, s) => ok(id + ' 课文出现', LESSON.includes(s), `课文里没有「${s}」`);
const inF = (id, s) => ok(id + ' 图方案出现', FIG.includes(s), `图方案里没有「${s}」`);
const fmt = n => n.toLocaleString('en-US', { maximumFractionDigits: 3 });
const gbp = n => '£' + fmt(n);

// ---------- A 组：5 月 19 日的换股条件（每份每年 £100 的长期年金） ----------
const SHARES = 7, CASH = 575, AUTH = 20, PRICE = 375, YEARS_MKT = 29, YEARS_NOV = 19.93, ANNUITY = 100;
const offer = p => SHARES * p + CASH;
ok('A1 7 股市值', SHARES * PRICE === 2625); inL('A1', '7 股值 £2,625');
ok('A2 换股总值', offer(PRICE) === 3200); inL('A2', '一共 £3,200');
ok('A3 年金市价', near(YEARS_MKT * ANNUITY, 2900)); inL('A3', '大约值 £2,900'); inL('A3b', '就是值 29 年的付款');
ok('A4 半年前市价约 2,000', near(YEARS_NOV * ANNUITY, 2000, 10)); inL('A4', '只值大约 £2,000');
ok('A5 多得约一成', near(offer(PRICE) / 2900 - 1, 0.10, 0.01), String(offer(PRICE) / 2900 - 1)); inL('A5', '多得约一成');
ok('A6 韦尔德表：32 年', offer(PRICE) / ANNUITY === 32);
const left = AUTH - SHARES;
ok('A7 剩 13 股', left === 13); inL('A7', '手里剩下 13 股');
ok('A8 13 股市值', left * PRICE === 4875); inL('A8', '这 13 股值 £4,875');
ok('A9 扣 575', left * PRICE - CASH === 4300); inL('A9', '还剩 £4,300');
for (const p of [150, 375, 800]) {
  const row = `| ${gbp(p)} | ${gbp(left * p)} | ${gbp(left * p - CASH)} | ${gbp(offer(p))} |`;
  inL('A10 敏感性表 ' + p, row);
}
ok('A11 长期年金 20 年额度', AUTH * 100 === 2000);
ok('A12 5% 利息等于原年金', near(2000 * 0.05, 100)); ok('A13 4% 后 80', near(2000 * 0.04, 80));
inL('A12', '5% 正好还是每年 £100'); inL('A13', '1727 年以后变成 £80');

// ---------- B 组：可赎回债务的实际结果（加伯数字） ----------
const FACE = 14.4e6, ISSUED = 18900, MKT = 800;
ok('B1 额度股数', FACE / 100 === 144000); inL('B1', '144,000 股'); inL('B1b', '18,900 股');
ok('B2 约 13%', near(ISSUED / (FACE / 100), 0.13, 0.005)); inL('B2', '大约是额度的 13%');
ok('B3 每 100 面值约 105', near(ISSUED * MKT / FACE * 100, 105, 0.5)); inL('B3', '价值约 £105');

// ---------- C 组：小题 1 ----------
const q1 = p => { const given = 1050 / p, kept = 10 - given; return { given, kept, v: kept * p }; };
ok('C1', q1(300).given === 3.5 && q1(300).kept === 6.5 && q1(300).v === 1950);
ok('C2', q1(600).given === 1.75 && q1(600).kept === 8.25 && q1(600).v === 4950);
ok('C3 约 2.5 倍', near(q1(600).v / q1(300).v, 2.5, 0.05));
inL('C', '£300 时给债主 3.5 股，剩 6.5 股，值 £1,950；£600 时给 1.75 股，剩 8.25 股，值 £4,950，约 2.5 倍');

// ---------- D 组：简化账本 ----------
function model(p) {
  const oldShares = 100, newShares = 100, annuity = 20000, creditorValue = 11000;
  const toCred = creditorValue / p, sold = newShares - toCred, cash = sold * p;
  const assets = annuity + cash, backing = assets / (oldShares + newShares);
  return {
    toCred, sold, cash, assets, backing, gap: p - backing,
    old: oldShares * backing - 10000, cred: toCred * backing - 10000, buy: sold * backing - cash,
  };
}
for (const p of [200, 400, 600, 800, 1000]) {
  const m = model(p);
  ok('D1 公式 45+P/2 @' + p, near(m.backing, 45 + p / 2, 1e-9));
  ok('D2 三批人合计为零 @' + p, near(m.old + m.cred + m.buy, 0, 1e-6));
  ok('D3 股价高于账面 @' + p, m.gap > 0 && near(m.gap, p / 2 - 45, 1e-9));
}
for (const p of [200, 400, 1000]) {
  const m = model(p);
  inL('D4 表 ' + p, `| ${gbp(p)} | ${fmt(m.toCred)} | ${fmt(m.sold)} | ${gbp(m.backing)} | ${gbp(m.gap)} |`);
}
const m4 = model(400);
inL('D5', `给债主 11,000 ÷ 400 = ${m4.toCred} 股，剩下 ${m4.sold} 股卖掉，收进 ${gbp(m4.cash)}`);
inL('D6', `合计 ${gbp(m4.assets)}，每股背后是 ${gbp(m4.backing)}`);
inL('D7', `现在是 ${gbp(100 * m4.backing)}，多了 ${gbp(m4.old)}`);
inL('D8', `背后是 ${gbp(m4.toCred * m4.backing)}，少了 ${gbp(-m4.cred)}`);
inL('D9', `背后是 ${gbp(m4.sold * m4.backing)}，少了 ${gbp(-m4.buy)}`);
ok('D10 每多 1 镑资产多 0.5', near(model(401).backing - model(400).backing, 0.5, 1e-9)); inL('D10', '资产只多 £0.5');
const m5 = model(500);
ok('D11 小题2', m5.toCred === 22 && m5.sold === 78 && m5.cash === 39000 && m5.assets === 59000 && m5.backing === 295 && m5.gap === 205);
inL('D11', '给债主 22 股，卖出 78 股，收进 £39,000；加上年金 £20,000，共 £59,000，除以 200 股是 £295。股价比它高出 £205');
inF('D12', '45 + 股价 ÷ 2');
for (const p of [200, 400, 600, 800, 1000]) {
  const m = model(p);
  inF('D13 图2数值 ' + p, `| ${gbp(p)} | ${gbp(m.backing)} | ${gbp(m.gap)} | +${gbp(m.old)} | −${gbp(-m.cred)} | −${gbp(-m.buy)} |`);
}

// ---------- E 组：加伯的总市值与估值 ----------
const N = 212012;
ok('E1 8月31日市值约1.64亿', near(N * 775 / 1e8, 1.64, 0.005)); inL('E1', '£1.64 亿');
ok('E2 蒸发约1.03亿', near(N * (775 - 290) / 1e8, 1.03, 0.005)); inL('E2', '£1.03 亿'); inL('E2b', '股价约 £775'); inL('E2c', '约 £290');
ok('E3 约为国债两倍', near(N * (775 - 290) / 5e7, 2, 0.1));
const annuityPV = 1.5e6 / 0.04 + (1.9e6 - 1.5e6) * (1 - Math.pow(1.04, -7)) / 0.04;
ok('E4 年金按4%约4000万', near(annuityPV / 1e7, 4, 0.05), String(annuityPV)); inL('E4', '大约只值 £4,000 万');
ok('E5 股息 50% 年总额约 1,060 万', near(N * 50 / 1e4, 1060, 0.5)); inL('E5', '约 £1,060 万'); inL('E5b', '212,012 股');
ok('E6 不到五分之一', 1.9e6 / (N * 50) < 0.2 && 1.9e6 / (N * 50) > 0.15); inL('E6', '不到它的五分之一');
ok('E7 国债两部分', near(16.5 + 15, 31.5) ); inL('E7', '£3,100 万');

// ---------- F 组：四次认购 ----------
const SUB = [
  ['4 月 14 日', 300, 0.2, 22500, '£135 万'],
  ['4 月 29 日', 400, 0.1, 15000, '£60 万'],
  ['6 月 17 日', 1000, 0.1, 50000, '£500 万'],
  ['8 月 24 日', 1000, 0.2, 12500, '£250 万'],
];
let total = 0, down = 0;
for (const [d, p, r, n, w] of SUB) {
  total += p * n; down += p * n * r;
  ok('F 先付金额 ' + d, near(p * n * r / 1e4, Number(w.replace(/[^\d]/g, '')), 1e-6));
  inL('F 表 ' + d, `| ${d} | ${gbp(p)} | ${r * 100}% | ${fmt(n)} | ${w} |`);
}
ok('F5 总额 7,525 万', near(total, 75250000)); inL('F5', '£7,525 万');
ok('F6 先付 945 万', near(down, 9450000, 1e-3)); inL('F6', '£945 万');
ok('F7 超过国债', total > 5e7);
ok('F8 前两次约 200 万（与加伯一致）', near((SUB[0][1] * SUB[0][2] * SUB[0][3] + SUB[1][1] * SUB[1][2] * SUB[1][3]) / 1e6, 2, 0.1));

// ---------- G 组：崩盘后首批认购者的粗算 ----------
ok('G1', SHARES * 290 === 2030); ok('G2', offer(290) === 2605); ok('G3 低于 2,900', offer(290) < 2900);
inL('G', '开场那 7 股值 £2,030，加上 £575 是 £2,605');

// ---------- H 组：文献单个数字原样出现 ----------
for (const s of ['大约 64% 的长期年金', '总额最高约 £750 万', '96 个航次', '三万四千多人', '不到三万', '超过 £28,000',
  '每股每年至少 £40', '27 名下院议员', '6 名上院议员', '约 £200 万', '一百多名下院议员', '17% 到 25%', '24% 到 40%', '将近 50%',
  '估计有两万人', '约两千人', '1721 年 3 月 8 日', '4 月 7 日', '1713 年起', '1756 年', '1820 年才出版', '1841 年出版', '少了一万多英镑', '两万']) inL('H', s);

// ---------- I 组：图 1、图 3 的数字与课文一致 ----------
for (const s of ['£575', '£3,200', '£4,875', '£750 万', '20 股', '£775', '£290', '£300', '£400', '£1,000']) inF('I', s);

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
