// S11-04 数值核验：重算课文与图方案里的每个计算，并断言数字确实出现在文件里。
// 运行：node "S11-04 数值核验.js"（任意目录均可）。不依赖网络。
// 官方文件里的单个数字（基点、英镑金额、日期）只核对课文写了该数、以及几处可做的算术（加总、工作日数）；出处见《来源登记与证据核验表》。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S11-04 课文 v1 候选.md');
const figs = read('S11-04 图与交互方案 v1 候选.md');
const body = lesson.slice(lesson.indexOf('\n---') + 4);
const main = body.split('### 本课要点')[0];

let pass = 0, fail = 0;
function ok(name, cond, note) { if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); } }
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const r0 = x => Math.round(x), r1 = x => Math.round(x * 10) / 10;
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));

const D = 20;                     // 修正久期（假设）
const px = bp => 1 - D * bp * 1e-4; // 线性近似下的价格系数

// ---------- 一、养老金计划与基金甲的起点 ----------
{
  const liab = 400, growth = 260, stake = 100, gilts = 200, repo = 100;
  ok('计划资产 360、负债 400、90%', growth + stake === 360 && near((growth + stake) / liab, 0.9));
  ok('收益率升 1 个百分点：负债少 80，债券少 40，对冲一半', near(liab * D / 100, 80) && near(gilts * D / 100, 40) && near((gilts * D) / (liab * D), 0.5));
  ok('不借钱对冲一半：债券 200，增长型只剩 160', 360 - 200 === 160);
  inL('负债现值 400，修正久期 20', '260 放在股票、公司债这些「增长型」资产上，100 交给一只 LDI 基金', '资产只有负债的 90%',
      '又借来 100，一共买进 200 的长期金边债券', '这 200 少 40，正好是负债那 80 的一半', '增长型资产只剩 160');
  // 缓冲
  const per = gilts * D * 1e-4;
  ok('每个基点 200 × 20 × 0.01% = 0.4', near(per, 0.4));
  ok('缓冲 100 ÷ 0.4 = 250', near(100 / per, 250));
  const buf = L => 1e4 / (L * D);
  ok('缓冲：2 倍 250、3 倍约 167、4 倍 125、2.5 倍 200', near(buf(2), 250) && r0(buf(3)) === 167 && near(buf(4), 125) && near(buf(2.5), 200));
  inL('200 × 20 × 0.01% = 0.4', '100 ÷ 0.4 = 250 个基点', '借 200、买 300 的基金只有约 167 个基点，借 300、买 400 的只有 125 个基点');
  inF('10,000 ÷（20L）', '250、200、166.7（显示「约 167」）、125');
}

// ---------- 二、基金甲：升 160 个基点 ----------
{
  const s = 160, f = px(s);
  ok('价格系数 1 − 20 × 1.6% = 0.68（跌 32%）', near(f, 0.68));
  const A = 200 * f, pledged = 100 * f, call = 100 - pledged, own = 100 * f - call, E = A - 100;
  ok('债券 136、押品 68、追缴 32、自有剩 36、净值 36', near(A, 136) && near(pledged, 68) && near(call, 32) && near(own, 36) && near(E, 36));
  ok('杠杆 136 ÷ 36 ≈ 3.8', r1(A / E) === 3.8);
  const left = E / (A * D * 1e-4);
  ok('剩余缓冲约 132 个基点', r0(left) === 132, left.toFixed(2));
  inL('债券从 200 跌 32%，剩 136', '银行押着的那 100 现在只值 68，于是要基金甲再交 32 的抵押品', '交出 32，剩 36',
      '136 ÷ 36，约 3.8 倍', '缓冲只剩约 132 个基点');
  // 两条路
  const inj = A / 2 - E, sell = A - 2 * E;
  ok('补 32：债券 136、借款 68、净值 68', near(inj, 32) && near(100 - inj, 68) && near(E + inj, 68));
  ok('卖 64：债券 72、借款 36、净值 36', near(sell, 64) && near(A - sell, 72) && near(100 - sell, 36));
  ok('卖的是补的两倍；卖出 = 亏损，补钱 = 亏损的一半', near(sell, 2 * inj) && near(sell, 200 - A) && near(inj, (200 - A) / 2));
  inL('养老金汇来 32 的现金', '债券 136，借款 68，净值 68', '卖掉 64 的债券还借款：债券 72，借款 36，净值 36', '补钱的路要 32，卖债的路要卖 64，正好两倍');
  // 计划整体
  const liab2 = 400 * f, assets2 = 260 + E;
  ok('负债 272、资产 296、盈余 24、约 109%', near(liab2, 272) && near(assets2, 296) && near(assets2 - liab2, 24) && r0(assets2 / liab2 * 100) === 109);
  ok('对冲：补钱后 50%，卖债后 26.5%（四分之一多一点）', near(136 / 272, 0.5) && r1(72 / 272 * 100) === 26.5 && 72 / 272 > 0.25 && 72 / 272 < 0.3);
  inL('负债从 400 降到 272，资产是 260 加 36，共 296', '缺口 40 变成盈余 24，从 90% 变成约 109%', '对冲从一半掉到四分之一多一点');
  inF('296 ÷ 272 = 108.8%', '72 ÷ 272 = 26.5%', '36 ÷（136 × 0.002）= 132.35');
}

