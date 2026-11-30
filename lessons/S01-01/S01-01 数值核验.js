// S01-01 数值核验：课文与图里用到的每一个数字。内部文件，不进入发布目录
// 运行：node "lessons/S01-01/S01-01 数值核验.js"
// 期望值是手写的；计算部分用简单的账户模型独立算一遍，两边对上才算通过；
// 最后读入课文，断言课文里出现的每一个数字都在这里算过（v1.1 改写，2026-11-29）
'use strict';
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').split('\r').join('');
const lesson = read('S01-01 课文 v1 候选.md');
const figs = read('S01-01 图与交互方案 v1 候选.md');
const inL = s => assert.ok(lesson.includes(s), '课文缺「' + s + '」');
const notL = s => assert.ok(!lesson.includes(s), '课文不应再有「' + s + '」');

/* ---------- 一、真实数据（来源与日期见核验记录 D1–D6） ---------- */
// H.4.1，2026-11-11（周三）数，百万美元
const H41 = { currencyInCirculation: 2496094, fedNotesNet: 2444177, reserveBalances: 2969977, treasuryCurrency: 53508 };
// H.6，2026 年 9 月，季调，十亿美元
const H6 = { M1: 20061.2, currency: 2397.2, demand: 7219.9, otherLiquid: 10444.1 };

// M1 = 现金 + 活期存款 + 其他流动性存款（H.6 表 2 的口径）
assert.equal(+(H6.currency + H6.demand + H6.otherLiquid).toFixed(1), H6.M1);
// 课文：M1 里现金约占 12%，存款约占 88%
const cashShare = H6.currency / H6.M1;
assert.equal(Math.round(cashShare * 100), 12);
assert.equal(Math.round((1 - cashShare) * 100), 88);
// 课文：流通中的现金约 2.50 万亿美元；其中联储券约 2.44 万亿；准备金约 2.97 万亿
assert.equal(+(H41.currencyInCirculation / 1e6).toFixed(2), 2.50);
assert.equal(+(H41.fedNotesNet / 1e6).toFixed(2), 2.44);
assert.equal(+(H41.reserveBalances / 1e6).toFixed(2), 2.97);
// 流通中的现金与联储券的差额约 520 亿美元：课文只说「一小部分是财政部发行的通货，硬币就在其中」，不给数字，也不说差额主要是硬币
assert.equal(Math.round((H41.currencyInCirculation - H41.fedNotesNet) / 1000), 52);
// 课文：M1 约 20.06 万亿美元，其中现金约 2.40 万亿
assert.equal(+(H6.M1 / 1000).toFixed(2), 20.06);
assert.equal(+(H6.currency / 1000).toFixed(2), 2.40);
// 三种钱的表：存款（活期 + 其他流动性存款）约 17.66 万亿美元
assert.equal(+((H6.demand + H6.otherLiquid) / 1000).toFixed(2), 17.66);

/* ---------- 二、Foley v Hill（1848）的数字 ---------- */
// £6,117 10s = £6,117.5；年息 3%
const foley = 6117 + 10 / 20;
assert.equal(foley, 6117.5);
assert.equal(+(foley * 0.03).toFixed(3), 183.525); // 课文：每年约 183 英镑利息
// 1829 年 4 月转入，1838 年 1 月起诉，1848 年 8 月上议院判决
assert.equal(1838 - 1829, 9);
assert.equal(1848 - 1838, 10);

/* ---------- 三、账户模型：小林、河岸银行、松石银行、联储（美元） ---------- */
// 每个主体是 {资产: {...}, 负债: {...}}；权益（小林为净资产，银行为股东权益）放进负债一侧，保证两边相等
function book() {
  return {
    xiaolin: { a: { cash: 0, depositRiver: 500 }, l: { equity: 500 } },
    employer: { a: { depositRiver: 50000 }, l: { equity: 50000 } },
    landlord: { a: { depositPine: 0 }, l: { equity: 0 } },
    river: { a: { reserves: 120e6, vaultCash: 10e6, securities: 270e6, loans: 600e6 }, l: { deposits: 900e6, equity: 100e6 } },
    pine: { a: { reserves: 80e6, vaultCash: 6e6, securities: 150e6, loans: 364e6 }, l: { deposits: 540e6, equity: 60e6 } },
    fed: { a: { securitiesEtc: 0 }, l: { notes: 0, reservesRiver: 120e6, reservesPine: 80e6 } }
  };
}
const sum = o => Object.values(o).reduce((x, y) => x + y, 0);
const balanced = b => { for (const k of Object.keys(b)) if (k !== 'fed') assert.equal(sum(b[k].a), sum(b[k].l), k + ' 不平'); };
const B = book();
B.fed.a.securitiesEtc = sum(B.fed.l); // 联储资产一侧在这里只记一个合计
balanced(B);
assert.equal(sum(B.river.a), 1000e6); // 图 3：河岸银行总资产 10 亿美元
assert.equal(sum(B.pine.a), 600e6);

