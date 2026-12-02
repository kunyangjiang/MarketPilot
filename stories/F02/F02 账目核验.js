// F02《报价消失的二十分钟》账目核验：node "stories/F02/F02 账目核验.js"
// 用一个简化的 Xetra 订单簿从头推演那二十分钟（止损触发、连续交易撮合、波动中断、集合竞价定价），
// 再到正文里逐条找出对应的数字，比对是否一致。任何一条不符即以 1 退出。
// 简化假设（写进核验记录）：同一价位的止损单合并成一张单子，按止损价从高到低依次进入；
// 动态价格区间取上下 5%，以每张进来的订单撮合前的最近成交价为准；波动中断结束时的撮合走廊取上下 10%；
// 静态价格区间不起作用（参数设得够宽）；不计手续费和期货盈亏；按收盘价计损益。
'use strict';
const fs = require('fs');
const path = require('path');

const md = fs.readFileSync(path.join(__dirname, 'F02 正文.md'), 'utf8').replace(/\r/g, '');
const text = md.split(/^### 这个故事背后的机制/m)[0].replace(/(\d),(?=\d{3})/g, '$1');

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
const CN = { 零: 0, 一: 1, 两: 2, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
const cnNum = s => { // 只处理本篇出现的「X万X千X百X十X」写法
  let total = 0, sec = 0, cur = 0;
  for (const ch of s) {
    if (ch in CN) cur = CN[ch];
    else if (ch === '千') { sec += (cur || 1) * 1000; cur = 0; }
    else if (ch === '百') { sec += (cur || 1) * 100; cur = 0; }
    else if (ch === '十') { sec += (cur || 1) * 10; cur = 0; }
    else if (ch === '万') { total += (sec + cur || 1) * 10000; sec = 0; cur = 0; }
  }
  return total + sec + cur;
};
const cnHas = (s, v, label) => {
  const num = s.match(/[零一两二三四五六七八九十百千万]+/)[0];
  has(s, label, cnNum(num) === v, `${num} = ${v}`);
};
const r2 = x => Math.round(x * 100) / 100;

// ---------- 参数 ----------
const DYN = 0.05, CORRIDOR = 0.10, LIMIT = 20000, SLICE = 1000;
const MQV_EUR = 5000, MAXSPREAD = 0.04, WEEK_CLOSE = 24.20;
const DESK_YTD = 410000, MINI_DAX_EUR = 105000;
// 约纳斯接下的九笔（每笔一千股）
const FILLS = [24.10, 24.00, 23.90, 23.80, 23.70, 23.60, 23.45, 23.35, 23.20];
// 散户止损（同价位合并），迪特里希的 500 股在 21.00 里
const STOPS0 = [[23.00, 2600], [22.50, 1800], [22.00, 4200], [21.50, 2500], [21.00, 3400], [20.50, 1200], [20.00, 3300], [19.00, 900], [18.00, 700]];
// 他撤单后订单簿上别人的买单
const BOOK0 = [[23.00, 400], [22.80, 300], [22.00, 500], [21.60, 1200], [21.20, 1400], [20.90, 300], [20.60, 400], [19.00, 1000]];
// 第二次中断里陆续进来的买单
const LOWBALL = [[15.00, 1200], [12.40, 300]];
const AFTER_NEWS = [[18.00, 1500], [17.80, 2000], [17.50, 2500]];
const MY_BID = [18.60, 11000, 'me'], MY_ASK = 19.30;
const CLOSE = 21.60, EBIT0 = 38, EBIT1 = 34;

// ---------- 订单簿 ----------
const book = BOOK0.map(([p, q]) => ({ p, q, who: 'other' }));
let stops = STOPS0.map(([s, q]) => ({ s, q }));
const trades = [];
let last = FILLS[FILLS.length - 1];
const sortBook = () => book.sort((a, b) => b.p - a.p);
const trigger = () => { // 已成交价里最低的那个，触发止损价不低于它的止损单
  const low = Math.min(...trades.map(t => t.p));
  const hit = stops.filter(x => x.s >= low).sort((a, b) => b.s - a.s);
  stops = stops.filter(x => x.s < low);
  return hit.map(x => ({ q: x.q, tag: 'stop ' + x.s }));
};
// 连续交易：一串市价卖单依次进入。返回 { vi: 剩余卖单 } 或 { vi: null }
function continuous(queue) {
  while (queue.length) {
    const o = queue.shift();
    const ref = last;
    while (o.q > 0) {
      sortBook();
      const b = book.find(x => x.q > 0);
      if (!b || Math.abs(b.p / ref - 1) > DYN) { return { vi: [o, ...queue, ...trigger()], ref: last, next: b ? b.p : null }; }
      const q = Math.min(o.q, b.q);
      b.q -= q; o.q -= q;
      trades.push({ p: b.p, q, buyer: b.who, phase: 'cont' });
      last = b.p;
    }
    queue.push(...trigger());
  }
  return { vi: null };
}
// 集合竞价：卖方全是市价单，返回价格与成交
function auctionPrice(sellQty) {
  sortBook();
  const bids = book.filter(x => x.q > 0);
  let cum = 0;
  for (const b of bids) { cum += b.q; if (cum >= sellQty) return { price: b.p, exec: sellQty }; }
  return { price: bids[bids.length - 1].p, exec: cum };
}
function runAuction(sellQty, price) {
  let left = sellQty; sortBook();
  for (const b of book) {
    if (b.p < price || left === 0) continue;
    const q = Math.min(left, b.q); b.q -= q; left -= q;
    trades.push({ p: price, q, buyer: b.who, phase: 'auction' });
  }
  last = price;
  return sellQty - left;
}

// ---------- 推演 ----------
const myAvg1 = FILLS.reduce((s, x) => s + x, 0) / FILLS.length;
const myQty1 = FILLS.length * SLICE;

// 15:53:10 第十笔卖单撞进空了的订单簿
let r = continuous([{ q: SLICE, tag: 'algo' }]);
const sweep = trades.map(t => [t.p, t.q]);
const vi1Trigger = r;
const vi1Sell = r.vi.reduce((s, o) => s + o.q, 0);
const a1 = auctionPrice(vi1Sell);
const vi1InCorridor = Math.abs(a1.price / vi1Trigger.ref - 1) <= CORRIDOR;
runAuction(vi1Sell, a1.price);
const before2 = trades.length;
const wave2 = trigger();
const wave2Qty = wave2.reduce((s, o) => s + o.q, 0);
r = continuous(wave2);
const wave2Cont = trades.slice(before2).filter(t => t.phase === 'cont').reduce((s, t) => s + t.q, 0);
const vi2Ref = r.ref, vi2Next = r.next;
const vi2Sell = r.vi.reduce((s, o) => s + o.q, 0);
const stops21Qty = STOPS0.find(x => x[0] === 21.00)[1];
// 第二次中断：只有 19.00 → 捡便宜的单子 → 公告后的买单
const ind0 = auctionPrice(vi2Sell);
book.push(...LOWBALL.map(([p, q]) => ({ p, q, who: 'other' })));
const indLow = auctionPrice(vi2Sell);
book.push(...AFTER_NEWS.map(([p, q]) => ({ p, q, who: 'other' })));
const indNews = auctionPrice(vi2Sell);
const othersBids = book.filter(x => x.q > 0).reduce((s, x) => s + x.q, 0);
const extended = Math.abs(indLow.price / vi2Ref - 1) > CORRIDOR;
book.push({ p: MY_BID[0], q: MY_BID[1], who: MY_BID[2] });
const indMe = auctionPrice(vi2Sell);
const aboveMe = book.filter(x => x.p >= MY_BID[0] && x.who !== 'me').reduce((s, x) => s + x.q, 0);
const before3 = trades.length;
runAuction(vi2Sell, indMe.price);
const myAuction = trades.slice(before3).filter(t => t.buyer === 'me').reduce((s, t) => s + t.q, 0);
const before4 = trades.length;
r = continuous(trigger());
const wave3 = trades.slice(before4);
const wave3Qty = wave3.reduce((s, t) => s + t.q, 0);
const wave3Low = Math.min(...wave3.map(t => t.p));
const myCont = wave3.filter(t => t.buyer === 'me').reduce((s, t) => s + t.q, 0);
const myQty2 = myAuction + myCont;
const pnl1 = (CLOSE - myAvg1) * myQty1, pnl2 = (CLOSE - MY_BID[0]) * myQty2;

// ---------- 比对 ----------
console.log('== 平时的报价与做市义务');
check(/买 (\d+\.\d+)、(\d+\.\d+)、(\d+\.\d+)，卖 (\d+\.\d+)、(\d+\.\d+)、(\d+\.\d+)/, '三层买卖报价', [[24.10, 2], [24.00, 2], [23.90, 2], [24.30, 2], [24.40, 2], [24.50, 2]]);
ok(/中间两毛钱的价差/.test(text) && r2(24.30 - 24.10) === 0.20, '价差两毛');
const mqvShares = Math.ceil(MQV_EUR / WEEK_CLOSE);
ok(/两边各挂五千欧元，按现在的价格是两百来股/.test(text) && mqvShares >= 200 && mqvShares < 300, '最低报价量五千欧元 = 两百来股', `${mqvShares} 股`);
ok(/他平时每边挂六千股，将近是规则的三十倍/.test(text) && 6000 / mqvShares > 25 && 6000 / mqvShares < 30, '每边六千股，将近三十倍', `${(6000 / mqvShares).toFixed(1)} 倍`);
check(/相差不超过 (\d+)%/, '最大价差 4%', [[MAXSPREAD * 100, 0]]);

console.log('== 下午的九笔');
const seq = [...text.matchAll(/成交 (24\.10)|又是一千股，(24\.00)|一千股，(23\.90)/g)].map(m => Number(m[1] || m[2] || m[3]));
ok(JSON.stringify(seq) === JSON.stringify(FILLS.slice(0, 3)), '前三笔成交价', seq.join(' / '));
check(/第九笔，(\d+\.\d+)。九千股，平均成本 (\d+\.\d+)/, '第九笔与平均成本', [[FILLS[8], 2], [myAvg1, 2]]);
ok(/三点五十一分，他手里有了八千股/.test(text), '三点五十一分八千股');
const hedgeRatio = 2 * MINI_DAX_EUR / (8000 * FILLS[7]);
ok(/两手迷你 DAX 期货，一手合十万五千欧元/.test(text) && hedgeRatio > 0.9 && hedgeRatio < 1.2, '两手期货与股票市值差不多', `期货 / 股票 = ${hedgeRatio.toFixed(2)}`);
ok(/两万股，每股亏二十块出头，就是他们这张交易台今年到现在赚的全部：四十一万欧元/.test(text) && DESK_YTD / LIMIT > 20 && DESK_YTD / LIMIT < 21, '满额两万股、每股亏二十块出头 = 四十一万', `${DESK_YTD / LIMIT}`);

console.log('== 撤单之后：第一次波动中断');
check(/23\.00 有四百股，22\.80 三百股，再往下是 22\.00 的五百股/, '撤单后的订单簿', []);
ok(JSON.stringify(sweep) === JSON.stringify([[23.00, 400], [22.80, 300]]) && /四百股成交在 23\.00，三百股成交在 22\.80。剩下三百股/.test(text), '第十笔：400 股成交在 23.00，300 股在 22.80，剩 300', JSON.stringify(sweep));
ok(vi1Trigger.next === 22.00 && Math.abs(22.00 / 23.20 - 1) > DYN && /下一个价是 22\.00，离这笔卖单进来之前的成交价 23\.20 差了 5% 还多/.test(text), '22.00 跳出 23.20 上下 5%', `${((22.00 / 23.20 - 1) * 100).toFixed(2)}%`);
check(/福斯坎普这只股票是上下 (\d+)%/, '动态区间 5%', [[DYN * 100, 0]]);
cnHas('卖方多出两千九百股市价单', vi1Sell, '第一次中断卖方：剩下 300 + 23.00 止损');
check(/竞价结束：(\d+\.\d+)，两千九百股/, '第一次中断价格', [[a1.price, 2]]);
ok(a1.exec === vi1Sell && vi1InCorridor, '2,900 股全部成交，价格在撮合走廊之内', `${a1.price} 对 ${vi1Trigger.ref}`);
ok(wave2Qty === 8500 && /22\.50、22\.00、21\.50 的止损同时被触发，八千五百股市价单/.test(text), '21.20 触发三档止损，八千五百股', `${wave2Qty}`);
ok(wave2Cont === 900 && /21\.20 剩下的两百股、20\.90 的三百股、20\.60 的四百股/.test(text), '连续交易里成交 200 + 300 + 400', `${wave2Cont}`);
ok(/21\.00 的止损也被触发了，又是三千四百股/.test(text) && stops21Qty === 3400 && trades.some(t => t.p <= 21.00), '21.00 止损 3,400 股');
ok(vi2Next === 19.00 && Math.abs(19.00 / vi2Ref - 1) > DYN && /最近的一张买单在 19\.00/.test(text), '19.00 跳出 20.60 上下 5%，第二次中断', `${((19.00 / vi2Ref - 1) * 100).toFixed(2)}%`);

console.log('== 第二次波动中断');
cnHas('卖方多出一万一千股', vi2Sell, '第二次中断卖方 = 8,500 − 900 + 3,400');
ok(ind0.price === 19.00, '起初只有 19.00 一千股，预估价 19.00');
ok(indLow.price === 12.40 && /预估成交价跳到 12\.40/.test(text), '捡便宜的单子进来后预估价 12.40');
ok(extended && /12\.40 离 20\.60 太远/.test(text) && vi2Ref === 20.60, '12.40 在 20.60 上下 10% 之外，中断延长', `${((12.40 / vi2Ref - 1) * 100).toFixed(1)}%`);
check(/从三千八百万欧元下调到三千四百万/, '利润预期 38 → 34（百万）', []);
const fair = 24.20 * EBIT1 / EBIT0;
ok(/利润少了一成多/.test(text) && 1 - EBIT1 / EBIT0 > 0.1 && 1 - EBIT1 / EBIT0 < 0.2, '利润少了一成多', `${((1 - EBIT1 / EBIT0) * 100).toFixed(1)}%`);
ok(/大概在二十一块多/.test(text) && fair >= 21 && fair < 22, '按比例二十一块多', fair.toFixed(2));
cnHas('所有人的买单是八千五百股', othersBids, '公告后别人的买单合计');
has('还是比卖单少两千五', '比卖单少两千五', vi2Sell - othersBids === 2500, `${vi2Sell - othersBids}`);
ok(indNews.price === 12.40, '公告后预估价仍是 12.40');
cnHas('差的一万股得他自己出', vi2Sell - aboveMe, '19.00 之外差一万股');
cnHas('还剩一万一千股', LIMIT - myQty1, '离两万股上限还剩 11,000');
ok(/比公告早了二十五分钟/.test(text) && (16 * 60 + 6) - (15 * 60 + 41) === 25, '15:41 到 16:06 是二十五分钟');
ok(/那个卖了一万股的人/.test(text) && (FILLS.length + 1) * SLICE === 10000, '卖家前后十笔一万股');

console.log('== 挂回报价');
check(/他挂回报价：买 (\d+\.\d+)，一万一千股；卖 (\d+\.\d+)，五百股/, '挂回的报价', [[MY_BID[0], 2], [MY_ASK, 2]]);
ok(MY_ASK / MY_BID[0] - 1 <= MAXSPREAD, '买卖价差在 4% 以内（价差这一条合格）', `${((MY_ASK / MY_BID[0] - 1) * 100).toFixed(2)}%`);
ok(indMe.price === MY_BID[0] && /预估成交价从 12\.40 跳到 18\.60/.test(text), '预估价跳到 18.60');
ok(aboveMe + MY_BID[1] - vi2Sell === 1000 && /比卖单多出一千股/.test(text), '19.00 一千股 + 他的一万一千股，比卖单多一千');
ok(Math.abs(MY_BID[0] / vi2Ref - 1) <= CORRIDOR, '18.60 在撮合走廊之内');
check(/市场监督结束了中断。(\d+\.\d+)，一万一千股。其中一万股是约纳斯买的/, '第二次中断成交', [[indMe.price, 2]]);
ok(indMe.exec === vi2Sell && myAuction === 10000, '成交 11,000，其中他 10,000', `${myAuction}`);
ok(/20\.50、20\.00、19\.00 的止损又被触发了/.test(text), '18.60 触发三档止损');
ok(r.vi === null && wave3Low === 17.50 && /最低成交 17\.50，前后六千一百股，没有再停/.test(text) && wave3Qty === 6100, '最后一波 6,100 股，最低 17.50，没有再中断', `${wave3Qty} 股，最低 ${wave3Low}`);
ok(myCont === 1000 && /他剩下的一千股买单先被吃掉/.test(text), '他剩下的一千股先成交');
ok(myQty1 + myQty2 === LIMIT && /两万股，满额/.test(text), '合计两万股 = 上限');

console.log('== 收盘与损益');
check(/五点半收盘竞价，(\d+\.\d+)/, '收盘价', [[CLOSE, 2]]);
has('下午那九千股，平均 23.68，按收盘价亏一万八千七百', '九千股亏损', Math.round(-pnl1) === 18700, `${pnl1.toFixed(0)}`);
has('四点十二分那一万一千股，平均 18.60，赚三万三千', '一万一千股盈利', Math.round(pnl2) === 33000 && myQty2 === 11000, `${pnl2.toFixed(0)}`);
cnHas('合起来，赚一万四千三百欧元', Math.round(pnl1 + pnl2), '合计');
ok(/赚一万四。两万股/.test(text) && pnl1 + pnl2 >= 14000 && pnl1 + pnl2 < 15000, '电话里说「赚一万四」');

console.log('== 迪特里希与月报');
ok(/止损设在 21\.00。昨天下午成交价 18\.60，收盘 21\.60/.test(text) && stops21Qty >= 500, '迪特里希：21.00 止损，第二次中断里按 18.60 成交');
ok(/那一万一千股里，有一万股是他买的/.test(text), '一万一千股里一万股是他买的');
const away = (13 * 60 + 10 - (12 * 60 + 10)) + 0 + (55 * 60 + 31 - (55 * 60 + 24)); // 15:52:10–15:53:10，15:55:24–15:55:31（秒）
ok(away > 60 && away < 120 && /那二十分钟里算进去的只有一分多钟/.test(text), '连续交易里缺席一分多钟', `${away} 秒`);
const quoteGone = (16 * 3600 + 12 * 60) - (15 * 3600 + 52 * 60 + 10);
ok(quoteGone > 19 * 60 && quoteGone <= 20 * 60, '15:52:10 撤单到 16:12 挂回，二十分钟', `${(quoteGone / 60).toFixed(1)} 分钟`);
const imbalance = Math.abs(MY_BID[1] - 500) / Math.max(MY_BID[1], 500);
ok(/买一万一千股、卖五百股，两边的量差得太多/.test(text) && imbalance > 0.5 && 500 >= mqvShares, '挂回的报价两边量差超过 50%，不算有效的做市报价（卖五百股本身够最低报价量）', `${(imbalance * 100).toFixed(0)}%`);
ok(/波动中断参与率 60%，五次只算参加了三次，不合格/.test(text) && 3 / 5 === 0.6 && 3 / 5 < 0.8, '本月五次中断只算三次 = 60%，低于 80%');
ok(/连续交易在场时间 97\.4%，合格/.test(text) && 97.4 >= 90, '连续交易在场时间不低于 90%');

console.log(`\n共 ${n} 项，${fails ? fails + ' 项不符' : '全部一致'}`);
process.exit(fails ? 1 : 0);
