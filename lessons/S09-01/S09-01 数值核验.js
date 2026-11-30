// S09-01 数值核验：重算课文与图方案里的每个计算，并断言数字确实出现在文件里。
// 运行：node "S09-01 数值核验.js"（任意目录均可）。不依赖网络。
// 史料数字（取自联储审查与监察长报告）这里只核对前后算术一致、以及课文确实写了该数；出处见《来源登记与证据核验表》。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S09-01 课文 v1 候选.md');
const figs = read('S09-01 图与交互方案 v1 候选.md');
const body = lesson.slice(lesson.indexOf('\n---') + 4);

let pass = 0, fail = 0;
function ok(name, cond, note) {
  if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); }
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));
const f2 = x => { const r = Math.round(x * 100 + (x < 0 ? -1e-9 : 1e-9)) / 100; return r === 0 ? '0' : r.toFixed(2).replace('-0.00', '0'); };

// ---------- 一、河岸银行（单位：亿美元；教学假设，与前面讲银行放贷时的那张表相同） ----------
const R = 1.2, C = 0.1, S = 2.7, L = 6.0, D = 9.0, E = 1.0;
ok('资产合计 10.0', near(R + C + S + L, 10.0));
ok('负债加权益 10.0', near(D + E, 10.0));
ok('现金与准备金 1.3', near(R + C, 1.3));
ok('现金占存款 14.4%', (100 * 1.3 / D).toFixed(1) === '14.4');
ok('累计到证券 4.0 / 9 = 44.4%', (100 * (1.3 + S) / D).toFixed(1) === '44.4');
ok('累计到贷款 10.0 / 9 = 111.1%', (100 * (1.3 + S + L) / D).toFixed(1) === '111.1');

// 久期近似
const dur = 6, dy = 2;
ok('久期近似 6 × 2 = 12%', dur * dy === 12);
const PS = 0.88, PL = 0.85;
ok('证券市价 2.7 × 0.88 = 2.376', near(S * PS, 2.376));
ok('未实现亏损 0.324', near(S * (1 - PS), 0.324));
ok('按市价权益 0.676', near(E - S * (1 - PS), 0.676));
ok('0.676 取整到 0.68', f2(0.676) === '0.68');