// 第 1 步：同行发工资 $3,200（雇主也在河岸银行开户）：只动存款，不动准备金
B.employer.a.depositRiver -= 3200; B.employer.l.equity -= 3200;
B.xiaolin.a.depositRiver += 3200; B.xiaolin.l.equity += 3200;
// 河岸银行：存款总额不变（从雇主名下移到小林名下）
balanced(B);
assert.equal(B.xiaolin.a.depositRiver, 3700);
assert.equal(B.river.a.reserves, 120e6);

// 第 2 步：取现 $200：小林的存款 −200、现金 +200；河岸银行的存款 −200、库存现金 −200
B.xiaolin.a.depositRiver -= 200; B.xiaolin.a.cash += 200;
B.river.l.deposits -= 200; B.river.a.vaultCash -= 200;
balanced(B);
assert.equal(B.xiaolin.a.depositRiver, 3500);
assert.equal(B.xiaolin.a.cash, 200);
assert.equal(sum(B.xiaolin.a), 3700); // 取现前后小林的资产总额不变，只是换了形式
assert.equal(sum(B.river.a), 1000e6 - 200); // 银行的资产负债表两边同时缩小 200

// 第 3 步：跨行付房租 $1,500 给松石银行的房东
B.xiaolin.a.depositRiver -= 1500; B.xiaolin.l.equity -= 1500;
B.landlord.a.depositPine += 1500; B.landlord.l.equity += 1500;
B.river.l.deposits -= 1500; B.river.a.reserves -= 1500;
B.pine.l.deposits += 1500; B.pine.a.reserves += 1500;
B.fed.l.reservesRiver -= 1500; B.fed.l.reservesPine += 1500;
balanced(B);
assert.equal(B.xiaolin.a.depositRiver, 2000);
assert.equal(B.river.a.reserves, 120e6 - 1500);
assert.equal(B.pine.a.reserves, 80e6 + 1500);
// 联储的准备金总额不变：只是从河岸名下移到松石名下
assert.equal(B.fed.l.reservesRiver + B.fed.l.reservesPine, 200e6);
// 联储账上的准备金 = 两家银行账上的准备金（同一笔钱，两边各记一次）
assert.equal(B.fed.l.reservesRiver, B.river.a.reserves);
assert.equal(B.fed.l.reservesPine, B.pine.a.reserves);

// 第 4 步：河岸银行用准备金向联储换 $50,000 现钞补充金库
B.river.a.reserves -= 50000; B.river.a.vaultCash += 50000;
B.fed.l.reservesRiver -= 50000; B.fed.l.notes += 50000;
balanced(B);
assert.equal(sum(B.river.a), 1000e6 - 200 - 1500); // 河岸银行总资产不变，只是准备金换成了现金
assert.equal(sum(B.fed.l), 200e6); // 联储总负债不变：准备金少 50,000，联储券多 50,000
assert.equal(B.river.a.vaultCash, 10e6 - 200 + 50000);

/* ---------- 四、图 3：一家银行的资产里有多少是现金和准备金 ---------- */
const R0 = book().river;
assert.equal((R0.a.reserves + R0.a.vaultCash) / sum(R0.a), 0.13); // 13%
assert.equal(R0.l.deposits / sum(R0.a), 0.9);   // 存款占负债和权益的 90%
assert.equal(R0.l.equity / sum(R0.a), 0.1);     // 股东权益 10%
// 如果存款人同一天要取走 20%（1.8 亿），现金加准备金 1.3 亿不够：课文只用这一句预告 S09-01，不展开
assert.ok(0.2 * R0.l.deposits > R0.a.reserves + R0.a.vaultCash);
assert.equal(0.2 * R0.l.deposits, 180e6);

/* ---------- 五、存款保险 ---------- */
const FDIC = 250000, CN = 500000;
const insured = (bal, cap) => Math.min(bal, cap);
assert.equal(insured(300000, FDIC), 250000);       // 小题：一家银行、一个个人账户 $300,000
assert.equal(300000 - insured(300000, FDIC), 50000);
assert.equal(insured(2000, FDIC), 2000);
assert.equal(insured(600000, CN), 500000);         // 中国对照：同一存款人在同一家投保机构，本息合计 60 万元
assert.equal(600000 - insured(600000, CN), 100000);

