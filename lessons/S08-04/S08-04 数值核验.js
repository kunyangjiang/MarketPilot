// S08-04 数值核验：重算课文与图方案里的数字，并断言它们确实出现在文件里。
// 运行：node "S08-04 数值核验.js"（任意目录均可）。不依赖网络。
'use strict';
const fs = require('fs');
const path = require('path');
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r/g, '');
const lesson = read('S08-04 课文 v1 候选.md');
const figs = read('S08-04 图与交互方案 v1 候选.md');

let pass = 0, fail = 0;
function ok(name, cond, note) { if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); } }
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
const inL = s => ok('课文含「' + s + '」', lesson.includes(s));
const inF = s => ok('图方案含「' + s + '」', figs.includes(s));
const n0 = x => x.toLocaleString('en-US');
const usd = x => '$' + x.toLocaleString('en-US');

// ---------- 一、开场 ----------
const LAM = 0.10 / 1000, P0 = 50, EXT = 30000;
ok('外部卖单应跌 $3', near(EXT * LAM, 3));
ok('实际跌 $12 是应有的四倍', near((P0 - 38) / (EXT * LAM), 4));
ok('多出的 $9 对应 90,000 股', near((12 - 3) / LAM, 90000));
['30,000 股', '停在 $47', '价格是 $38', '多出来的 $9', '90,000 股的卖单', '是应有幅度的四倍'].forEach(inL);

// ---------- 二、单个账户 ----------
const N = 1000, D = 36000, M = 0.25;
const acct = p => ({ V: N * p, E: N * p - D, R: M * N * p });
const a50 = acct(50), a45 = acct(45);
ok('$50 权益 14,000、占 28%', a50.E === 14000 && near(a50.E / a50.V, 0.28));
ok('杠杆约 3.57', (a50.V / a50.E).toFixed(2) === '3.57');
ok('跌 10% 权益少约 35.7%', near((45 - 50) / 50, -0.1) && ((a50.E - a45.E) / a50.E * 100).toFixed(1) === '35.7');
ok('追缴线 $48', near(D / (N * (1 - M)), 48));
const short = a45.R - a45.E;
ok('缺口 2,250', a45.E === 9000 && a45.R === 11250 && short === 2250);
ok('补钱后合格', near(45000 - (D - short), M * 45000) && D - short === 33750);
const sell = short / M;
ok('卖 9,000 = 200 股 = 缺口 4 倍', sell === 9000 && sell / 45 === 200 && sell / short === 4);
const n1 = N - 200, D1 = D - sell;
ok('卖后市值 36,000、欠 27,000、权益 9,000、25%', n1 * 45 === 36000 && D1 === 27000 && n1 * 45 - D1 === 9000 && near((n1 * 45 - D1) / (n1 * 45), 0.25));
ok('新追缴线 = 现价 45', near(D1 / (n1 * (1 - M)), 45));
const E43 = n1 * 43 - D1, R43 = M * n1 * 43;
ok('$43 时权益 7,400、要求 8,600、缺口 1,200、卖 4,800、112 股', E43 === 7400 && R43 === 8600 && R43 - E43 === 1200 && (R43 - E43) / M === 4800 && Math.ceil(4800 / 43) === 112);
ok('跳空到 $34：市值 34,000，差 2,000', N * 34 === 34000 && D - N * 34 === 2000);
['$14,000', '28%', '3.57', '35.7%', '$48。', '$2,250', '$11,250', '$33,750', '$2,250 ÷ 25% = $9,000', '200 股', '$27,000 ÷ (800 × 75%) = $45',
  '$7,400', '$8,600', '$1,200', '$4,800', '112 股', '$34,000', '还差 $2,000', '缺口的 4 倍'].forEach(inL);
['| $12,500 |', '$11,250（缺口 $2,250）', '| $27,000 |'].forEach(inF);

// 小题 1
const q = { n: 500, D: 15000 };
ok('小题 1 追缴线 40', near(q.D / (q.n * 0.75), 40));
const qE = q.n * 36 - q.D, qR = 0.25 * q.n * 36;
ok('小题 1：权益 3,000、要求 4,500、缺口 1,500、卖 6,000、167 股', qE === 3000 && qR === 4500 && qR - qE === 1500 && 1500 / 0.25 === 6000 && Math.ceil(6000 / 36) === 167 && (6000 / 36).toFixed(1) === '166.7');
['$15,000 ÷ (500 × 75%) = $40', '$18,000', '$1,500 ÷ 25% = $6,000', '166.7 股', '167 股'].forEach(inL);