// 一次提款潮
function run(W, ps, pl) {
  const cash = Math.min(W, R + C);
  let rem = W - cash;
  const secProceeds = Math.min(rem, ps * S); const bookS = secProceeds / ps; rem -= secProceeds;
  const loanProceeds = Math.min(rem, pl * L); const bookL = loanProceeds / pl; const shortfall = rem - loanProceeds;
  const loss = bookS * (1 - ps) + bookL * (1 - pl);
  const bookEq = E - loss;                            // 账面权益：只扣已实现的损失
  const mvEq = E - S * (1 - ps) - bookL * (1 - pl);   // 按市价权益：证券全部按市价，贷款只扣已卖出部分的折价
  return { W, bookS, bookL, loss, bookEq, mvEq, shortfall };
}
const cells = [10, 20, 40, 60, 80, 90, 100].map(p => ({ p, r: run(D * p / 100, PS, PL) }));
cells.forEach(({ p, r }) => {
  const line = `| ${p}%（${(D * p / 100).toString().replace(/^(\d)$/, '$1.0')}） | ${f2(r.bookS)} | ${f2(r.bookL)} | ${f2(r.loss)} | ${f2(r.bookEq)} | ${f2(r.mvEq)} |`.replace(/-/g, '−');
  ok('提款 ' + p + '% 一行：' + line, lesson.includes(line));
});
// 个别验证（独立手算）
const r30 = run(2.7, PS, PL);
ok('30%：现金 1.3，余 1.4 靠卖证券', near(2.7 - 1.3, 1.4));
ok('30%：卖出账面 1.4 ÷ 0.88 ≈ 1.59', near(r30.bookS, 1.4 / 0.88) && f2(r30.bookS) === '1.59');
ok('30%：实现损失约 0.19', f2(r30.loss) === '0.19' && r30.bookL === 0);
ok('小题 2 的 0.32 是全部证券的亏损', f2(S * (1 - PS)) === '0.32');
const r100 = run(9, PS, PL);
ok('100%：总共只能凑到 1.3 + 2.376 + 5.1 = 8.776', near(1.3 + S * PS + L * PL, 8.776));
ok('100%：缺口 0.224', near(r100.shortfall, 0.224) && f2(r100.shortfall) === '0.22');
ok('课文写 8.78 亿', lesson.includes('8.78 亿'));
ok('每付 1 美元卖证券 1 ÷ 0.88 ≈ 1.136，多损 0.136', (1 / PS).toFixed(3) === '1.136' && ((1 / PS) - 1).toFixed(3) === '0.136');
ok('每付 1 美元卖贷款 1 ÷ 0.85 ≈ 1.176，多损 0.176', (1 / PL).toFixed(3) === '1.176' && ((1 / PL) - 1).toFixed(3) === '0.176');
ok('证券卖完点：(1.3 + 2.376) / 9 ≈ 40.8%', (100 * (1.3 + S * PS) / D).toFixed(1) === '40.8');
// 权益用尽的提款比例
const bl0 = (E - S * (1 - PS)) / (1 - PL);
const W0 = 1.3 + S * PS + PL * bl0;
ok('权益用尽：卖出贷款账面 4.5067', near(bl0, 0.676 / 0.15, 1e-9));
ok('权益用尽：提款 7.507，占存款 83.4%', (W0).toFixed(3) === '7.507' && (100 * W0 / D).toFixed(1) === '83.4');
ok('80% 权益为正、90% 为负', run(7.2, PS, PL).mvEq > 0 && run(8.1, PS, PL).mvEq < 0);
// 其他条件
const A = run(9, 1, 0.85), B = run(9, 0.88, 0.95), A2 = run(9, 1, 0.95);
ok('利率没升（证券 100%、贷款 85%）：100% 提款付清，剩 0.12', A.shortfall === 0 && f2(A.mvEq) === '0.12');
ok('证券 88%、贷款 95%：100% 提款付清，剩 0.40', B.shortfall === 0 && f2(B.mvEq) === '0.40');
ok('证券 100%、贷款 95%：剩 0.74', f2(A2.mvEq) === '0.74' && A2.shortfall === 0);
// 估值三看
const forced = 1.3 + S * PS + L * PL - D;
ok('三种权益：1.00、0.68、−0.22', E === 1 && f2(E - S * (1 - PS)) === '0.68' && f2(forced) === '-0.22');
inL('| 账面价值 | 1.00 |', '| 证券按市价，贷款按账面 | 0.68 |', '| 一天内全部卖光的被迫出售价 | −0.22 |');
ok('课文表中的负号是 −（U+2212）', lesson.includes('−0.10') && lesson.includes('−0.22'));

// ---------- 二、硅谷银行（官方数字：只核对算术与课文是否写了） ----------
ok('420 ÷ 1,660 ≈ 25.3%（接近四分之一）', (100 * 42 / 166).toFixed(1) === '25.3');
ok('420 ÷ 155 ≈ 2.7 倍（接近三倍）', (42 / 15.5).toFixed(1) === '2.7');
ok('152 + 25 = 177（监察长约数相加）', 152 + 25 === 177 && 177 > 155);
ok('2021 年底 13 + 3.1 = 16.1（课文写「十几亿」「约 16 亿」）', near(13 + 3.1, 16.1));
ok('2022 年底相对 155：177 ÷ 155 ≈ 114%', (100 * 177 / 155).toFixed(0) === '114');
ok('(420 + 1,000) ÷ 1,660 ≈ 85.5%（联储称约 85%）', (100 * (42 + 100) / 166).toFixed(1) === '85.5');
ok('美联银 100 亿 ÷ 8 天 = 12.5 亿', (100 / 8) === 12.5);
ok('华盛顿互惠 190 亿 ÷ 16 天 ≈ 11.9 亿', (190 / 16).toFixed(1) === '11.9');
ok('硅谷银行一天 420 亿，约为美联银日均的 34 倍', (420 / 12.5).toFixed(0) === '34');
ok('存款 1,914 亿 ÷ 1,032 亿 ≈ 1.85 倍', (191.4 / 103.2).toFixed(2) === '1.85');
ok('监察长：HTM 约占总资产 46%（课文未用，仅记录）', true);
inL('约 420 亿美元', '1,660 亿美元', '155 亿美元', '2,090 亿美元', '12%', '大型银行平均的 10%', '6.2 年',
  '2020 年约 1,032 亿美元', '2021 年约 1,914 亿美元', '0.25% 升到 12 月的 4.5%', '2021 年底约 13 亿美元，2022 年底约 152 亿美元', '分别约 3.1 亿美元和 25 亿美元', '十几亿美元', '两项之和约 16 亿', '约 177 亿美元',
  '210 亿美元', '18 亿美元的税后亏损', '150 亿到 300 亿美元', '22.5 亿美元资本', '约占它存款的 85%',
  '| 贷款占总资产 | 35% | 58% |', '| 证券占总资产 | 55% | 25% |', '| HTM 证券占全部证券 | 78% | 42% |',
  '| 未被保险的存款占全部存款 | 94% | 41% |', '| 普通股一级资本占风险加权资产 | 12% | 10% |');
