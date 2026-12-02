// F04《别人的回测》账目核验：node "stories/F04/F04 账目核验.js"
// 从头重算策略的模型，再到正文里逐条找出对应的数字，比对是否一致。任何一条不符即以 1 退出。
// 简化假设（写进核验记录）：收益都按超过现金利息的部分计；波动不随规模变化；
// 成本 = 年换手倍数 × 每买卖一块钱的成本；冲击成本随市场上追这个信号的总资金的平方根上升。
'use strict';
const fs = require('fs');
const path = require('path');

const md = fs.readFileSync(path.join(__dirname, 'F04 正文.md'), 'utf8').replace(/\r/g, '');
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
const same = (x, v, dp) => Math.abs(x - Number(v.toFixed(dp))) < 1e-9;
const check = (re, label, expected) => {
  const got = grab(re, label);
  if (!got) return;
  const bad = expected.map(([v, dp], i) => same(got[i], v, dp) ? null : `第 ${i + 1} 个数：正文 ${got[i]}，模型 ${v.toFixed(dp)}`).filter(Boolean);
  ok(bad.length === 0, label, bad.length ? bad.join('；') : `正文 ${got.join(' / ')}`);
};

// ---------- 模型（单位：百分比 / 年；规模单位：百万澳元） ----------
const TURNOVER = 40;        // 一年买卖总额 ÷ 本金
const VOL = 5.9;            // 年化波动（回测与按规模推算时）
const BORROW0 = 0.3;        // 借券费用占本金，回测与头一年
const BORROW1 = 0.7;        // 最近十三个星期
const LIVE = 60;            // 现有规模：公司 20 + 凯勒林 40
const C0 = 6, K = 6;        // 每买卖一块钱的成本（基点）= C0 + K × √(总规模 / 60)
const cost = S => C0 + K * Math.sqrt(S / LIVE);
const drag = bp => TURNOVER * bp / 100;   // 百分点 / 年
const SIGNAL = 20.375;      // 信号从消息出来到第五天的全部「慢一拍」收益，换算成年化
const PRE0 = 0.20, PRE1 = 0.70;           // 下午一点下单前已走完的比例：以前 / 最近
const GROSS = SIGNAL * (1 - PRE0);        // 回测毛收益
const net = (S, gross = GROSS, borrow = BORROW0) => gross - drag(cost(S)) - borrow;
const sharpe = S => net(S) / VOL;

const btNet = net(LIVE), btSharpe = btNet / VOL;
// 容量：夏普降到 1 的总规模
const capS = LIVE * Math.pow(((GROSS - BORROW0 - VOL) / TURNOVER * 100 - C0) / K, 2);
// 最近十三个星期
const COST_LIVE = 23;
const grossNow = SIGNAL * (1 - PRE1);
const recentAnnual = grossNow - drag(COST_LIVE) - BORROW1;
const recent13w = recentAnnual * 13 / 52;

// 凯勒林
const SEED = 40, Y1 = 10.6;
const stakeA = SEED * (1 + Y1 / 100) * (1 + recent13w / 100);     // 第一个坏日子前
const BAD1 = 1.9, BAD2 = 1.2, WORST_BT = 1.1;
const loss1 = stakeA * BAD1 / 100;
const AFTER = -3.6;  // 从第二个星期到月底赎回的累计收益（含两次坏日子与回补）
const stakeEnd = stakeA * (1 + AFTER / 100);
const totalGain = (stakeEnd / SEED - 1) * 100;
const giveBack = (SEED * (1 + Y1 / 100) - stakeEnd) / (SEED * Y1 / 100);

// 梅罗
const MERROW = 300, KELLERIN_ADD = 340, KELLERIN_SMALL = 200;

// ---------- 比对 ----------
console.log('== 开盘两分钟');
ok(/成交了 93 万澳元，价格跌了 4\.1%/.test(text) && 93 / 280 > 0.3 && 93 / 280 < 0.36 && /平常一天的成交量去了三分之一/.test(text), '93 万约为平常一天成交（取 280 万）的三分之一');
ok(/成交 93 万，跌 4\.1%/.test(text), '日志与正文一致：93 万、4.1%');