// ---------- 三、链条模型 ----------
const GROUPS = [['甲', 20, 36000], ['乙', 30, 34500], ['丙', 40, 33000], ['丁', 50, 27000]];
// k：每 1,000 股价格变动（美分）
function run({ shock = 30000, k = 10, m = 25, mode = 'all', groups = GROUPS }) {
  const g = groups.map(([id, a, d]) => ({ id, n: a * 1000, D: a * d }));
  let P = 5000 - shock / 1000 * k; const start = P / 100; const rows = [];
  for (let r = 1; r <= 100; r++) {
    const p = P / 100; const sold = [];
    for (const a of g) {
      if (!a.n) continue; const E = a.n * p - a.D;
      if (E * 100 >= m * a.n * p - 1e-6) continue;
      const x = mode === 'all' ? a.n : Math.min(a.n, Math.ceil(a.n - E / (m / 100 * p) - 1e-9));
      sold.push([a.id, x, p]); a.n -= x; a.D -= x * p;
    }
    const tot = sold.reduce((u, v) => u + v[1], 0); if (!tot) break;
    P = Math.round((P - tot / 1000 * k) * 1000) / 1000;
    rows.push({ at: p, sold, tot, after: P / 100 });
  }
  return { start, end: P / 100, rows, total: rows.reduce((u, r) => u + r.tot, 0) };
}
const line = (d, m) => d / (1000 * (1 - m));
GROUPS.forEach(([id, a, d]) => {
  const row = `| ${id} | ${a} | ${n0(a * 1000)} | ${usd(d)} |`;
  inL(row + ` $${line(d, 0.25)} |`);
  inF(row + ` $${line(d, 0.25).toFixed(2)} | $${line(d, 0.30).toFixed(2)} |`);
});
const base = run({});
ok('基准：起点 47', base.start === 47);
ok('基准：三轮 20,000 / 30,000 / 40,000', base.rows.map(r => r.tot).join() === '20000,30000,40000');
ok('基准：45 / 42 / 38', base.rows.map(r => r.after).join() === '45,42,38');
ok('基准：强制 90,000 是起因三倍', base.total === 90000 && base.total / EXT === 3);
ok('基准：整户成交即使按轮末价仍够还债', base.rows.every(r => r.sold.every(([id]) => { const d = GROUPS.find(g => g[0] === id)[2]; return r.after * 1000 >= d; })));
const dE = 1000 * 38 - 27000;
ok('丁批在 $38 权益 11,000、约 28.9%', dE === 11000 && (dE / 38000 * 100).toFixed(1) === '28.9');
// 逐轮跌幅之比（按 S07-04 循环增益的读法：上一轮跌幅 → 本轮引出的跌幅）
const drops = [base.start === 47 ? 3 : NaN, ...base.rows.map((r, i) => (i ? base.rows[i - 1].after : base.start) - r.after)];
ok('基准逐轮跌幅 3 / 2 / 3 / 4', drops.map(x => +x.toFixed(6)).join() === '3,2,3,4');
ok('第二、三轮比值 1.5 与约 1.33', near(drops[2] / drops[1], 1.5) && (drops[3] / drops[2]).toFixed(2) === '1.33');
['最初的 $3 引出甲批的 $2', '甲批的 $2 引出乙批的 $3', '乙批的 $3 引出丙批的 $4', '1.5 和约 1.33'].forEach(inL);
['价格再跌 $2，到 $45', '价格跌 $3，到 $42', '价格跌 $4，到 $38', '强制卖出合计 90,000 股，跌 $9', '$11,000', '28.9%', '只是因为差了 $2'].forEach(inL);

const alt = run({ groups: [GROUPS[0], GROUPS[1], ['丙', 40, 30750], GROUPS[3]] });
ok('丙批欠 30,750：线 41', near(line(30750, 0.25), 41));
ok('丙批欠 30,750：停在 42、强制 50,000', alt.end === 42 && alt.total === 50000);
['$30,750', '追缴线是 $41', '强制卖出是 50,000 股', '从 $38 变成 $42'].forEach(inL);

const deep = run({ k: 5 });
ok('深一倍：48.50，一轮不发生', deep.start === 48.5 && deep.rows.length === 0);
inL('压到 $48.50');

// 小题 2
const q2 = run({ shock: 45000 });
ok('小题 2：45.50 → 40.50 → 36.50', q2.start === 45.5 && q2.rows.map(r => r.after).join() === '40.5,36.5' && q2.rows[0].tot === 50000 && q2.rows[1].tot === 40000);
['$45.50', '$40.50', '$36.50', '差 50 美分'].forEach(inL);
ok('小题 2 答案 B 对应 36.50', /B\. \$36\.50/.test(lesson) && /\*\*答案：\*\* B。价格先到 \$45\.50/.test(lesson));