// ---------- 三、基金乙 ----------
{
  const A0 = 300, B = 200, f = px(160);
  const A = A0 * f, call = B * (1 - f), E = A - B, left = E / (A * D * 1e-4);
  ok('乙：债券 204、追缴 64、净值 4、缓冲不到 10', near(A, 204) && near(call, 64) && near(E, 4) && left < 10, left.toFixed(2));
  const inj = A / 3 - E, sell = A - 3 * E;
  ok('乙：补 64 或卖 192（94%）', near(inj, 64) && near(sell, 192) && r0(sell / A * 100) === 94);
  const A170 = A0 * px(170);
  ok('乙：升 170 时债券 198、净值 −2', near(A170, 198) && near(A170 - B, -2));
  ok('170 > 约 167 的门槛', 170 > 1e4 / 60);
  inL('本钱 100，借 200，买 300，缓冲约 167 个基点', '债券剩 204，银行要追缴 64，净值只剩 4，缓冲不到 10 个基点',
      '或者养老金立刻汇来 64，或者卖掉 192，即手里债券的 94%', '债券只值 198，比借款还少 2');
}

// ---------- 四、小题 1（升 100 个基点）----------
{
  const f = px(100), A = 200 * f, call = 100 * (1 - f), E = A - 100;
  ok('小题 1：跌 20%、债券 160、追缴 20、净值 60', near(f, 0.8) && near(A, 160) && near(call, 20) && near(E, 60));
  ok('小题 1：补 20 或卖 40；卖是补的两倍', near(A / 2 - E, 20) && near(A - 2 * E, 40) && near(A - 2 * E, 2 * (A / 2 - E)));
  inL('A. 追缴 20；补 20，或者卖 40', '卖掉 160 − 120 = 40', '160 的债券要 80 的净值');
  ok('小题 1 干扰项 B、C 与正确答案不同', lesson.includes('B. 追缴 40；补 40，或者卖 20') && lesson.includes('C. 追缴 20；补 20，或者卖 20'));
}