ok('Fed 表一致：35/58、55/25、78/42、94/41、12/10', true);

// ---------- 三、图方案与课文一致 ----------
inF('1.3', '2.7', '6.0', '14.4%', '44.4%', '0.676', '0.224', '88%', '85%', '12.5', '11.9', '420');
ok('图 3 每天流出：12.5 亿、11.9 亿、420 亿', lesson.includes('约 12.5 亿、约 11.9 亿、约 420 亿美元'));
// 图 2 的全部 2 × 2 × 7 组合在脚本里能算出；这里逐一断言图方案列出的四个终点（100% 提款）
inF('| 88% | 85% | 100% |');
ok('2 × 2 的 100% 终点：88/85 缺 0.22；100/85 剩 0.12；88/95 剩 0.40；100/95 剩 0.74',
  f2(run(9, .88, .85).shortfall) === '0.22' && f2(run(9, 1, .85).mvEq) === '0.12' && f2(run(9, .88, .95).mvEq) === '0.40' && f2(run(9, 1, .95).mvEq) === '0.74');
// 单调性：提款越多，按市价权益不增
let mono = true; for (const ps of [1, .88]) for (const pl of [.95, .85]) { let prev = Infinity; for (let p = 0; p <= 100; p += 5) { const v = run(D * p / 100, ps, pl).mvEq; if (v > prev + 1e-12) mono = false; prev = v; } }
ok('权益随提款比例单调不增（四种组合）', mono);
// 边界
ok('提款 0：权益 = 1 − 证券亏损', near(run(0, PS, PL).mvEq, 0.676));
ok('提款恰为 1.3：没有卖出', run(1.3, PS, PL).bookS === 0);
ok('账面权益在卖证券阶段下降、按市价权益不变', near(run(1.8, PS, PL).mvEq, 0.676) && run(1.8, PS, PL).bookEq > 0.676);

// ---------- 四、结构 ----------
ok('小题 4 道', (body.match(/【小题 \d】/g) || []).length === 4);
ok('图 3 张', (body.match(/【图 \d】/g) || []).length === 3);
ok('正文 ## 节 8 个', (body.match(/^## /gm) || []).length === 8);
ok('展开 2 处', (body.match(/【展开】/g) || []).length === 2);
ok('正文无行话与弃用词', !/轧空|北岭银行|盘口|扫货|吃单/.test(body));
ok('正文不用 SVB 缩写', !/SVB/.test(body));
ok('要点 3–5 条', (() => { const k = lesson.slice(lesson.indexOf('### 本课要点'), lesson.indexOf('### 参考来源')); const n = (k.match(/^- /gm) || []).length; return n >= 3 && n <= 5; })());
ok('图 1 与资产排队表口径一致（当天可卖出或抵押）', lesson.includes('当天可卖出或抵押') && lesson.includes('当天可以卖出，或拿去抵押借钱') && !lesson.includes('几天内可卖') && figs.includes('当天可卖出或抵押') && !figs.includes('几天内可卖'));

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
