// S02-03 数值核验脚本（候选材料，不进入发布目录）
// 运行：node "lessons/S02-03/S02-03 数值核验.js"
// 2026-11-29（v1.1 改写）：读取《S02-03 课文 v1 候选.md》。课文里的每个数字都必须由引擎算出或列为已声明的输入，
// 引擎算出的关键数字也必须出现在课文里。
// 只调用共享引擎 site/engine/orderbook.js，不修改引擎。所有订单簿都是本课新构造的教学数据，
// 公司“远帆科技”为虚构。恢复例子是本轮用引擎重新构造的，不是原 v4 课文中的数字。
'use strict';
const path = require('path');
const assert = require('assert');
const fs = require('fs');
const OB = require(path.join(__dirname, '..', '..', 'site', 'engine', 'orderbook.js'));

const ASKS = [[10002, 200], [10012, 200], [10028, 200], [10045, 200], [10063, 200]];
const BIDS = [[9998, 300], [9990, 400], [9975, 500]];
function book() {
  return OB.create({
    asks: ASKS.map((a, i) => ({ id: 'A' + i, owner: 'S' + i, price: a[0], qty: a[1], time: i })),
    bids: BIDS.map((b, i) => ({ id: 'B' + i, owner: 'P' + i, price: b[0], qty: b[1], time: i })),
    last: { price: 10000, qty: 100 }
  });
}
let seq = 0;
function order(state, side, type, qty, price) {
  const o = { id: 'R' + (++seq), owner: 'reader', side, type, qty };
  if (price != null) o.price = price;
  return OB.submit(state, o);
}
const out = [];
function rec(id, label, value, expect) {
  assert.deepStrictEqual(value, expect, id + ' ' + label);
  out.push(id + '\t' + label + '\t' + JSON.stringify(value));
}
const avg4 = r => +(r.totalCents / r.filledQty / 100).toFixed(4);

// B1 / B2 开场：市价买 1,000 股
let r = order(book(), 'buy', 'market', 1000).report;
rec('B1', '市价买1000 合计(分)', r.totalCents, 10030000);
rec('B1', '平均价', avg4(r), 100.3);
rec('B1', '买完后最新价(分)', r.lastAfter.price, 10063);
rec('B2', '每股: 价差一半 + 冲击 (分)', [10002 - 10000, 10030 - 10002], [2, 28]);

// B3 / B4 订单规模与平均价
const sizes = {};
for (let q = 100; q <= 1000; q += 100) sizes[q] = avg4(order(book(), 'buy', 'market', q).report);
rec('B4', '规模→平均价', sizes, { 100: 100.02, 200: 100.02, 300: 100.0533, 400: 100.07, 500: 100.112, 600: 100.14, 700: 100.1843, 800: 100.2175, 900: 100.2633, 1000: 100.3 });

// B5 市价卖 1,000 股
r = order(book(), 'sell', 'market', 1000).report;
rec('B5', '市价卖1000 合计(分)', r.totalCents, 9987900);
rec('B5', '卖完后最新价(分)', r.lastAfter.price, 9975);

// B6 来回一趟 100 股（两次都从初始订单簿出发）
const buy100 = order(book(), 'buy', 'market', 100).report.totalCents;
const sell100 = order(book(), 'sell', 'market', 100).report.totalCents;
rec('B6', '买100 / 卖100 / 差(分)', [buy100, sell100, buy100 - sell100], [1000200, 999800, 400]);

// B7 限价 $100.10 买 1,000 股
r = order(book(), 'buy', 'limit', 1000, 10010).report;
rec('B7', '限价100.10 成交股数 / 合计(分) / 挂单剩余', [r.filledQty, r.totalCents, r.rested && r.rested.qty], [200, 2000400, 800]);