// ---------- 五、图 3 的模型 ----------
function sim(L, s0, phi, k, backstop = false) {
  if (backstop) k = 0;
  let A = L * 100, B = A - 100;
  A = A * px(s0); let E = A - B; const call = B * D * s0 * 1e-4;
  let sold = 0, inj = 0, extra = 0, rounds = 0, dead = E <= 0;
  while (!dead && rounds < 200) {
    const need = A / L - E; if (need < 1e-9) break;
    const i = phi * need; E += i; B -= i; inj += i;
    const x = Math.max(0, A - L * E), frac = A > 0 ? x / A : 0;
    A -= x; B -= x; sold += x; rounds++;
    const d = k * frac * 100; extra += d;
    A = Math.max(0, A * px(d)); E = A - B;
    if (E <= 0) { dead = true; break; }
    if (x < 1e-6) break;
  }
  return { call, sold, inj, extra, E, dead };
}
{
  const o = sim(2, 160, 0, 1);
  ok('默认：卖约 72、多升约 60、净值约 28', r0(o.sold) === 72 && r0(o.extra) === 60 && r0(o.E) === 28 && !o.dead, [o.sold, o.extra, o.E].map(x => x.toFixed(2)).join(' '));
  const b = sim(2, 160, 0, 1, true);
  ok('兜底：卖 64、多升 0、净值 36', near(b.sold, 64) && near(b.extra, 0) && near(b.E, 36));
  inL('合计卖出约 72（单独算是 64），因一起卖多升约 60 个基点，净值最后约 28（单独算是 36）', '基金甲最后合计卖出约 72，比单独算的 64 多；因为大家一起卖，收益率又多升了约 60 个基点，净值从 36 再降到约 28',
      '打开兜底开关，读数回到卖出 64、净值 36', '对应缓冲 250、200、167、125 个基点', '长端收益率再升几个基点（0、0.5、1）', '默认值：2 倍、160 个基点、0、1 个基点、关闭');
  inF('追缴 32；合计卖出约 72（72.3，单独算是 64）；多升约 60 个基点（60.1）；最后净值约 28（27.7，单独算是 36）', '打开兜底：卖出 64，多升 0，净值 36');
  // 表 A
  for (const L of [2, 2.5, 3]) for (const k of [0, 0.5, 1]) {
    const r = sim(L, 160, 0, k);
    inF(`| ${L} | ${k} | ${r.sold.toFixed(1)} | ${r.extra.toFixed(1)} | ${r.E.toFixed(1)} |`);
    ok(`表 A ${L} 倍 k=${k} 未归零`, !r.dead);
  }
  ok('表 A：4 倍任意 k 净值为负', [0, 0.5, 1].every(k => sim(4, 160, 0, k).dead));
  inF('| 4 | 任意 | 净值为负 | — | — |');
  // 表 B
  for (const p of [0, 0.25, 0.5, 0.75, 1]) {
    const r = sim(2, 160, p, 1);
    inF(`| ${p * 100}% | ${r.inj.toFixed(1)} | ${r.sold.toFixed(1)} | ${r.extra.toFixed(1)} | ${r.E.toFixed(1)} |`);
  }
  // 表 C
  for (const s of [0, 50, 100, 150, 160, 200]) {
    const r = sim(2, s, 0, 1);
    inF(`| ${s} | ${r.call.toFixed(1)} | ${r.sold.toFixed(1)} | ${r.extra.toFixed(1)} | ${r.E.toFixed(1)} |`);
  }
  // 边界
  ok('门槛：2.5 倍在 200 处净值为 0 → 显示为负', sim(2.5, 200, 0, 0).dead && sim(2.5, 190, 0, 0).dead === false);
  ok('门槛：3 倍 160 未归零、170 归零', !sim(3, 160, 0, 0).dead && sim(3, 170, 0, 0).dead);
  ok('门槛：4 倍 120 未归零、130 归零', !sim(4, 120, 0, 0).dead && sim(4, 130, 0, 0).dead);
  ok('3 倍、k=1 最后净值约 1.01，不小于 1（不触发「不到 1」）', sim(3, 160, 0, 1).E >= 1);
  ok('φ=100% 时不卖', near(sim(2, 160, 1, 1).sold, 0));
  ok('单独算：3 倍卖 192', near(sim(3, 160, 0, 0).sold, 192));
  inF('s₀ > 250、200、166.7、125 个基点', 'L = 3、s₀ = 170 时债券 198、借款 200、净值 −2');
}