console.log('== 回测');
check(/扣掉成本以前，这个规则一年能赚 ([\d.]+)%/, '回测毛收益', [[GROSS, 1]]);
ok(/大约是本金的四十倍/.test(text) && TURNOVER === 40, '年换手四十倍');
check(/按每买卖一块钱付 (\d+) 个基点算/, '回测成本假设（基点）', [[cost(LIVE), 0]]);
ok(drag(cost(LIVE)) > 4.5 && drag(cost(LIVE)) < 5 && /一年就吃掉将近五个百分点/.test(text), '成本一年吃掉将近五个百分点', `${drag(cost(LIVE)).toFixed(2)}`);
check(/剩下 ([\d.]+)%，夏普比率 ([\d.]+)。/, '回测净收益 / 夏普', [[btNet, 1], [btSharpe, 1]]);
check(/对一个策略来说，([\d.]+) 是很少见的数/, '「1.9 很少见」与回测夏普一致', [[btSharpe, 1]]);
check(/它最糟的一天亏了 ([\d.]+)%/, '回测最糟一天', [[WORST_BT, 1]]);
check(/三年，年化 ([\d.]+)%，夏普 ([\d.]+)。/, '样本外三年', [[9.8, 1], [1.7, 1]]);
ok(9.8 < btNet && 1.7 < btSharpe && /样本外本来就该差一点/.test(text), '样本外比样本内差一点');

console.log('== 资金与提案');
check(/自己的 (\d+) 万澳元放进这个策略/, '公司自有资金', [[20 * 100, 0]]);
check(/又放进 (\d+) 万试水/, '凯勒林试水', [[SEED * 100, 0]]);
ok(20 + SEED === LIVE && /卡尔德角的 6000 万/.test(text), '20 + 40 = 6,000 万');
check(/上线头一年，赚了 ([\d.]+)%/, '头一年实盘', [[Y1, 1]]);
ok(Math.abs(Y1 - btNet) < 1, '头一年与回测「几乎一模一样」', `${Y1} vs ${btNet.toFixed(2)}`);
check(/再加 ([\d.]+) 亿澳元/, '新增 3.4 亿', [[KELLERIN_ADD / 100, 1]]);
const fee = KELLERIN_ADD * 0.009;
ok(/按 0\.9% 的管理费，这笔钱一年能带来三百多万/.test(text) && fee >= 3 && fee < 4, '管理费三百多万', `${(fee * 100).toFixed(0)} 万`);
ok(capS > 550 && capS < 650 && /规模到 6 亿左右，夏普会降到 1/.test(text), '容量：夏普降到 1 时约 6 亿', `${capS.toFixed(0)} 百万`);
ok(LIVE + KELLERIN_ADD === 400 && /一共 4 亿/.test(text), '6,000 万 + 3.4 亿 = 4 亿');
check(/预计年化 ([\d.]+)%，夏普 ([\d.]+)。/, '4 亿时的预计', [[net(400), 1], [sharpe(400), 2]]);

console.log('== 成本表与七成');
check(/实际付出的成本是 (\d+) 个基点，比回测里假设的 (\d+) 个/, '成本 23 vs 12 基点', [[COST_LIVE, 0], [cost(LIVE), 0]]);
ok(COST_LIVE / cost(LIVE) > 1.8 && COST_LIVE / cost(LIVE) < 2 && /多了将近一倍/.test(text), '多了将近一倍', `${(COST_LIVE / cost(LIVE)).toFixed(2)} 倍`);
check(/借券费，从一年 ([\d.]+)% 涨到 ([\d.]+)%/, '柯里根借券费', [[0.4, 1], [6.5, 1]]);
ok(/以前是两成。最近十三个星期，是七成。/.test(text) && PRE0 === 0.2 && PRE1 === 0.7, '下单前已走完：两成 → 七成');
ok(/剩下的三成，还要再付翻了一倍的成本/.test(text) && Math.abs(1 - PRE1 - 0.3) < 1e-9, '剩下三成');
check(/这十三个星期，策略亏了 ([\d.]+)%/, '最近十三个星期', [[-recent13w, 1]]);
ok(recentAnnual < 0, '按最近的成本和速度，策略年化为负', `${recentAnnual.toFixed(2)}%`);