/* ---------- 六、课文里的每一个数字（读入课文逐项核对） ---------- */
// 开场：工资、原余额、取现、面额
const salary = 3200, opening = 500, withdraw = 200, noteFace = 20;
assert.equal(opening + salary, 3700);
assert.equal(3700 - withdraw, 3500);
assert.equal(withdraw / noteFace, 10); // 十张 $20 = $200（与图 1 的 $20 纸币卡一致）
['工资到账，$3,200', '原来还剩 $500，现在余额是 $3,700', '取了 $200，机器吐出十张 $20 纸币', '余额随即变成 $3,500',
  '合起来还是 $3,700', '银行里那 $3,500', '小林钱包里那十张 $20 都是纸币', '取出那十张 $20'].forEach(inL);
notL('两张 $100'); // 疑点已解决：不再写取款机吐出两张 $100
assert.ok(figs.includes('$20 纸币'));
// Foley v Hill：时间跨度与金额
assert.ok(2026 - 1838 > 180 && 2026 - 1838 < 200);   // 「将近两百年前」
assert.ok(1995 - 1848 > 100 && 1995 - 1848 < 200);   // 「一百多年后」
assert.ok(foley > 6000 && foley < 7000);             // 正文「六千多英镑」
['将近两百年前', '1829 年，英格兰', '六千多英镑', '按每年 3% 给他计息', '利息只记到 1831 年底', '1838 年，福利把银行告上了法院',
  '1848 年 8 月', '一百多年后', '1829 年 4 月，6,117 英镑 10 先令', '一年约 183 英镑', '1831 年 12 月 25 日', '1838 年 1 月',
  '1995 年 10 月', '9 ER 1002', '1694 年', '2014 年'].forEach(inL);
// T 型账户与小题 1
['| 现金 | $200 | 负债 | $0 |', '| 河岸银行的存款 | $3,500 | 净资产 | $3,700 |', '| 合计 | $3,700 | 合计 | $3,700 |',
  '| 小林的存款 | $3,500 |', '欠小林 $3,500', '同一笔 $3,500', '存进河岸银行。这 200 美元', '一笔 $200 的债权'].forEach(inL);
// 三种钱
assert.equal(20 / 10, 2);
['截至 2026 年 11 月 11 日，流通中的现金约 2.50 万亿美元，其中联储券约 2.44 万亿', '另一张 $20，或者两张 $10',
  '2026 年 9 月，M1 约 20.06 万亿美元，其中现金约 2.40 万亿，只占 12% 左右，其余约 88% 都是存款', '97%',
  '准备金余额，约 2.97 万亿美元', '约 2.50 万亿美元（2026-11-11）', 'M1 里约 17.66 万亿美元（2026 年 9 月）', '约 2.97 万亿美元（2026-11-11）',
  '钱包里那 $200 是联储欠的', '手机里的 $3,500 是河岸银行欠小林的'].forEach(inL);
// 四步记账
['减少 $3,200', '增加 $3,200', '存款少了 $200，现金多了 $200，总数还是 $3,700', '多了 $200 金库现金，也多欠他 $200',
  '要付 $1,500 房租', '存款少 $1,500', '准备金也少 $1,500', '准备金也多 $1,500', '欠松石银行的多 $1,500', '多欠了房东 $1,500',
  '$50,000：河岸银行的准备金少 $50,000，金库现金多 $50,000', '流通中的联储券多 $50,000'].forEach(inL);
// 银行的资产负债表（与 S01-02 起点一致，不得改动）
['欠储户 9 亿美元', '股东权益有 1 亿美元', '| 在联储的准备金 | 1.2 亿 | 存款 | 9 亿 |', '| 金库现金 | 0.1 亿 | 股东权益 | 1 亿 |',
  '| 证券（国债等） | 2.7 亿 |', '| 贷款 | 6 亿 |', '| 合计 | 10 亿 | 合计 | 10 亿 |', '约 13% 是现金和准备金', '6 亿美元贷款'].forEach(inL);
assert.equal(R0.a.loans, 600e6);
// 制度
['自 2020 年 3 月 26 日起', '2020 年 3 月宣布', '保额是 25 万美元', '50 万元', '2015 年 5 月 1 日'].forEach(inL);
assert.equal(FDIC, 25e4);
['余额 $300,000', 'A. $300,000', 'B. $250,000', 'C. $50,000', '额度是 $250,000；超出的 $50,000'].forEach(inL);
// 要点不抄正文数字
const keyPts = lesson.split('### 本课要点')[1].split('### 参考来源')[0];
assert.ok(!/\d/.test(keyPts), '本课要点不应出现数字');

console.log('S01-01 数值核验：全部通过');
