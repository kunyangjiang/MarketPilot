// F05《三代人的钱》账目核验：node "stories/F05/F05 账目核验.js"
// 真实比价按史料（出处见核验记录），虚构的家庭账按下面的模型；再到正文里逐条找出对应的数字，比对是否一致。任何一条不符即以 1 退出。
'use strict';
const fs = require('fs');
const path = require('path');

const md = fs.readFileSync(path.join(__dirname, 'F05 正文.md'), 'utf8').replace(/\r/g, '');
const story = md.split(/^### 这个故事背后的机制/m)[0];
const text = story.replace(/(\d),(?=\d{3})/g, '$1'); // 去掉千分位逗号

let fails = 0, n = 0;
const ok = (cond, label, detail = '') => {
  n++;
  if (!cond) fails++;
  console.log(`${cond ? '  ✔' : '  ✘'} ${label}${detail ? '  ' + detail : ''}`);
};
const has = (s, label, cond = true, detail = '') => ok(text.includes(s) && cond, label, text.includes(s) ? detail : `正文里找不到：${s}`);

// ---------- 史料（真实） ----------
const FABI_PER_GY = 3000000;    // 法币 300 万元 = 金圆券 1 元（1948-08-19）
const GOLD_819 = 200, SILVER_819 = 3, COIN_819 = 2, USD_819 = 4;      // 每两黄金 / 每两白银 / 每块银元 / 每 1 美元，金圆券元
const GOLD_1111 = 1000, USD_1111 = 20;                                  // 1948-11-11 修正后
const USD_490201 = 700;         // 1949-02-01 上海，金圆券 / 美元（美国驻沪总领事电报）
const CNY_HOLIDAY_RISE = [200, 300];  // 同一电报：春节期间本地物价上涨 200–300%
const RZ_PRICE = 30;            // 1992 年上海认购证每张 30 元
const RZ_SOLD_WAN = 207;        // 发售两百多万份（207 万余）
const DEPOSIT_1Y = 1.5;         // 2015-10-24 起一年期存款基准利率 1.5%

// ---------- 家庭账（虚构） ----------
const BARS = 2, TAEL_PER_BAR = 1;           // 两根小黄鱼，一两一根
const RZ_BOUGHT = 2, RZ_WINS = 3, RZ_PROFIT = 8460;
const PRINCIPAL = 200000, RATE = 9.6;       // 年化 %
const MOM = 30000;
const PAYMENTS = (12 - 11 + 1) + 12 + 6;   // 2016-11 至 2018-06，每月 1 号前后
const REFUND_PCT = 6.5;
const BORN = { gf: 1924, mom: 1954, wen: 1984 };

const gy = BARS * TAEL_PER_BAR * GOLD_819;
const usd = gy / USD_819;
const buyBack = gy / GOLD_1111;            // 两
const usd49 = gy / USD_490201;
const monthly = PRINCIPAL * RATE / 100 / 12;
const momBack = MOM * (1 + RATE / 100);

console.log('== 1948 年币制改革（史料）');
has(`1 元金圆券顶 ${FABI_PER_GY / 10000} 万元法币`, '法币 300 万元兑 1 元');
has(`黄金每两 ${GOLD_819} 元，白银每两 ${SILVER_819} 元，银元一块 ${COIN_819} 元，美钞一块 ${USD_819} 元`, '8·19 收兑比价');
has('限 9 月 30 日以前换完', '收兑期限');
has('10 月的最后一天，政府宣布放弃限价', '10 月 31 日放弃限价');
has(`黄金每两从 ${GOLD_819} 元改成 ${GOLD_1111} 元，美钞一块从 ${USD_819} 元改成 ${USD_1111} 元`, '11 月 11 日新比价');
ok(GOLD_1111 / GOLD_819 === 5 && USD_1111 / USD_819 === 5, '新比价是旧比价的 5 倍（与王云五所记一致）');
has(`物价又涨了两三倍`, '春节期间物价上涨 200–300%', CNY_HOLIDAY_RISE[0] === 200 && CNY_HOLIDAY_RISE[1] === 300);
has(`2 月 1 日，${USD_490201} 元金圆券才换得到 1 美元`, '1949-02-01 美元汇价');

console.log('== 两根小黄鱼（家庭账）');
has(`两根金条换 ${gy} 块，${gy} 块就是 ${usd} 块美金`, '2 两 × 200 = 400 元 = 100 美元', gy === 400 && usd === 100);
has(`换回一叠金圆券，${gy} 元`, '换回 400 元');
has('只能买回四钱金子', '400 ÷ 1000 = 0.4 两 = 四钱', Math.abs(buyBack - 0.4) < 1e-9);
has('不到六毛钱', '400 ÷ 700 不到 0.6 美元', usd49 < 0.6 && usd49 > 0.5, usd49.toFixed(3));
has('这 400 元，他压在一只饼干听里', '饼干听里是 400 元');

console.log('== 1992 年认购证');
has(`${RZ_PRICE} 元一张，凭身份证买，不限张数`, '每张 30 元、凭身份证、不限量');
has(`从存折上取了 ${RZ_BOUGHT * RZ_PRICE} 元`, '取 60 元', RZ_BOUGHT * RZ_PRICE === 60);
has('排了两个钟头，她买了两张', '买两张', RZ_BOUGHT === 2);
has('一共卖出去两百多万张', '发售 207 万余份', RZ_SOLD_WAN >= 200 && RZ_SOLD_WAN < 300);
has('前后中了三回', '中签三回', RZ_WINS === 3);
has(`三回加在一起，她赚了 ${RZ_PROFIT} 元`, '一年赚 8,460 元');
ok(RZ_PROFIT / RZ_BOUGHT < 5000, '每张平均获利低于阚治东估算的「5000 元以上」（她卖得早，量级可信）', `${RZ_PROFIT / RZ_BOUGHT} 元/张`);

console.log('== 2016–2019 年网贷');
has(`年化 ${RATE}%`, '年化 9.6%');
has(`银行定期一年才 ${DEPOSIT_1Y}%`, '一年期存款基准利率 1.5%');
has(`投进去二十万`, '本金二十万', PRINCIPAL === 200000);
has(`${monthly} 元到账`, '每月利息 1,600 元', monthly === 1600);
has(`已收利息 ${monthly * PAYMENTS} 元，${'二十'}个月，每月 ${monthly}`, '2016-11 至 2018-06 共 20 期 = 32,000 元', PAYMENTS === 20);
has('7 月 1 日，徐雯的手机没有响', '第 21 期（2018-07-01）没有到账');
has(`出借本金 ${PRINCIPAL} 元`, '登记表本金');
has(`尚未收回 ${PRINCIPAL} 元`, '登记表未收回本金');
has(`连本带息取了出来，${momBack} 元`, '母亲 3 万一年后 = 32,880 元', Math.abs(momBack - 32880) < 1e-9);
has(`按每人出借本金的 ${REFUND_PCT}% 发还`, '清退比例 6.5%');
has(`${PRINCIPAL * REFUND_PCT / 100} 元到账`, '200,000 × 6.5% = 13,000 元', PRINCIPAL * REFUND_PCT / 100 === 13000);
has('待收本金 200000.00', '开头 App 首页的待收本金');

console.log('== 年龄与时间');
has(`1948 年夏天，方伯荣${'二十四'}岁`, '外公 1948 年 24 岁', 1948 - BORN.gf === 24);
has('2019 年 4 月走的，九十五岁', '外公 2019 年 95 岁', 2019 - BORN.gf === 95);
has('外公九十二岁了', '外公 2016 年 92 岁', 2016 - BORN.gf === 92);
has('方月琴三十八岁', '母亲 1992 年 38 岁', 1992 - BORN.mom === 38);
has('女儿徐雯八岁', '徐雯 1992 年 8 岁', 1992 - BORN.wen === 8);
has('徐雯三十二岁', '徐雯 2016 年 32 岁', 2016 - BORN.wen === 32);
has('已经九个月打不开了', '2018 年 7 月中旬到 2019 年 4 月约九个月', (2019 * 12 + 4) - (2018 * 12 + 7) === 9);

console.log(`\n共 ${n} 项，${fails ? fails + ' 项不符' : '全部一致'}`);
process.exit(fails ? 1 : 0);
