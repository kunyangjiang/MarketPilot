// F03《他是对的》账目核验：node "stories/F03/F03 账目核验.js"
// 从头重算长洲资本的账，再到正文里逐条找出对应的数字，比对是否一致。任何一条不符即以 1 退出。
// 简化假设（写进核验记录）：不计融资利息、管理费、律师费；宏岸以外的债券除四月十四日跌 4% 外价格不变；
// 应计利息按 30/360 计；成交日即交割日。
'use strict';
const fs = require('fs');
const path = require('path');

const md = fs.readFileSync(path.join(__dirname, 'F03 正文.md'), 'utf8').replace(/\r/g, '');
const story = md.split(/^### 这个故事背后的机制/m)[0];
const text = story.replace(/(\d),(?=\d{3})/g, '$1'); // 去掉千分位逗号

let fails = 0, n = 0;
const ok = (cond, label, detail = '') => {
  n++;
  if (!cond) fails++;
  console.log(`${cond ? '  ✔' : '  ✘'} ${label}${detail ? '  ' + detail : ''}`);
};
const grab = (re, label) => {
  const m = text.match(re);
  if (!m) { ok(false, label, `正文里找不到：${re}`); return null; }
  return m.slice(1).map(Number);
};
// 正文数字 x 与模型值 v，按正文所写的小数位数取整后应相等
const same = (x, v, dp) => Math.abs(x - Number(v.toFixed(dp))) < 1e-9;
const check = (re, label, expected) => {
  const got = grab(re, label);
  if (!got) return;
  const bad = expected.map(([v, dp], i) => same(got[i], v, dp) ? null : `第 ${i + 1} 个数：正文 ${got[i]}，模型 ${v.toFixed(dp)}`).filter(Boolean);
  ok(bad.length === 0, label, bad.length ? bad.join('；') : `正文 ${got.join(' / ')}`);
};

// ---------- 日期（30/360） ----------
const d360 = ([y1, m1, d1], [y2, m2, d2]) => 360 * (y2 - y1) + 30 * (m2 - m1) + (Math.min(d2, 30) - Math.min(d1, 30));
const Y = 1; // 故事里的「今年」；明年记作 Y + 1
const lastCpn = [Y - 1, 11, 15], mayCpn = [Y, 5, 15];
const days = {
  mar31: d360(lastCpn, [Y, 3, 31]), apr14: d360(lastCpn, [Y, 4, 14]), may15: d360(lastCpn, mayCpn),
  jun30: d360(mayCpn, [Y, 6, 30]), jul21: d360(mayCpn, [Y, 7, 21]), jul25: d360(mayCpn, [Y, 7, 25]),
};

// ---------- 模型（单位：百万美元；价格为每 100 面值） ----------
const ISSUE = 900, FACE0 = 300, CPN = 0.075, HALF = CPN / 2;
const acc = (face, d) => face * CPN * d / 360;
const H_OTHER = 0.15;

// 三月三十一日
const NAV0 = 180, DEBT0 = 300, UNIT0 = 150, P0 = 64, COST = 66;
const U0 = NAV0 / UNIT0; // 1.2 百万份
let F = FACE0, p = P0, A = acc(F, days.mar31), D = DEBT0;
let O = NAV0 + D - F * p / 100 - A;
const V = () => F * p / 100;
const nav = () => V() + A + O - D;
const req = h => h * V() + H_OTHER * O;
const assets0 = V() + A + O;

// 四月十四日：申请合并，价格 64 → 52，其他债券跌 4%，折扣率 35% → 65%
const H0 = 0.35, H1 = 0.65, P1 = 52;
const cush0 = nav() - req(H0);
p = P1; O *= 0.96; A = acc(F, days.apr14);
const nav1 = nav(), unit1 = nav1 / U0;
const call1 = req(H1) - nav1;
const sellOther1 = call1 / H_OTHER, sellHongVal1 = call1 / H1, sellHongFace1 = sellHongVal1 / p * 100;
const SOLD1 = 60;
O -= SOLD1; D -= SOLD1;
const cush1 = nav() - req(H1);

// 五月十五日：付息，价格回到 55
const coupon1 = F * HALF;
const accMay = acc(F, days.may15);
D -= coupon1; A = 0; p = 55;
const cushMay = nav() - req(H1);

// 赎回申请（六月三十日生效）
const RED = { strait: 0.36, fof: 0.096, priv: 0.036 }; // 百万份
const redUnits = RED.strait + RED.fof + RED.priv;
const redFrac = redUnits / U0;
const GATE = 0.25;

// 六月三十日：价格 50，按账面净值兑付；向石阶以 47 卖 80 面值，另卖其他债券 185
p = 50; A = acc(F, days.jun30);
const unit3 = nav() / U0;
const R = redUnits * unit3, Rstrait = RED.strait * unit3;
const Z = 80, ZP = 47, Y3 = 185;
const zCash = Z * ZP / 100 + acc(Z, days.jun30);
const zLoss = Z * (p - ZP) / 100;
F -= Z; A = acc(F, days.jun30);
O -= Y3; D = D - zCash - Y3 + R;
const U1 = U0 - redUnits;
const unit3b = nav() / U1;
const cushJun = nav() - req(H1);
const concJun = V() / (V() + O);
const debtJun = D, otherJun = O, faceJun = F;

// 七月二十一日：聆讯押后，价格 39，折扣率 75%，终止融资
const H2 = 0.75; p = 39; A = acc(F, days.jul21);
const call2 = req(H2) - nav();
const conc21 = V() / (V() + O);

// 七月二十五日：以 41 卖给石阶
const PX = 41, MKT = 31;
const accSale = acc(F, days.jul25);
const proceeds = F * PX / 100 + accSale;
const navLiq = proceeds + O - D;
const unitLiq = navLiq / U1;

// 另一条路：自己卖到够还银行，剩下的持有到期
const sellFaceB = (D - O) / (MKT / 100 + CPN * days.jul25 / 360);
const keepFaceB = F - sellFaceB;
const valueB = keepFaceB * (1 + 3 * HALF); // 到期前再收三期利息和本金
const unitB = valueB / U1;
const RECOVERY = 15;
const unitBwrong = keepFaceB * RECOVERY / 100 / U1;
const monthsHold = (d360([Y, 7, 25], [Y + 1, 11, 15])) / 30;

// 沈立的账
const shenFace = Z + F;
const shenCost = zCash + proceeds;
const shenGet = shenFace * (1 + 3 * HALF);

// 冯伯
const FUNG_UNITS = 6000, FUNG_IN = 0.6; // 百万美元，按 100 买入
const fungLiq = FUNG_UNITS * unitLiq / 1e6, fungB = FUNG_UNITS * unitB / 1e6;

// ---------- 比对 ----------
console.log('== 三月底的基金');
check(/投资人的 ([\d.]+) 亿美元，另外向埃尔德银行借了 (\d+) 亿，一共买着 ([\d.]+) 亿美元/, '本金 / 借款 / 持仓', [[NAV0 / 100, 1], [DEBT0 / 100, 0], [assets0 / 100, 1]]);
check(/买进 (\d+) 亿美元面值，平均价格 (\d+)。这批债一共只发了 (\d+) 亿/, '宏岸面值 / 平均成本 / 发行量', [[FACE0 / 100, 0], [COST, 0], [ISSUE / 100, 0]]);
ok(FACE0 * 3 === ISSUE && /他手里有三分之一/.test(text), '持有量正好是发行量的三分之一');
ok(COST > P0, '平均成本 66 高于三月底价格 64：三月已在亏', `66 > ${P0}`);
check(/票面利率 ([\d.]+)%/, '票面利率', [[CPN * 100, 1]]);
ok(cush0 > 0, '三月底保证金充足', `余地 ${cush0.toFixed(2)} 百万`);

console.log('== 四月十四日、十五日');
check(/宏岸港务从 (\d+) 跌到 (\d+)。/, '价格 64 → 52', [[P0, 0], [P1, 0]]);
check(/折扣率由 (\d+)% 调整为 (\d+)%/, '折扣率 35% → 65%', [[H0 * 100, 0], [H1 * 100, 0]]);
ok(/肯借六十五块，现在只肯借三十五/.test(text) && 100 - H0 * 100 === 65 && 100 - H1 * 100 === 35, '白话：借六十五块 → 三十五块');
check(/保证金不足 (\d+) 美元/, '追加保证金（美元）', [[Math.round(call1 * 1000) * 1000, 0]]);
check(/要卖多少才够补上 (\d+) 万/, '追加保证金（万）', [[call1 * 100, 0]]);
check(/\| 其他债券 \| (\d+) 万美元 \|/, '卖其他债券需', [[sellOther1 * 100, 0]]);
check(/\| 宏岸港务 \| (\d+) 万美元（面值约 (\d+) 万） \|/, '卖宏岸需（市值 / 面值）', [[sellHongVal1 * 100, 0], [sellHongFace1 * 100, 0]]);
check(/卖掉了 (\d+) 万美元别的债券/, '实际卖出其他债券', [[SOLD1 * 100, 0]]);
ok(cush1 > 1 && cush1 < 1.2 && /余地只剩一百万出头/.test(text), '卖完后余地只剩一百万出头', `${(cush1 * 100).toFixed(0)} 万`);
check(/三月底的 (\d+) 掉到 ([\d.]+)/, '每份净值 150 → 111.36', [[UNIT0, 0], [unit1, 2]]);

console.log('== 五月');
check(/(\d+) 万美元进了基金的账户/, '五月十五日利息', [[coupon1 * 100, 0]]);
ok(Math.abs(coupon1 - accMay) < 1e-9, '付息额等于半年应计利息', `${coupon1} = ${accMay}`);
ok(cushMay > 0, '五月付息后保证金充足', `余地 ${cushMay.toFixed(2)} 百万`);
ok((new Date(2001, 5, 30) - new Date(2001, 4, 16)) / 864e5 === 45 &&/最后一天，是五月十六日/.test(text), '提前四十五天：六月三十日往前 45 天是五月十六日');
check(/持有 (\d+) 万份，三成/, '海峡家族办公室份额', [[RED.strait * 100, 0]]);
ok(Math.abs(RED.strait / U0 - 0.30) < 1e-9, '36 万份占三成（总份额 120 万）');
check(/母基金，([\d.]+) 万份，八个百分点/, '母基金份额', [[RED.fof * 100, 1]]);
ok(Math.abs(RED.fof / U0 - 0.08) < 1e-9, '9.6 万份占 8%');
check(/一共 ([\d.]+) 万份。加起来，有 (\d+)% 的份额/, '私人客户份额 / 赎回比例', [[RED.priv * 100, 1], [redFrac * 100, 0]]);
ok(1 - unit1 / UNIT0 > 0.25 && /从季初算起亏损超过两成五/.test(text), '季内回撤超过两成五（触发海峡的规矩）', `${((1 - unit1 / UNIT0) * 100).toFixed(1)}%`);
check(/限制在 (\d+)% 以内/, '赎回闸 25%', [[GATE * 100, 0]]);
ok(Math.abs(GATE / redFrac - 0.61) < 0.01 && /先拿到六成左右/.test(text), '设闸时每人先拿到约六成', `${(GATE / redFrac * 100).toFixed(1)}%`);

console.log('== 六月三十日');
ok(/「(\d+)。」/.test(text) && text.match(/「(\d+)。」/)[1] == ZP && new RegExp(`屏幕上是 ${50}`).test(text), '沈立出价 47，屏幕 50');
check(/(\d+) 万面值的宏岸以 (\d+) 卖给石阶资本，([\d.]+) 亿美元其他债券/, '卖给石阶的面值 / 价格 / 其他债券', [[Z * 100, 0], [ZP, 0], [Y3 / 100, 2]]);
check(/每一份 ([\d.]+)。走的人按这个价拿钱，一共 (\d+) 万美元，海峡家族办公室一家拿走 (\d+) 万/, '兑付净值 / 兑付总额 / 海峡所得', [[unit3, 2], [R * 100, 0], [Rstrait * 100, 0]]);
check(/那 (\d+) 万，是留下来的 ([\d.]+) 万份出的，每份 ([\d.]+)。留下来的人，账上从 ([\d.]+) 变成 ([\d.]+)/, '折价损失由留下的人承担',
  [[zLoss * 100, 0], [U1 * 100, 1], [zLoss / U1, 2], [unit3, 2], [unit3b, 2]]);
ok(Math.abs(unit3 - unit3b - zLoss / U1) < 1e-9, '110.32 − 3.39 = 106.93 的来由');
check(/剩下 ([\d.]+) 亿面值的宏岸、(\d+) 万美元别的债，欠银行 (\d+) 万/, '六月底账本', [[faceJun / 100, 1], [otherJun * 100, 0], [debtJun * 100, 0]]);
ok(cushJun >= 0, '全额兑付后仍满足保证金', `余地 ${(cushJun * 100).toFixed(0)} 万`);
ok(concJun > 0.8 && /宏岸占了八成以上/.test(text), '宏岸占八成以上', `${(concJun * 100).toFixed(1)}%`);

console.log('== 七月');
check(/宏岸港务的价格是 (\d+)。/, '聆讯押后价格', [[39, 0]]);
ok(conc21 > 0.5 && /单一发行人超过组合一半/.test(text), '集中度超过一半，适用 75%', `${(conc21 * 100).toFixed(1)}%`);
check(/折扣率调到 (\d+)%；按今天的价格，保证金不足 (\d+) 万美元/, '第二次追加', [[H2 * 100, 0], [call2 * 100, 0]]);
check(/全部借款 (\d+) 万美元/, '须还清的借款', [[debtJun * 100, 0]]);
check(/「(\d+)，」沈立说，「剩下的两亿二/, '沈立出价', [[PX, 0]]);
ok(F === 220 && Z + F === ISSUE / 3 && /八千万，加上这两亿二，正好三亿，三分之一/.test(text), '八千万 + 两亿二 = 三亿 = 三分之一');
check(/平均能卖到 (\d+) 就不错了/, '自己卖的估计均价', [[MKT, 0]]);
const us = grab(/一家美国基金愿意出 (\d+)，只要五千万面值/, '美国基金出价');
if (us) ok(us[0] > MKT && us[0] < 39, '美国基金 36：高于整批均价 31，低于屏幕 39（只买一小块）');
ok(/只卖一亿五，留七千万/.test(text) && 150 + 70 === F && 150 * PX / 100 + O >= D, '只卖一亿五的设想：足以还银行，被拒');

console.log('== 风球之夜的两栏');
check(/剩下的人每一份 ([\d.]+)，八月底/, '接受：每份', [[unitLiq, 2]]);
check(/把 (\d+) 万别的债全部卖掉，再往市场上卖大约 ([\d.]+) 亿面值的宏岸，按平均 (\d+) 估算/, '不接受：卖出', [[otherJun * 100, 0], [sellFaceB / 100, 2], [MKT, 0]]);
check(/剩下约 ([\d.]+) 亿面值的宏岸/, '不接受：持有到期的面值', [[keepFaceB / 100, 2]]);
ok(Math.round(monthsHold) === 16 && /这中间十六个月/.test(text), '七月二十五日到明年十一月十五日约十六个月', `${monthsHold.toFixed(1)} 个月`);
check(/到期时每一份 ([\d.]+)；如果法院把港口并进母公司，债权人每一百块只拿回十五块左右，每一份 ([\d.]+)/, '不接受：对 / 错', [[unitB, 2], [unitBwrong, 2]]);
check(/三十七个户口，([\d.]+) 万份/, '留下的份额', [[U1 * 100, 1]]);
ok(6000 + 30000 + 6000 <= U1 * 1e6, '阿珊 6,000 + 温志恒 30,000 + 冯伯 6,000 份在 70.8 万份之内');
check(/价格 (\d+)，连同应计利息 ([\d.]+) 万，一共 ([\d.]+) 万美元/, '成交确认书', [[PX, 0], [accSale * 100, 1], [proceeds * 100, 1]]);

console.log('== 清盘与冯伯');
check(/按每份 ([\d.]+) 发给三十七个户口/, '清盘每份', [[unitLiq, 2]]);
ok(/60 万美元，卖掉新界一块祖田的钱。当时每一份是 100/.test(text) && FUNG_IN * 1e6 / 100 === FUNG_UNITS, '冯伯 60 万美元按 100 买入 = 6,000 份');
check(/(\d+) 份，([\d.]+) 万美元。冯伯看了一眼/, '冯伯清盘所得', [[FUNG_UNITS, 0], [fungLiq * 100, 1]]);
check(/今天是 ([\d.]+) 万美元。冯伯拿回去的是 ([\d.]+) 万/, '冯伯：若不签 / 实际', [[fungB * 100, 1], [fungLiq * 100, 1]]);
ok(fungLiq < FUNG_IN && fungB > FUNG_IN, '实际低于本金 60 万，持有到期则高于本金');

console.log('== 沈立的账');
check(/前后一共付了 ([\d.]+) 亿美元；十六个月里，收回三期利息和全部本金，([\d.]+) 亿/, '石阶付出 / 收回', [[shenCost / 100, 4], [shenGet / 100, 4]]);
ok(/7\.5% 美元债本金及最后一期利息，已全额支付/.test(text), '到期全额兑付');

console.log('== 一致性');
ok(/明年十一月十五日到期/.test(text) && /第二年十一月十五日/.test(text), '到期日：明年十一月十五日');
ok(Math.abs(NAV0 + DEBT0 - assets0) < 1e-9, '本金 + 借款 = 持仓');
ok(unit3 > unitLiq && unitB > unit3, '走的人 110.32 > 留下的人 80.58；若持有到期 169.69 更高');

console.log(`\n共 ${n} 项，${fails ? fails + ' 项不符' : '全部一致'}`);
process.exit(fails ? 1 : 0);