// B9 恢复（本轮重新构造）：先买 500，订单簿部分恢复后再买 500
// 情形甲：等待期间，卖方新挂出 $100.06 × 200、$100.12 × 200
let s = book();
let first = order(s, 'buy', 'market', 500); s = first.state;
rec('B9', '第一批500 合计(分) / 最新价', [first.report.totalCents, first.report.lastAfter.price], [5005600, 10028]);
let sA = OB.submit(s, { id: 'N1', owner: 'S5', side: 'sell', type: 'limit', price: 10006, qty: 200 }).state;
sA = OB.submit(sA, { id: 'N2', owner: 'S6', side: 'sell', type: 'limit', price: 10012, qty: 200 }).state;
const secondA = order(sA, 'buy', 'market', 500).report;
rec('B9', '甲 第二批500 合计(分)', secondA.totalCents, 5006400);
rec('B9', '甲 两批合计(分) / 平均', [first.report.totalCents + secondA.totalCents, (first.report.totalCents + secondA.totalCents) / 1000 / 100], [10012000, 100.12]);
// 情形乙：没有人补挂，第二批照原订单簿剩下的档位成交
const secondB = order(s, 'buy', 'market', 500).report;
rec('B9', '乙 第二批500 合计(分)', secondB.totalCents, 5024400);
rec('B9', '乙 两批合计(分)', first.report.totalCents + secondB.totalCents, 10030000);
rec('B9', '甲比一次买完少付(分)', 10030000 - (first.report.totalCents + secondA.totalCents), 18000);

// SL1 滑点例子：别人先买走卖一 200 股，小林的 100 股随后到达
let sl = order(book(), 'buy', 'market', 200).state;
const late = order(sl, 'buy', 'market', 100).report;
rec('SL1', '小林100股 合计(分) / 比预期多(分)', [late.totalCents, late.totalCents - 1000200], [1001200, 1000]);

// C1 成本换算：卖出 1,000 股相对中间价的拆分；买卖各 1,000 股的来回成本
rec('C1', '卖1000: 价差一半 / 冲击 (分)', [(10000 - 9998) * 1000, 9998 * 1000 - 9987900], [2000, 10100]);
rec('C1', '买+卖1000 来回成本(分) / 占本金(%)', [10030000 - 9987900, +((10030000 - 9987900) / 10000000 * 100).toFixed(2)], [42100, 0.42]);
rec('C1', '买1000 成本占本金(%)', +((10030000 - 10000000) / 10000000 * 100).toFixed(2), 0.3);

// F1 SEC 第 31 条费用示意：卖出成交额 × 20.60 / 1,000,000（2026-04-04 起适用的费率）
const sale = 9987900; // 分，即 B5 的 $99,879.00
rec('F1', '第31条费用示意(分)', Math.round(sale * 20.60 / 1e6), 206);

// S02-02 场景 6（只复核引用的数字，数据照抄 S02-02 交互方案第 185–186 行）
const thick = OB.create({ asks: [{ id: 'a', owner: 'x', price: 5001, qty: 3000, time: 0 }], bids: [], last: { price: 5000, qty: 100 } });
const thin = OB.create({ asks: [[5005, 100], [5020, 200], [5040, 300], [5080, 400]].map((a, i) => ({ id: 't' + i, owner: 'y' + i, price: a[0], qty: a[1], time: i })), bids: [], last: { price: 5000, qty: 100 } });
const tA = order(thick, 'buy', 'market', 1000).report, tB = order(thin, 'buy', 'market', 1000).report;
rec('B8', '场景6 A/B 合计(分) / B 最新价', [tA.totalCents, tB.totalCents, tB.lastAfter.price], [5001000, 5048500, 5080]);


// ---------- v1.1 新增：上一课小林那 600 股（S02-02 图 2 的订单簿），用来拆 $11 ----------
const nrb = OB.create({
  asks: [[5002, 200], [5003, 100], [5003, 200], [5004, 400], [5006, 600]].map((a, i) => ({ id: 'n' + i, owner: 'z' + i, price: a[0], qty: a[1], time: i })),
  bids: [[5000, 100], [5000, 200], [4999, 500], [4997, 400], [4995, 800]].map((b, i) => ({ id: 'm' + i, owner: 'w' + i, price: b[0], qty: b[1], time: i })),
  last: { price: 5001, qty: 100 }
});
const nrbR = order(nrb, 'buy', 'market', 600).report;
const nrbMid = (5002 + 5000) / 2; // 5001 分
rec('N1', '600股: 合计 / 中间价计值 / 多付 / 价差一半 / 冲击(分) / 占比(%) / 最后一档比卖一贵(分)',
  [nrbR.totalCents, nrbMid * 600, nrbR.totalCents - nrbMid * 600, (5002 - nrbMid) * 600, nrbR.totalCents - 5002 * 600,
    +((nrbR.totalCents - nrbMid * 600) / (nrbMid * 600) * 100).toFixed(2), nrbR.lastAfter.price - 5002],
  [3001700, 3000600, 1100, 600, 500, 0.04, 2]);