console.log('== 两个没有新闻的日子');
check(/到收盘，他的组合亏了 ([\d.]+)%/, '第一个坏日子', [[BAD1, 1]]);
ok(BAD1 / WORST_BT > 1.6 && BAD1 / WORST_BT < 2 && /比回测十五年里最糟的那一天还多出将近一倍/.test(text), '比最糟一天多出将近一倍', `${(BAD1 / WORST_BT).toFixed(2)} 倍`);
check(/今天亏了 (\d+) 万/, '凯勒林第一次损失', [[loss1 * 100, 0]]);
ok(stakeA > 40 && stakeA < 50 && /我们那四千多万/.test(text), '凯勒林的钱此时是四千多万', `${stakeA.toFixed(2)} 百万`);
check(/组合又亏了 ([\d.]+)%/, '第二个坏日子', [[BAD2, 1]]);
const l2 = grab(/又少了 (\d+) 万/, '凯勒林第二次损失');
if (l2) ok(l2[0] >= Math.floor(42.5 * BAD2) && l2[0] <= Math.ceil(stakeA * BAD2), '第二次损失按当时四千二三百万到四千三百多万算', `正文 ${l2[0]} 万，区间 ${(42.5 * BAD2).toFixed(1)}–${(stakeA * BAD2).toFixed(1)}`);
const both = grab(/凯勒林的钱亏掉的 (\d+) 万/, '两次合计');
if (both && l2) ok(both[0] === Math.round(loss1 * 100) + l2[0], '两次合计 = 83 + 52', `${both[0]}`);

console.log('== 梅罗');
check(/交易成本按 (\d+) 亿澳元规模估算/, '梅罗的成本假设规模', [[MERROW / 100, 0]]);
ok(MERROW + LIVE === 360 && /已经是 3\.6 亿/.test(text), '3 亿 + 6,000 万 = 3.6 亿');
ok(MERROW + LIVE + KELLERIN_ADD === 700 && /再加凯勒林那 3\.4 亿，就是 7 亿/.test(text), '再加 3.4 亿 = 7 亿');
ok(700 > capS && /他自己算的容量是 6 亿/.test(text), '7 亿超过容量 6 亿');
ok(sharpe(700) < 1, '按模型，7 亿时夏普低于 1', `${sharpe(700).toFixed(2)}`);
ok(MERROW / LIVE === 5 && /规模大约是他们的五倍/.test(text), '梅罗约为卡尔德角的五倍');

console.log('== 第二封信');
check(/首期规模从 ([\d.]+) 亿降到 (\d+) 亿，到 ([\d.]+) 亿的总规模时，预计夏普 ([\d.]+)/, '缩小后的提案', [[KELLERIN_ADD / 100, 1], [KELLERIN_SMALL / 100, 0], [(LIVE + KELLERIN_SMALL) / 100, 1], [sharpe(LIVE + KELLERIN_SMALL), 1]]);
ok(/讲第九页：成本、规模、夏普，2 亿，容量 6 亿/.test(text), '委员会上讲的是 2 亿、容量 6 亿');

console.log('== 时间线');
ok(/「十七个星期了。」/.test(text), '布里斯班之夜：13 + 4 = 17 个星期');
ok(/「两个星期前，」/.test(text), '面试（第三周星期二）到委员会（第五周星期四）约两个星期');
ok(/上星期四我们全球降了一次杠杆/.test(text), '梅罗降杠杆的「上星期四」= 第一个坏日子');
// 二月第二个星期一 + 31 天 = 三月第二个星期四：例如二月九日星期一（非闰年、三月一日星期日）→ 三月十二日
const d = new Date(Date.UTC(2026, 1, 9)); const ic = new Date(Date.UTC(2026, 2, 12));
ok(d.getUTCDay() === 1 && ic.getUTCDay() === 4 && (ic - d) / 864e5 === 31 && Math.ceil(ic.getUTCDate() / 7) === 2 && Math.ceil(d.getUTCDate() / 7) === 2, '二月第二个星期一后第五周的星期四，可以是三月第二个星期四');
ok(/上线十九个月，前十二个月和回测一致，之后七个月/.test(text) && 12 + 7 === 19, '上线十九个月 = 12 + 7');

console.log('== 凯勒林的结果');
check(/那 4000 万一共赚了 ([\d.]+)%/, '凯勒林总收益', [[totalGain, 1]]);
ok(giveBack > 0.4 && giveBack < 0.5 && /吐回去将近一半/.test(text), '后四个多月吐回将近一半', `${(giveBack * 100).toFixed(0)}%`);
ok(/月底，凯勒林把钱赎了回去。从放进来到拿回去，那 4000 万一共赚了/.test(text), '赎回：收益按投入的 4,000 万本金计');

console.log(`\n共 ${n} 项，${fails ? fails + ' 项不符' : '全部一致'}`);
process.exit(fails ? 1 : 0);