// ---------- 六、官方数字（出现与可做的算术）----------
{
  inL('两成多', '四成多', '超过 1 万亿英镑', '单日最大的涨幅是 29 个基点', '利率瞬间上升 100 个基点', '五个工作日内');
  inL('9 月 28 日之前三个交易日升了 130 个基点', '从 9 月 21 日起的四天升了 140 个基点', '几天之内升了 160 个基点', '单日涨幅超过 35 个基点');
  ok('三种口径都超过 100 个基点（「一个多百分点」）', [130, 140, 160].every(x => x > 100 && x < 200));
  inL('30 年期收益率又升了约 50 个基点', '比上午高了 67 个基点', '30 年期收益率跌了 100 多个基点');
  // 23 日（周五）到 27 日（周二）：四天
  const d23 = new Date(Date.UTC(2022, 8, 23)), d27 = new Date(Date.UTC(2022, 8, 27));
  ok('2022-09-23 是星期五；到 27 日相隔 4 天', d23.getUTCDay() === 5 && (d27 - d23) / 864e5 === 4);
  inL('9 月 23 日是星期五', '从第一次担心到差一点清盘，只隔了四天');
  // 9 月 28 日至 10 月 14 日的工作日数 = 13
  let wd = 0; for (let d = new Date(Date.UTC(2022, 8, 28)); d <= new Date(Date.UTC(2022, 9, 14)); d = new Date(+d + 864e5)) { const w = d.getUTCDay(); if (w > 0 && w < 6) wd++; }
  ok('9 月 28 日至 10 月 14 日共 13 个工作日', wd === 13);
  ok('13 × 50 亿 = 650 亿', 13 * 50 === 650);
  inL('每次最多 50 亿英镑，13 个工作日最多可买 650 亿', '市场报来 104 亿，它只买了 37 亿');
  ok('37 < 104', 37 < 104);
  ok('121 + 72 = 193', 121 + 72 === 193);
  inL('一共买了 193 亿：普通金边债券 121 亿，通胀挂钩 72 亿', '每次的上限提到 100 亿', '实际收益率一天升了 63 个基点', '约 130 亿英镑金边债券里，约八成是通胀挂钩的');
  inL('LDI 基金卖出金边债券约 230 亿英镑，养老金计划约 140 亿', '超过 700 亿', '「至少 500 亿英镑」', '仍比 9 月 22 日高 60 个基点');
  ok('230 + 140 = 370 < 700：差额靠别的资产与现金', 230 + 140 < 700);
  inL('300 到 400 个基点', '升到 7%', '至少约 250 个基点：约 80 个基点应付平常的波动，约 170 个基点', '市场压力缓冲至少 250 个基点');
  ok('80 + 170 = 250', 80 + 170 === 250);
  inL('2025 年 1 月 28 日', '超过 20 亿英镑', '2022 年 11 月 29 日到 2023 年 1 月 12 日，用 12 个交易日卖完');
  // 拍卖细节只在【展开】里
  const auction = body.split('【展开】怎样只接住')[1] || '';
  ok('104 亿对 37 亿只在展开里', auction.split('\n\n')[0].includes('市场报来 104 亿，它只买了 37 亿') && (main.match(/104 亿/g) || []).length === 1);
  // 课文把基金甲与新标准对照
  ok('基金甲原有缓冲 250 = 新标准下限；升 160 后剩约 132 > 80', near(1e4 / 40, 250) && 132 > 80);
  inL('它原本正好有 250 个基点，九月那 160 个基点之后还剩约 132 个', '基金乙那样只有约 167 个基点的，就不够了');
  // 要点：3–5 条，不抄正文数字
  const pts = (body.split('### 本课要点')[1] || '').split('### 参考来源')[0];
  const items = pts.split('\n').filter(l => /^- /.test(l));
  ok('要点 3–5 条', items.length >= 3 && items.length <= 5, String(items.length));
  ok('要点不含数字', items.every(l => !/\d/.test(l)));
  inL('都打破了前面说的那个单日纪录');
}

// ---------- 七、结构与禁用 ----------
{
  const quizzes = (body.match(/> \*\*【小题 \d】\*\*/g) || []).length;
  ok('3 道小题', quizzes === 3);
  ok('每道小题都有提示与答案', (body.match(/> \*\*提示：\*\*/g) || []).length === 3 && (body.match(/> \*\*答案：\*\*/g) || []).length === 3);
  const figN = [...new Set((body.match(/【图 (\d)】/g) || []))];
  ok('3 张图，且图方案都有', figN.length === 3 && ['## 图 1', '## 图 2', '## 图 3'].every(s => figs.includes(s)));
  ok('8 节', (main.match(/^## /gm) || []).length === 8);
  ok('2 个展开', (body.match(/【展开】/g) || []).length === 2);
  ok('不设独立的「四个问题」框架节、不按四问命名小节', !/^## (四个问题|谁持有什么|用什么钱持有|谁被迫行动|谁出手干预)/m.test(main));
  ok('不以「按顺序问几件事」收束', !/按顺序问/.test(body));
  ok('不设中国对照', !/【中国对照】/.test(body));
  ok('无课号式回指', !/S\d\d-\d\d|第 ?[\d一二三四五六七八九十]+ ?阶段第|本阶段第/.test(main));
  ok('无北岭银行、轧空、行话', !/北岭银行|轧空|盘口|扫货|吃单/.test(body));
  ok('不出现第三方数据名', !/Bloomberg|彭博|MSCI|标普|CRSP/.test(main));
  ok('正文人名只用中文（坎利夫、白芝浩）', !/Cunliffe|Bagehot|Hauser|Pinter/.test(main) && main.includes('坎利夫'));
  ok('译名统一为坎利夫（课文与图方案都不出现康利夫）', !/康利夫/.test(lesson) && !/康利夫/.test(figs));
}

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