// 只卖到线
const part = run({ mode: 'line' });
ok('只卖到线：第 1 轮 1,277 股到约 46.87', part.rows[0].tot === 1277 && part.rows[0].after.toFixed(2) === '46.87');
ok('只卖到线：再卖 153、18 股', part.rows[1].tot === 153 && part.rows[2].tot === 18);
ok('只卖到线：停约 46.85，合计 1,451', part.end.toFixed(2) === '46.85' && part.total === 1451);
ok('只卖到线：只有甲批被卖', part.rows.every(r => r.sold.every(s => s[0] === '甲')));
['1,277 股', '$46.87', '153 股', '18 股', '$46.85', '1,451 股'].forEach(inL);
const pd = part.rows.map((r, i) => (i ? part.rows[i - 1].after : part.start) - r.after);
ok('只卖到线：$3 引出约 13 美分', Math.round(pd[0] * 100) === 13);
ok('只卖到线：下一圈约为 13 美分的一成多（0.10–0.13）', pd[1] / pd[0] > 0.10 && pd[1] / pd[0] < 0.13);
['只引出约 13 美分', '一成多'].forEach(inL);

// 提高维持要求
const l30 = GROUPS.map(g => line(g[2], 0.30).toFixed(2));
ok('30% 追缴线', l30.join() === '51.43,49.29,47.14,38.57');
l30.forEach(x => inL('$' + x));
const m0 = run({ shock: 0, m: 30 });
ok('无外部卖单、30%：48 → 45 → 41，90,000 股', m0.rows.map(r => r.after).join() === '48,45,41' && m0.total === 90000 && m0.rows.map(r => r.sold.map(s => s[0]).join('')).join() === '甲,乙,丙');
const m3 = run({ m: 30 });
ok('30,000 股且 30%：33，140,000 股，四批全卖', m3.end === 33 && m3.total === 140000);
['| 外部卖单 30,000 股 | 25% | $38 | 90,000 股 |', '| 没有外部卖单 | 30% | $41 | 90,000 股 |', '| 外部卖单 30,000 股 | 30% | $33 | 140,000 股 |', '从 $50 到了 $41'].forEach(inL);

// 小题 3：B、C 不能阻止
const paid = run({ groups: [GROUPS[0], GROUPS[1], GROUPS[2], ['丁', 50, 20000]] });
ok('小题 3：丁批少欠，结果不变', paid.end === 38 && paid.total === 90000);
ok('小题 3 答案 A', /\*\*答案：\*\* A。价格只到 \$48\.50/.test(lesson));

// 边界：恰好等于追缴线不触发
ok('边界：起点恰为 48 不触发', run({ shock: 20000 }).rows.length === 0 && run({ shock: 20000 }).start === 48);
ok('边界：任何组合中没有批次权益为负', [0, 15000, 30000, 45000].every(shock => [25, 30].every(m => [10, 5].every(k => ['all', 'line'].every(mode => run({ shock, m, k, mode }).rows.every(r => r.sold.every(([id]) => { const d = GROUPS.find(g => g[0] === id)[2]; return mode !== 'all' || r.at * 1000 > d; })))))));

// 图 2 的 32 个组合
for (const mode of ['all', 'line']) for (const m of [25, 30]) for (const k of [10, 5]) for (const shock of [0, 15000, 30000, 45000]) {
  const r = run({ shock, k, m, mode });
  inF(`| ${mode === 'all' ? '整户卖掉' : '只卖到线'} | ${m}% | $${(k / 100).toFixed(2)} | ${n0(shock)} | $${r.start.toFixed(2)} | ${r.rows.length} | ${n0(r.total)} | $${r.end.toFixed(2)} |`);
}

// ---------- 四、引用的单个数字（只断言课文与来源登记一致，不能代替读原文） ----------
['5166 点', '3663 点', '6.6 倍', '1.4 倍', '两到三倍', '约 5 个百分点', '10 到 15 个交易日', '30 至 40 个交易日', '1/1.3', '10% 的涨跌幅限制',
  '低于 130%', '2 个交易日内', '不低于 150%', '2019 年 8 月', '1980 到 2003 年'].forEach(inL);
ok('担保比例 130% 相当于权益占比约 23.1%（供来源登记说明）', ((1 - 1 / 1.3) * 100).toFixed(1) === '23.1');

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