rec('N1', '远帆相邻两档差(分)', ASKS.slice(1).map((a, i) => a[0] - ASKS[i][0]), [10, 16, 17, 18]);

// ---------- v1.1 新增：滑点的限价上限、第一批推高的幅度、卖出只到第三档、做市商来回 ----------
const sl2 = order(book(), 'buy', 'market', 200).state;
const cap = order(sl2, 'buy', 'limit', 100, 10005).report;
rec('SL2', '限价100.05: 成交股数 / 挂单股数 / 挂单价', [cap.filledQty, cap.rested && cap.rested.qty, cap.rested && cap.rested.price], [0, 100, 10005]);
rec('B9', '第一批后最新价比原来高(分)', 10028 - 10000, 28);
rec('B5', '卖1000 卖到第几档 / 比中间价少拿(分)', [BIDS.findIndex(b => b[0] === 9975) + 1, 10000 * 1000 - 9987900], [3, 12100]);
rec('MM', '做市商 99.98 买100、100.02 卖100 (分)', (10002 - 9998) * 100, 400);
rec('C1', '十次来回占本金(%)', +(0.42 * 10).toFixed(1), 4.2);

// ---------- v1.1 新增：读取课文，逐个核对数字 ----------
const md = fs.readFileSync(path.join(__dirname, 'S02-03 课文 v1 候选.md'), 'utf8').replace(/\r/g, '');
const body = md.split(/^---$/m).slice(1).join('---').split('### 参考来源')[0];
const tokens = [...new Set(body.match(/\$?\d[\d,]*(?:\.\d+)?%?/g))];
const usd = c => '$' + (c / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const usd0 = c => '$' + (c / 100).toLocaleString('en-US');
// 引擎算出、必须出现在课文里的数字
const computed = [...new Set([
  usd0(10030000), '$100.30', usd(10063), '$0.30', '$0.02', '$0.28', '$20', '$280', '$300',
  usd0(1000200), usd0(999800), '$4', usd(10000),
  ...ASKS.map(a => usd0(a[0] * a[1])),
  '$100.0533', '$100.112', '$99.879', usd(9975), usd0(9987900), '$121', '$101',
  usd0(5001000), '$50.010', usd0(5048500), '$50.485', usd(5080), '$0.475', '$475',
  usd0(5005600), usd0(5006400), usd0(10012000), '$100.12', '$180', usd0(5024400),
  usd0(1001200), '$10', usd0(2000400), '$2.06', '$2', '0.3%', '$421', '0.42%', '4%',
  usd0(3001700), usd0(3000600), '$11', '$6', '$5', '0.04%', '$100,000', '$100,020',
])];
rec('MD', '引擎数字在课文中都出现(缺)', computed.filter(x => !tokens.includes(x)), []);
// 已声明的输入：订单簿价格与股数、档位、小题与情境题的假设、费率、法规编号与日期、番茄类比
const declared = new Set([
  '$100.00', '$99.98', '$100.02', '$100.12', '$100.28', '$100.45', '$100.63', '$100.06', '$100.10', '$100.05', '$100.01', '$100.50', '$0.04', '$4.00',
  '$50.00', '$50.01', '$50.05', '$50.20', '$50.40', '$50.80', '3,000',
  '1', '2', '3', '4', '5', '6', '8', '10', '12', '18', '28', '100', '200', '300', '400', '500', '600', '800', '1,000', '5,000', '2,000', '1,900', '5.5',
  '$20.00', '$20.10', '$0', '$50', '$100', '$0.10', '$10.00', '$10.50', '$0.50',
  '31', '605', '1934', '2023', '2024', '2026', '2027', '04', '$20.60', '$0.000195', '$9.79', '$99,879',
]);
rec('MD', '课文里来历不明的数字', tokens.filter(t => !declared.has(t) && !computed.includes(t)), []);

console.log(out.join('\n'));
console.log('\n全部 ' + out.length + ' 项断言通过');
