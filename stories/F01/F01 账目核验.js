// F01《星期五下午四点》账目核验：node "stories/F01/F01 账目核验.js"
// 从头重算拉金渡州立银行的账，再到正文里逐条找出对应的数字，比对是否一致。任何一条不符即以 1 退出。
// 简化假设（写进核验记录）：所得税率 21%；债券全部归在可供出售类，账上按市价，监管资本不扣未实现损益；
// 杠杆率的分母取第四季度的日均总资产，十一月二十一日以前按 3.96 亿计，之后按各事件后的余额分段计；
// 卖出的债券按市价成交，没有额外折价；不计季度内的经营利润。
'use strict';
const fs = require('fs');
const path = require('path');

const md = fs.readFileSync(path.join(__dirname, 'F01 正文.md'), 'utf8').replace(/\r/g, '');
const story = md.split(/^### 这个故事背后的机制/m)[0];
const text = story.replace(/(\d),(?=\d{3})/g, '$1');

let fails = 0, n = 0;
const ok = (cond, label, detail = '') => {
  n++;
  if (!cond) fails++;
  console.log(`${cond ? '  ✔' : '  ✘'} ${label}${detail ? '  ' + detail : ''}`);
};
const has = (s, label, cond = true, detail = '') => ok(cond && text.includes(s), label, text.includes(s) ? detail : `正文里找不到：「${s}」`);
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
// 中文大写万位数：三千一百万 → 3100（单位：万）
const CN = { 零: 0, 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const cnNum = s => { // 只处理本篇出现的「X千X百X十X」写法
  let total = 0, cur = 0;
  for (const ch of s) {
    if (ch in CN) cur = CN[ch];
    else if (ch === '千') { total += (cur || 1) * 1000; cur = 0; }
    else if (ch === '百') { total += (cur || 1) * 100; cur = 0; }
    else if (ch === '十') { total += (cur || 1) * 10; cur = 0; }
  }
  return total + cur;
};
const wan = v => Math.round(v * 100); // 百万 → 万
const cnWan = (s, v, label) => has(s, label, cnNum(s.replace(/万.*$/, '')) === wan(v), `${s} = ${wan(v)} 万`);
// 正文按十万取整的约数
const wan10 = v => Math.round(v * 10) * 10;
const cnWan10 = (s, v, label) => has(s, label, cnNum(s.replace(/万.*$/, '')) === wan10(v), `${s} ≈ ${(v * 100).toFixed(1)} 万`);

// ---------- 模型（单位：百万美元） ----------
const TAX = 0.21;
// 星期五（2022 年 11 月 18 日）的资产负债表
const CASH = 26.0, FLOOR = 6.0;
const AFS_COST = 96.0, AFS_FV = 84.0;
const LOANS = 272.0, OTHER_A = 14.0;
const ASSETS = CASH + AFS_FV + LOANS + OTHER_A;
const DEPOSITS = 349.0, FHLB = 15.0;
const T1 = 36.0; // 一级资本（不含可供出售债券的未实现损失）
const UNREAL = AFS_COST - AFS_FV;
const AOCI = -UNREAL * (1 - TAX);
const EQUITY = T1 + AOCI; // 按市价的股东权益
const OTHER_L = ASSETS - DEPOSITS - FHLB - EQUITY;
const CORR = 10.0; // 代理行隔夜额度
const INSURED = 0.71;

// 星期一的流出
const OST = 41.5, HOSP = 4.0;
const usable = CASH - FLOOR, gap = OST - usable, RAISE = 30.0;

// 卖债
const sellFV = RAISE, sellCost = sellFV * AFS_COST / AFS_FV, loss = sellCost - sellFV, lossAT = loss * (1 - TAX);
// 贴现窗口
const RATE = 0.04, AG_PRIN = 31.0, AG_LV = 21.7, UST_MV = 8.5, UST_M = 0.98;
const lendable = AG_LV + UST_MV * UST_M;
const daily360 = RAISE * RATE / 360, daily365 = RAISE * RATE / 365;
const DAYS = 22; // 11 月 21 日至 12 月 13 日
const int360 = daily360 * DAYS, int365 = daily365 * DAYS;

// 杠杆率：第四季度 92 天，10 月 1 日至 11 月 20 日 51 天，11 月 21 日至 12 月 31 日 41 天
const Q = 92, PRE = 51, POST = 41;
const avg = segs => segs.reduce((s, [d, a]) => s + d * a, 0) / Q;
// 星期五的预估（只知道奥斯特伦要走，借款或卖债之后资产保持到季末）
const levBorrowF = T1 / avg([[PRE, ASSETS], [POST, ASSETS - OST + RAISE]]);
const levSellF = (T1 - lossAT) / avg([[PRE, ASSETS], [POST, ASSETS - OST]]);
// 实际：借款，医院走 400 万；12 月 13 日用 1,400 万经营贷款回款和 1,600 万新定期存款还清（还款日起资产少 1,400 万）
const LOAN_REPAY = 14.0, NEW_CD = 16.0;
const A_mon = ASSETS - OST - HOSP + RAISE;
const levActual = (T1 - int360 * (1 - TAX)) / avg([[PRE, ASSETS], [22, A_mon], [19, A_mon - LOAN_REPAY]]);
const cashMon = CASH + RAISE - OST - HOSP;
const cashMonGapOnly = CASH + gap - OST - HOSP;

// 存款保险
const uninsured = DEPOSITS * (1 - INSURED);

// ---------- 比对 ----------
console.log('== 资产负债表');
ok(Math.abs(ASSETS - 396) < 1e-9 && /资产将近四亿美元/.test(text), '资产将近四亿（3.96 亿）', `${ASSETS}`);
has('存款三亿四千九百万', '存款写法');
cnWan('一共两千六百万', CASH, '现金 2,600 万');
cnWan('其中六百万不能动', FLOOR, '不能动的底子 600 万');
cnWan('能用的是两千万', usable, '能用 2,000 万');
cnWan('差两千一百五十万', gap, '缺口 = 4,150 − 2,000 = 2,150 万');
cnWan('凑三千万', RAISE, '目标 3,000 万');
cnWan('借的一千五百万还没还', FHLB, '联邦住房贷款银行借款 1,500 万');
cnWan('一千万的隔夜额度', CORR, '代理行额度 1,000 万');
ok(CORR < gap, '代理行额度不够补缺口');
ok(OTHER_L > 0 && OTHER_L < 10, '其他负债为正数（倒算）', `${OTHER_L.toFixed(2)} 百万`);

console.log('== 奥斯特伦');
has('按今天的余额，四千一百五十万', '奥斯特伦 4,150 万', cnNum('四千一百五十') === wan(OST));
ok((text.match(/四千一百五十万/g) || []).length >= 3, '4,150 万前后一致（三处）');

console.log('== 卖债');
cnWan('九千六百万的债券', AFS_COST, '债券买入成本 9,600 万');
cnWan('市价是八千四百万', AFS_FV, '市价 8,400 万');
cnWan('比买进时少了一千二百万', UNREAL, '未实现损失 1,200 万');
cnWan10('实打实要亏四百三十万', loss, '卖 3,000 万市值，实现损失 430 万');
cnWan10('也有三百四十万要从资本里减掉', lossAT, '税后 340 万');
ok(/亏三百多万/.test(text) && lossAT >= 3 && lossAT < 4, '对德怀特说「亏三百多万」');
has('左边一栏写着四百三十万，右边一栏写着三千万', '便笺本两栏', wan10(loss) === 430 && wan(RAISE) === 3000);
cnWan('我们的资本是三千六百万', T1, '一级资本 3,600 万');
check(/不卖，这个季度末大约是 ([\d.]+)%；卖了，掉到 ([\d.]+)%/, '星期五预估的杠杆率：不卖 / 卖', [[levBorrowF * 100, 1], [levSellF * 100, 1]]);
ok(levBorrowF > 0.09 && levSellF < 0.09 && levSellF > 0.08, '不卖在 9% 以上；卖了在 8% 和 9% 之间（有两个季度宽限）');
ok(/十年期国债一年的利息不到百分之二/.test(text), '2020–2021 年十年期国债收益率低于 2%（史实，见核验记录）');

console.log('== 偿付能力');
ok(EQUITY > 26 && EQUITY < 27 && /还剩两千六百多万/.test(text), '按市价的股东权益 2,600 多万', `${EQUITY.toFixed(2)} 百万`);

console.log('== 贴现窗口');
check(/现在是 (\d+)%/, '一级信贷利率 4%', [[RATE * 100, 0]]);
ok(daily360 >= 3000 / 1e6 && daily360 < 4000 / 1e6 && daily365 >= 3000 / 1e6 && /一天三千多美元的利息/.test(text), '一天三千多美元（360 或 365 天计都成立）', `${(daily360 * 1e6).toFixed(0)} / ${(daily365 * 1e6).toFixed(0)}`);
has('四十七笔农业贷款，本金合计三千一百万', '预登记农业贷款本金 3,100 万', cnNum('三千一百') === wan(AG_PRIN));
cnWan('可借的数是两千一百七十万', AG_LV, '农业贷款可借 2,170 万');
ok(Math.abs(AG_LV / AG_PRIN - 0.70) < 1e-9, '可借额 = 本金的 70%（在联储公布的农业贷款折扣区间内，见核验记录）');
cnWan('再押八百五十万市值的国债', UST_MV, '追加国债市值 850 万');
has('按九八折，算八百三十三万', '国债 98% → 833 万', wan(UST_MV * UST_M) === 833);
ok(lendable >= RAISE && lendable - RAISE < 0.1 && /刚好过三千万/.test(text), '合计刚好过三千万', `${lendable.toFixed(2)} 百万`);
ok((text.match(/预先登记的贷款可借两千一百七十万/) || []).length === 1, '联储电话里的可借数与清单一致');

console.log('== 存款保险');
ok(/七成一在联邦存款保险以内/.test(text), '存款保险覆盖七成一');
ok(uninsured > 100 && uninsured < 110 && /剩下的一亿出头/.test(text), '未保险部分一亿出头', `${uninsured.toFixed(2)} 百万`);
ok(/最多保二十五万/.test(text), '保险上限 25 万美元');

console.log('== 星期一');
has('八百五十万国债划进联储', '星期一早上划入的国债与清单一致');
has('三千万到账', '借款 3,000 万到账');
cnWan('四百万，今天', HOSP, '医院转走 400 万');
cnWan('现金还有一千零五十万', cashMon, '收盘现金 = 2,600 + 3,000 − 4,150 − 400');
cnWan('比不能动的底子多四百五十万', cashMon - FLOOR, '高出底子 450 万');
ok(cashMonGapOnly < FLOOR && /只按缺口借两千一百五十万，这时候已经不够了/.test(text), '只借缺口则不够', `${cashMonGapOnly.toFixed(1)} < ${FLOOR}`);

console.log('== 还款与季末');
ok(/二十二天，利息七万多美元/.test(text) && int360 >= 0.07 && int360 < 0.08 && int365 >= 0.07 && int365 < 0.08, '22 天利息七万多', `${(int360 * 1e6).toFixed(0)} / ${(int365 * 1e6).toFixed(0)}`);
ok((new Date(2022, 11, 13) - new Date(2022, 10, 21)) / 864e5 === DAYS, '11 月 21 日到 12 月 13 日是 22 天');
ok(LOAN_REPAY + NEW_CD === RAISE, '还款来源：经营贷款回款 + 新定期存款 = 3,000 万');
ok(/两天以后，联储加息，那个窗口的利率升到 4\.5%/.test(text) && (new Date(2022, 11, 15) - new Date(2022, 11, 13)) / 864e5 === 2, '12 月 15 日一级信贷利率升至 4.5%（还款两天后）');
check(/季末，我们的资本比率是 ([\d.]+)%/, '季末杠杆率', [[levActual * 100, 1]]);

console.log('== 日历与公布');
ok(new Date(2022, 10, 18).getDay() === 5 && new Date(2022, 10, 21).getDay() === 1, '2022 年 11 月 18 日是星期五，21 日是星期一');
ok(/2022-11-21｜30000000｜4\.00%｜2022-12-13 还清/.test(text), '公布的那一行与情节一致');
ok(/2009 年，我回来的第二年/.test(text) && /十三年里/.test(text) && 2022 - 2009 === 13, '2009 年签协议，到 2022 年十三年');
ok(/1985 年，我刚回来那年，你还在念高中/.test(text) && 2022 - 54 + 17 === 1985, '玛琳 54 岁：1985 年 17 岁，在念高中');

console.log(`\n共 ${n} 项，${fails ? fails + ' 项不符' : '全部一致'}`);
process.exit(fails ? 1 : 0);
