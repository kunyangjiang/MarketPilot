// S09-03 数值核验：重算课文与图方案里的每个计算，并断言数字确实出现在文件里。
// 运行：node "S09-03 数值核验.js"（任意目录均可）。不依赖网络。
// 史料数字（日期、金额）这里只核对：课文写了该数、与《S09-03 史实时间线》对应行一致、前后算术一致；出处见《来源登记与证据核验表》。
// 沙盘模型（图 2 M5、图 3 M6）用精确分数独立重算，与 preflight/m-model.test.js 互为对照。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S09-03 课文 v1 候选.md');
const figs = read('S09-03 图与交互方案 v1 候选.md');
const TL = read('S09-03 史实时间线.md');
const body = lesson.slice(lesson.indexOf('\n---') + 4);

let pass = 0, fail = 0;
function ok(name, cond, note) {
  if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); }
}
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));
const inT = (...a) => a.forEach(s => ok('时间线含「' + s + '」', TL.includes(s)));

// ---------- 精确分数 ----------
const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
class Q {
  constructor(n, d = 1n) { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; this.n = n / g; this.d = d / g; }
  static of(x) { if (x instanceof Q) return x; const s = String(x); if (s.includes('/')) { const [a, b] = s.split('/'); return new Q(a, b); }
    if (s.includes('.')) { const neg = s.startsWith('-'); const [i, f] = s.replace('-', '').split('.'); const d = 10n ** BigInt(f.length); return new Q((BigInt(i) * d + BigInt(f)) * (neg ? -1n : 1n), d); }
    return new Q(s); }
  add(o) { o = Q.of(o); return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { o = Q.of(o); return new Q(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { o = Q.of(o); return new Q(this.n * o.n, this.d * o.d); }
  div(o) { o = Q.of(o); return new Q(this.n * o.d, this.d * o.n); }
  cmp(o) { o = Q.of(o); const x = this.n * o.d - o.n * this.d; return x > 0n ? 1 : x < 0n ? -1 : 0; }
  min(o) { return this.cmp(o) <= 0 ? this : Q.of(o); }
  max(o) { return this.cmp(o) >= 0 ? this : Q.of(o); }
  eq(o) { return this.cmp(o) === 0; }
  toString() { return this.d === 1n ? String(this.n) : `${this.n}/${this.d}`; }
}
const q = Q.of;

// ---------- 一、沙盘模型（图方案第三节） ----------
const BOOK = { C: 5, B: 10, L: 25, S: 15, K: 40, O: 15 };
ok('示意账目合计 110 = 存款 100 + 资本 10', Object.values(BOOK).reduce((a, b) => a + b, 0) === 110 && 100 + 10 === 110);
ok('现金 + 存放同业 = 15，即存款的 15%；现金 5 是其中三分之一', BOOK.C + BOOK.B === 15 && BOOK.C * 3 === 15);
inL('金库现金 5、存放同业 10、通知贷款 25、证券 15、抵押贷款与长期贷款 40、房地产及其他 15；存款 100、资本 10', '现金与存放同业合计 15',
  '一天要付 75', '值 25 到 40 之间', '按估价的 75% 放款');
inL('第一天甲要付 75', '第二天乙原本只有 20 的提款', '乙的提款多出 40', '证券只能按七折卖');

function runDay({ W, priorFireSale = false, channel = false, appraisal = 40, trueK = 40 }) {
  const a = {}; for (const k of Object.keys(BOOK)) a[k] = q(BOOK[k]);
  const rateL = q('0.96'), rateS = priorFireSale ? q('0.7') : q('0.8');
  let need = q(W), paid = q(0), borrow = q(0); const loss = { L: q(0), S: q(0) }; let soldS = q(0);
  for (const k of ['C', 'B']) { const x = a[k].min(need); a[k] = a[k].sub(x); need = need.sub(x); paid = paid.add(x); }
  if (channel && need.cmp(0) > 0) { const x = q(appraisal).mul('0.75').min(need); borrow = x; need = need.sub(x); paid = paid.add(x); }
  for (const [k, r] of [['L', rateL], ['S', rateS]]) {
    if (need.cmp(0) <= 0) break;
    const got = a[k].mul(r).min(need); const face = got.div(r);
    a[k] = a[k].sub(face); loss[k] = face.sub(got); need = need.sub(got); paid = paid.add(got); if (k === 'S') soldS = face;
  }
  const Dleft = q(100).sub(paid);
  const assetsLeft = a.C.add(a.B).add(a.L).add(a.S).add(trueK).add(a.O);
  const nw = assetsLeft.sub(Dleft).sub(borrow);
  const fire = loss.L.add(loss.S), impair = q(40).sub(trueK);
  return { paid, short: need, survived: need.eq(0), borrow, loss, fire, impair, nw, assetsLeft, Dleft, soldS, gap: borrow.sub(trueK).max(0) };
}
function ident(r, label) {
  ok(label + '：剩余资产 = 剩余存款 + 借款 + 净资产', r.assetsLeft.eq(r.Dleft.add(r.borrow).add(r.nw)));
  ok(label + '：净资产 = 资本 10 − 减值 − 甩卖损失', r.nw.eq(q(10).sub(r.impair).sub(r.fire)));
}

// 图 2：M5 四个分支
const m5 = [
  ['①', 25, 40, { paid: '69.75', short: '5.25', surv: false, borrow: '18.75', fire: '4', impair: '0', nw: '6', gap: '0', left: '55', D: '30.25' }],
  ['②', 25, 25, { paid: '69.75', short: '5.25', surv: false, borrow: '18.75', fire: '4', impair: '15', nw: '-9', gap: '0', left: '40', D: '30.25' }],
  ['③', 40, 40, { paid: '75', short: '0', surv: true, borrow: '30', fire: '2.5', impair: '0', nw: '7.5', gap: '0', left: '62.5', D: '25' }],
  ['④', 40, 25, { paid: '75', short: '0', surv: true, borrow: '30', fire: '2.5', impair: '15', nw: '-7.5', gap: '5', left: '47.5', D: '25' }],
];
for (const [id, ap, tk, e] of m5) {
  const r = runDay({ W: 75, channel: true, appraisal: ap, trueK: tk }); ident(r, 'M5' + id);
  ok('M5' + id + ' 数值', r.paid.eq(e.paid) && r.short.eq(e.short) && r.survived === e.surv && r.borrow.eq(e.borrow) && r.fire.eq(e.fire)
    && r.impair.eq(e.impair) && r.nw.eq(e.nw) && r.gap.eq(e.gap) && r.assetsLeft.eq(e.left) && r.Dleft.eq(e.D), JSON.stringify({ paid: '' + r.paid, nw: '' + r.nw }));
}
ok('M5①②：通知贷款损失 1、证券损失 3', (() => { const r = runDay({ W: 75, channel: true, appraisal: 25, trueK: 40 }); return r.loss.L.eq(1) && r.loss.S.eq(3); })());
ok('M5③④：证券卖出面值 7.5 得 6；损失 1 与 1.5', (() => { const r = runDay({ W: 75, channel: true, appraisal: 40, trueK: 40 }); return r.soldS.eq('7.5') && r.loss.L.eq(1) && r.loss.S.eq('1.5'); })());
ok('M5 现金来源：5 + 10 + 18.75 + 24 + 12 = 69.75；5 + 10 + 30 + 24 + 6 = 75', q(5).add(10).add('18.75').add(24).add(12).eq('69.75') && q(5).add(10).add(30).add(24).add(6).eq(75));
ok('25 × 75% = 18.75；40 × 75% = 30；通知贷款 25 × 96% = 24；证券 15 × 80% = 12', q(25).mul('0.75').eq('18.75') && q(40).mul('0.75').eq(30) && q(25).mul('0.96').eq(24) && q(15).mul('0.8').eq(12));
inF('| ① | 25 → 借 18.75 | 40 |', '| ② | 25 → 借 18.75 | 25 |', '| ③ | 40 → 借 30 | 40 |', '| ④ | 40 → 借 30 | 25 |',
  '＋6 | 0 |', '−9 | 0 |', '＋7.5 | 0 |', '−7.5 | 5 |', '停业，差 5.25', '① 55 = 30.25 + 18.75 + 6', '② 40 = 30.25 + 18.75 − 9', '③ 62.5 = 25 + 30 + 7.5', '④ 47.5 = 25 + 30 − 7.5');

// 图 3：M6 三条路径
const a1 = runDay({ W: 75 });
ok('M6① 甲停业且卖过证券；净资产 6', !a1.survived && a1.soldS.cmp(0) > 0 && a1.nw.eq(6));
const b1 = runDay({ W: 20 + 40, priorFireSale: true }); ident(b1, 'M6① 乙');
ok('M6① 乙：付出 49.5、停业、损失 5.5、净资产 4.5', b1.paid.eq('49.5') && !b1.survived && b1.fire.eq('5.5') && b1.nw.eq('4.5'));
ok('M6① 乙：5 + 10 + 24 + 15 × 70% = 49.5', q(5).add(10).add(24).add(q(15).mul('0.7')).eq('49.5'));
const b2 = runDay({ W: 60, priorFireSale: true, channel: true, appraisal: 40, trueK: 40 }); ident(b2, 'M6② 乙');
ok('M6② 乙：撑过；损失 0.625；净资产 9.375；叫回面值 15.625', b2.survived && b2.fire.eq('0.625') && b2.nw.eq('9.375') && q(15).div('0.96').eq('15.625'));
const a3 = runDay({ W: 75, channel: true, appraisal: 40, trueK: 40 });
ok('M6③ 甲撑过但卖过面值 7.5 的证券', a3.survived && a3.soldS.eq('7.5'));
const b3 = runDay({ W: 20, priorFireSale: true }); ident(b3, 'M6③ 乙');
ok('M6③ 乙：叫回面值 125/24 得 5；损失 5/24；净资产 235/24；没卖证券', b3.survived && q(5).div('0.96').eq('125/24') && b3.fire.eq('5/24') && b3.nw.eq('235/24') && b3.soldS.eq(0));
ok('5/24 ≈ 0.208；235/24 ≈ 9.792', (5 / 24).toFixed(3) === '0.208' && (235 / 24).toFixed(3) === '9.792');
inF('最多付出 49.5', '损失 5.5，模型净资产 4.5', '损失 0.625，模型净资产 9.375', '面值 125/24 得 5', '损失 5/24 ≈ 0.208，模型净资产 235/24 ≈ 9.792', '**乙没有额外的借款渠道**', '只借当日所需');

// ---------- 二、课文里的算术 ----------
// 通知贷款利息
const i6 = 1e6 * 0.06 / 365, i100 = 1e6 * 1.00 / 365;
ok('100 万美元一天：6% 约 164 美元；100% 约 2,740 美元', Math.round(i6) === 164 && Math.round(i100 / 10) * 10 === 2740);
inL('利息约 164 美元', '约 2,740 美元', '年利率 6% 算', '一度有人出价年利率 60%', '报价后来到了 100%');
// 凭证（图 5、小题 3）
ok('图 5：100 万 × 75% = 75 万', 100 * 0.75 === 75);
inL('欠乙银行 75 万美元', '市值 100 万美元的贷款', '领到 75 万美元凭证', '按抵押品市值最多 75% 领取凭证，付 6% 的年息', '它有 6% 的年息');
ok('小题 3：欠 90 万，凭证最多 75 万，付现 15 万；抵押品与凭证之差 25 万', 90 - 100 * 0.75 === 15 && 100 - 75 === 25);
inL('欠别家 90 万美元', 'B. 15 万美元', 'C. 25 万美元', 'D. 90 万美元', '100 万 × 75% = 75 万美元凭证，余下 15 万美元付现金');
// 信托公司与国民银行的增长（TM90 引 Barnett）
ok('信托公司 3.967 → 13.94 亿：约 3.5 倍；课文写约 4 亿、约 13.9 亿', (13.94 / 3.967).toFixed(2) === '3.51' && Math.round(3.967) === 4 && (13.94).toFixed(1) === '13.9');
ok('国民银行 9.152 → 18 亿：约 2 倍；课文写约 9.2 亿', (18 / 9.152).toFixed(2) === '1.97' && (9.152).toFixed(1) === '9.2');
inL('从约 4 亿美元涨到约 13.9 亿美元，大约是原来的 3.5 倍', '从约 9.2 亿美元涨到 18 亿美元，大约 2 倍');
inT('3.967 亿美元增至 13.94 亿美元', '9.152 亿美元增至 18 亿美元');
// 准备金
ok('15% 的三分之一是 5%', 15 / 3 === 5);
inL('法定准备是存款的 25%', '持有存款 15% 的准备，其中只有三分之一，也就是存款的 5%');
// 美国信托公司
ok('23、24 日：SPR 12 + 9 = 21；TM90 13 + 8~9 = 21~22（课文写「两千多万」）', 12 + 9 === 21 && 13 + 8 === 21 && 13 + 9 === 22);
ok('累计两组数相差 47.5 − 34 = 13.5（课文只写「数千万」「相差不小」）', 47.5 - 34 === 13.5);
inL('存款在 6,000 万美元上下', '两千多万美元', '累计付出数千万美元', '约 300 万美元');
inT('6,400 万美元', '将近 6,000 万美元', '2,100 万–2,200 万美元', '"some $34,000,000"', '约 4,750 万美元');
// 信托存款
ok('超过 36% 即三分之一以上', 36 > 100 / 3);
inL('存款减少了三分之一以上'); inT('"the massive withdrawal of over 36 percent');
// 尼克博克
inL('约 800 万美元现金', '大约三个小时', '纽约第三大的信托公司', '1908 年 3 月经过注资');
inT('"three hours"', '"$8 million"', '纽约第三大');
// 联合铜业
inL('跌到了每股 10 美元左右', '从 39 美元左右买到 50 多至 60 美元', '价格一路跌到 10 美元左右');
inT('39 美元升至 60 美元', '39 美元升至 52 美元', '股价跌到约 10 美元');
// 其他金额与比例
inL('约 1,000 万美元的援助基金', '约 3,000 万美元黄金', '承诺约 2,500 万美元', '实际借走约 1,900 万美元', '接近 50%',
  '把 2,500 万美元存入纽约的国民银行', '共存入约 3,760 万美元', '只剩约 500 万美元', '拿出约 1,000 万美元', '拿出 2,500 万美元，组成联合体',
  '工业产出下降约 17%', '下降的 18.4%', '八家银行和两家信托公司');
inT('1,000 万美元基金', '约 3,000 万美元黄金', '1,895 万美元', '3,760 万美元', '约 500 万美元', '1,000 万美元支持救助', '2,500 万美元贷款', '工业产出下降 17%', '18.4%', '八家银行和两家信托公司');
ok('1,895 万取整为约 1,900 万', Math.round(1895 / 100) * 100 === 1900);
// 日期
inL('1907 年 10 月 16 日，星期三', '10 月 22 日，星期二', '10 月 14 日星期一', '10 月 19 日星期六', '10 月 20 日星期日', '10 月 21 日星期一',
  '10 月 18 日星期五', '10 月 24 日，星期四', '10 月 25 日', '10 月 26 日星期六', '8 月 22 日到 12 月 19 日', '1913 年 12 月 23 日', '1914 年 11 月 16 日', '1908 年 5 月', '1873 年、1893 年');
// 星期几（公历）
const wd = (y, m, d) => '日一二三四五六'[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
ok('1907-10-14 星期一、16 星期三、18 星期五、19 星期六、20 星期日、21 星期一、22 星期二、24 星期四、26 星期六',
  wd(1907, 10, 14) === '一' && wd(1907, 10, 16) === '三' && wd(1907, 10, 18) === '五' && wd(1907, 10, 19) === '六' && wd(1907, 10, 20) === '日'
  && wd(1907, 10, 21) === '一' && wd(1907, 10, 22) === '二' && wd(1907, 10, 24) === '四' && wd(1907, 10, 26) === '六');
ok('10-16 到 10-22 相隔六天', (Date.UTC(1907, 9, 22) - Date.UTC(1907, 9, 16)) / 864e5 === 6);
// 图 6 利率点
inL('10 月 22 日 70%、24 日 100%、25 日约 50%'); inT('9.5% 升至 70%');

// ---------- 三、结构 ----------
ok('小题 3 道', (body.match(/【小题 \d】/g) || []).length === 3);
ok('图 6 张，编号连续', (() => { const n = (body.match(/【图 (\d)】/g) || []).map(s => +s.match(/\d/)[0]); return n.join() === '1,2,3,4,5,6'; })());
ok('图方案含图 1–6', [1, 2, 3, 4, 5, 6].every(n => figs.includes('## 图 ' + n + '　')));
ok('正文 ## 节 10 个', (body.match(/^## /gm) || []).length === 10);
ok('正文无行话与弃用词', !/轧空|北岭银行|盘口|扫货|吃单|读前三分钟|积木/.test(body));
ok('正文不用「偿付能力问题」「流动性问题」旧说法', !/偿付能力问题|流动性问题/.test(body));
ok('正文没有英文研究者名', !/Tallman|Moen|Frydman|Hilt|Zhou|Sprague/.test(body.split('### 参考来源')[0]));
ok('「限制存款兑现」只出现一次，并说明即暂停兑付', (body.match(/限制存款兑现/g) || []).length === 1 && body.includes('讲挤兑时说的暂停兑付'));
ok('要点 3–5 条', (() => { const k = lesson.slice(lesson.indexOf('### 本课要点'), lesson.indexOf('### 参考来源')); const n = (k.match(/^- /gm) || []).length; return n >= 3 && n <= 5; })());
ok('要点不抄数字（日期与年份除外）', !/\d/.test(lesson.slice(lesson.indexOf('### 本课要点'), lesson.indexOf('### 参考来源')).replace(/^### .*$/m, '').replace(/10 月 21 日|1907 年/g, '')));
ok('沙盘图块不出现真实机构名', (() => { const s = body.slice(body.indexOf('【图 2】'), body.indexOf('事后我们知道')); return !/尼克博克|摩根|斯特朗/.test(s); })());

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
