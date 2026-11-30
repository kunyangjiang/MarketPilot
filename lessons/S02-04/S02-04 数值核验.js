// S02-04 数值核验：课文与图里用到的每一个数字。内部文件，不进入发布目录
// 运行：node "lessons/S02-04/S02-04 数值核验.js"
// 本课不需要撮合引擎，全部为算术。期望值手写，计算部分独立算一遍；
// 最后读入课文，断言课文里出现的每一个数字都在这里核过，并且课文里没有这里没列出的数字（v1.1 改写，2026-11-29）
'use strict';
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').split('\r').join('');
const lesson = read('S02-04 课文 v1 候选.md');
const body = lesson.split(/^---\s*$/m).slice(1).join('\n').split(/^### 参考来源/m)[0];
const inL = s => assert.ok(body.includes(s), '课文缺「' + s + '」');
const notL = s => assert.ok(!body.includes(s), '课文不应再有「' + s + '」');
let n = 0; const ok = () => n++;

/* ---------- N1 小林 600 股（照抄 S02-02 v5 课文图 3：B 200@$50.02；C 100、G 200@$50.03；D 100@$50.04） ---------- */
const fills = [[5002, 200], [5003, 300], [5004, 100]]; // 美分
const qty = fills.reduce((a, f) => a + f[1], 0);
const cents = fills.reduce((a, [p, q]) => a + p * q, 0);
assert.equal(qty, 600); assert.equal(cents, 3001700);
assert.equal((cents / qty / 100).toFixed(4), '50.0283');
['十点整，他在那个假设账户里市价买入 600 股北岭电池', '合计 $30,017，平均每股 $50.0283', '他付 $30,017，对方交 600 股', '小林欠对方 $30,017，对方欠小林 600 股',
  '「买入 600 股北岭电池，$30,017」', '「卖出 600 股北岭电池，$30,017」', '一边写 600 股、一边写 500 股', '扣他 $30,017', '卖出这 600 股',
  '把 600 股交过来', '小林这 600 股的所有权', '小林持有 600 股', '「T 日 10:00 · 成交 · 600 股 · $30,017」'].forEach(inL); ok();

/* ---------- CCP 例子与连线数 ---------- */
['每股 $100 买入', '价格跌到了 $20', '以 $100 卖出', '已经跌到 $20 的市场', '价格跌到 $20」的例子'].forEach(inL);
const pairs = k => k * (k - 1) / 2;
assert.deepEqual([pairs(4), pairs(10), pairs(100)], [6, 45, 4950]);
['只有 4 家券商', '就有 6 对双边关系', '只剩 4 条线', '10 家券商，双边关系是 45 对，连到中间的线是 10 条', '100 家券商，双边关系是 4,950 对，连到中间的线仍然只有 100 条'].forEach(inL); ok();

/* ---------- N6 净额轧差（虚构） ---------- */
const trades = [{ side: +1, q: 600, c: 3001700 }, { side: -1, q: 1000, c: 5005000 }, { side: +1, q: 300, c: 1501200 }];
const netQ = trades.reduce((a, t) => a + t.side * t.q, 0);
const netC = trades.reduce((a, t) => a - t.side * t.c, 0);
assert.equal(netQ, -100); assert.equal(netC, 502100);
const inQ = trades.filter(t => t.side > 0).reduce((a, t) => a + t.q, 0), outQ = 1000;
const payC = trades.filter(t => t.side > 0).reduce((a, t) => a + t.c, 0);
assert.deepEqual([inQ, outQ, payC], [900, 1000, 4502900]);
['| 小林 | 买入 | 600 | $30,017 |', '| 另一位客户 | 卖出 | 1,000 | $50,050 |', '| 第三位客户 | 买入 | 300 | $15,012 |',
  '要收进 900 股、交出 1,000 股，付出 $45,029、收进 $50,050', '+600 + 300 − 1,000 = −100', '净交出 100 股',
  '−$30,017 − $15,012 + $50,050 = +$5,021', '净收进 $5,021', '交出 100 股，收进 $5,021',
  '凑齐要交出去的 1,000 股，再等那 900 股收进来', '只是净交出的 100 股'].forEach(inL);
assert.equal(1000 - 900, 100); // 新增一段：逐笔要先凑 1,000 股，轧差后只备 100 股
ok();

/* ---------- 来源数字：DTCC CNS 页面（2026 年第三季度，2026-11-29 复读） ---------- */
const CNS = { nettingRate: 98.6, avgMarginBn: 18.3 };
inL('2026 年第三季度统计中，CNS 的轧差率约为 98.6%');
assert.equal(Math.round(CNS.avgMarginBn * 10), 183);
inL('2026 年第三季度统计里，NSCC 的平均保证金要求约为 183 亿美元'); ok();

/* ---------- 结算周期：SEC 新闻稿 2023-29、2017-68 ---------- */
['2023 年 2 月通过规则修订', '从 T+2 缩短为 T+1，自 2024 年 5 月 28 日起执行', '2017 年 9 月 5 日起，标准结算周期才从 T+3 改成 T+2'].forEach(inL);
// 「不到七年里的第二次缩短」：2017-09-05 → 2024-05-28
const yrs = (Date.UTC(2024, 4, 28) - Date.UTC(2017, 8, 5)) / (365.25 * 864e5);
assert.ok(yrs > 6 && yrs < 7); inL('不到七年里的第二次缩短');
// N7 周四→周五，周五→下周一（不考虑假日）
function tPlus1(d) { const x = new Date(d); do { x.setUTCDate(x.getUTCDate() + 1); } while ([0, 6].includes(x.getUTCDay())); return x.toISOString().slice(0, 10); }
assert.deepEqual([tPlus1('2026-11-19'), tPlus1('2026-11-20')], ['2026-11-20', '2026-11-23']);
['周四上午成交，周五就完成结算', '周五成交，要等到下周一', '小林在周五上午买入股票', 'C. 下周一'].forEach(inL); ok();

/* ---------- 保证金：SEC 2021 年 10 月报告第 14、31 页 ---------- */
inL('99% 的置信水平');
const call = { members: 36, mtm: 21, special: 48, specialMembers: 18, total: 69, required: 255 }; // 亿美元
assert.equal(call.mtm + call.special, call.total);
const before = call.required - call.total;
assert.equal(before, 186);
assert.equal(Math.round(call.total / before * 100), 37);
['2021 年 1 月 27 日', '追缴了 69 亿美元', '保证金总额升到 255 亿美元', '会员有 36 个', '21 亿是按市价重估', '48 亿是一项特别收费，涉及 18 个会员',
  '用 255 亿减去 69 亿', '约为 186 亿美元，一天之内高出约 37%'].forEach(inL);
// 已核定的一句（2026-11-29 改正读法：附加费约 22 亿，加上 14 亿，总额约 37 亿，为 14 亿的两倍多）
inL('如果没有豁免，一家零售券商当天要缴的钱，会因为这项费用变成它 14 亿美元保证金要求的两倍多。');
assert.ok((14 + 22) / 14 > 2);
['1 月 28 日', '2 月 2 日'].forEach(inL);
notL('翻倍'); notL('几个小时'); ok();

/* ---------- 违约：SEC Release 34-83748（2018-07-31） ---------- */
['SEC 2018 年公布', '不少于其留存收益的 25%', '1. 先用违约会员', '2. 不够的话', '3. 还不够'].forEach(inL); ok();

/* ---------- 中国对照 ---------- */
['证监会 2022 年推进货银对付改革', 'T 日完成证券划转、T+1 日完成资金交收'].forEach(inL); ok();

/* ---------- 图块里的步数 ---------- */
['第 7 步', '第 2—6 步'].forEach(inL); assert.ok(/分步图，3 步/.test(body) && /分步图，4 步/.test(body)); ok();

/* ---------- 课文里的每一个数字都在上面核过 ---------- */
const allowed = new Set(['600', '30,017', '50.0283', '10', '00', '1', '500', '2', '3', '4', '5', '6', '7', '100', '20', '45', '4,950', '1,000',
  '50,050', '300', '15,012', '900', '45,029', '5,021', '2026', '98.6', '2023', '2024', '28', '2017', '9', '99', '183', '2021', '27', '69', '255',
  '36', '21', '48', '18', '186', '37', '14', '2018', '25', '2022']);
const found = [...new Set((body.match(/\d[\d,.]*\d|\d/g) || []))];
const extra = found.filter(x => !allowed.has(x));
assert.deepEqual(extra, [], '课文出现了未核验的数字：' + extra.join('、'));
ok();

/* ---------- 删去的内容不再出现；要点不抄正文数字 ---------- */
['简短的回答', '几个容易混在一起的说法', '回到那行小字', '第 1 课', '本课最后'].forEach(notL);
const keys = lesson.split('### 本课要点')[1].split('### 参考来源')[0];
assert.ok(!/\d/.test(keys.replace(/T\+1/g, '')), '本课要点除「T+1」外不应出现数字');
assert.ok(!/[“”]/.test(lesson), '引号应统一为「」');
ok();

console.log('S02-04 数值核验：全部 ' + n + ' 组断言通过');
