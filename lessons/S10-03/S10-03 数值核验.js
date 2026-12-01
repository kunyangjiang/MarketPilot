// S10-03 数值核验：重算课文与图方案里的每个计算，并断言数字确实出现在文件里。
// 运行：node "S10-03 数值核验.js"（任意目录均可）。不依赖网络。
// 文献中的单个数字（16.5 bp、90 亿美元、310 bp、37 bp、2,930 / 3,158 天等）只核对课文写了该数，
// 并对能重算的部分（37 ÷ 310 ≈ 12%）做内部一致性检查；出处见《来源登记与证据核验表》。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S10-03 课文 v1 候选.md');
const figs = read('S10-03 图与交互方案 v1 候选.md');
const body = lesson.slice(lesson.indexOf('\n---') + 4);

let pass = 0, fail = 0;
function ok(name, cond, note) {
  if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); }
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));

// ---------- 一、两期树的 delta（沿用讲复制时的设定） ----------
{
  const u = 1.2, d = 0.8, R = 1.01, K = 50, S0 = 50;
  const q = (R - d) / (u - d);
  const call = S => Math.max(S - K, 0), put = S => Math.max(K - S, 0);
  const node = (S, f) => { const up = f(S * u), dn = f(S * d); return { delta: (up - dn) / (S * u - S * d), value: (q * up + (1 - q) * dn) / R }; };
  const cU = node(60, call), cD = node(40, call), pU = node(60, put), pD = node(40, put);
  const c0 = (cU.value - cD.value) / 20, p0 = (pU.value - pD.value) / 20;
  ok('看涨 delta：0.572 / 0.917 / 0', near(c0, 0.5718, 1e-3) && near(cU.delta, 0.9167, 1e-3) && near(cD.delta, 0));
  ok('看跌 delta：−0.428 / −0.083 / −1', near(p0, -0.4282, 1e-3) && near(pU.delta, -0.0833, 1e-3) && near(pD.delta, -1));
  ok('每个节点看涨与看跌 delta 之差为 1', near(c0 - p0, 1, 1e-9) && near(cU.delta - pU.delta, 1, 1e-9) && near(cD.delta - pD.delta, 1, 1e-9));
  inL('起点是 0.57 和 −0.43，涨到 $60 之后是 0.92 和 −0.08，跌到 $40 之后是 0 和 −1');
  const sh0 = 100 * c0, shU = 100 * cU.delta;
  ok('一张看涨相当的股数 57.2 → 91.7', near(Math.round(sh0 * 10) / 10, 57.2) && near(Math.round(shU * 10) / 10, 91.7));
  ok('每 $1 约 3.5 股（34.5 ÷ 10）', near(Math.round((shU - sh0) / 10 * 10) / 10, 3.5) || near(Math.round((91.7 - 57.2) / 10 * 10) / 10, 3.5));
  inL('从 57.2 股变成 91.7 股，每 $1 约 3.5 股');
  inF('每 $1 约 3.45 股', '看涨 delta 起点 0.572、$60 节点 0.917、$40 节点 0；看跌 −0.428、−0.083、−1');
  // 多头看涨 + 空头看跌 = 按 K 买一股
  let parity = true; for (let S = 20; S <= 80; S += 1) if (!near(call(S) - put(S), S - K)) parity = false;
  ok('看涨多头 + 看跌空头到期 = 按 $50 买一股', parity);
}

// ---------- 二、做市商的账与净 gamma ----------
const gPer = 4;
{
  const wk1 = 2000 * gPer - 750 * gPer, wk2 = 750 * gPer - 2000 * gPer;
  ok('第一周 +8,000 − 3,000 = +5,000', wk1 === 5000);
  ok('第二周 −8,000 + 3,000 = −5,000', wk2 === -5000);
  inL('买进了 2,000 张看涨期权，又卖给买保险的人 750 张看跌期权', '| 从备兑卖方手里买进的看涨期权 | +2,000 | 4 | +8,000 |',
      '| 卖给买保险的人的看跌期权 | −750 | 4 | −3,000 |', '| 整本账 | | | +5,000 |', '−8,000 + 3,000 = −5,000',
      '卖出 2,000 张看跌期权，只买进 750 张看涨期权', '要保持对冲，就得卖出 5,000 股', '它要买入 5,000 股');
  // 小题 1
  const n = 1200 - 2000 - 400;
  ok('小题 1：净 −1,200 张、−4,800', n === -1200 && n * gPer === -4800);
  ok('小题 1 干扰项 C：14,400', (1200 + 2000 + 400) * gPer === 14400);
  inL('净张数 1,200 − 2,000 − 400 = −1,200，净 gamma −4,800 股每美元', 'C. 买入 14,400 股', 'B. 买入 4,800 股');
  inF('+1,200 − 2,000 − 400 = −1,200 张 → −4,800 股每美元', '(1,200 + 2,000 + 400) × 4 = 14,400');
  // 小题 3
  const a = (3000 - 2000) * gPer, b = (-3000 - 2000) * gPer;
  ok('小题 3：甲 +4,000，乙 −20,000', a === 4000 && b === -20000);
  inL('A. 甲 +4,000，乙 −20,000', '甲：+3,000 − 2,000 = +1,000 张，乘 4 得 +4,000；乙：−3,000 − 2,000 = −5,000 张，得 −20,000');
  inF('+1,000 张 → +4,000', '−5,000 张 → −20,000');
}

// ---------- 三、对冲循环（图 1、第 3 节、小题 2） ----------
const lam = 0.10 / 1000;
function loop(G, Q, rounds = 8) {
  const s = lam * Q, g = -lam * G;
  const path = [s], trades = []; let inc = s, cum = s;
  for (let k = 1; k <= rounds; k++) { trades.push(-G * inc); inc = g * inc; cum += inc; path.push(cum); }
  return { s, g, x: g < 1 ? s / (1 - g) : NaN, path, trades, total: g < 1 ? -G * s / (1 - g) : NaN };
}
{
  const L = loop(5000, 10000), S = loop(-5000, 10000), U = loop(-10000, 10000, 5);
  ok('外来 10,000 股 → +$1.00', near(L.s, 1));
  ok('净多：增益 −0.5', near(L.g, -0.5));
  ok('净多：逐轮 1, 0.5, 0.75, 0.625, 0.6875', [1, 0.5, 0.75, 0.625, 0.6875].every((v, i) => near(L.path[i], v)));
  ok('净多：各轮 −5,000、+2,500、−1,250、+625', [-5000, 2500, -1250, 625].every((v, i) => near(L.trades[i], v)));
  ok('净多：最终 ≈ $0.667，合计卖出 ≈ 3,333', near(L.x, 2 / 3) && Math.round(-L.total) === 3333);
  ok('净多：8 轮部分和逼近 2/3', Math.abs(L.path[8] - 2 / 3) < 0.005);
  ok('净多：三分之一是做市商接下的', near(-L.total / 10000, 1 / 3));
  ok('净空：增益 +0.5、最终 $2.00、买入 10,000', near(S.g, 0.5) && near(S.x, 2) && near(S.total, 10000));
  ok('净空：逐轮 1, 1.5, 1.75, 1.875, 1.9375', [1, 1.5, 1.75, 1.875, 1.9375].every((v, i) => near(S.path[i], v)));
  ok('净空：各轮 5,000、2,500、1,250、625', [5000, 2500, 1250, 625].every((v, i) => near(S.trades[i], v)));
  ok('净空：第三轮约 $0.13', near(Math.round(0.125 * 100) / 100, 0.13));
  ok('净 gamma −10,000：增益 +1，逐轮 1..5，每轮买 10,000', near(U.g, 1) && [1, 2, 3, 4, 5].every((v, i) => near(U.path[i], v)) && U.trades.every(t => near(t, 10000)));
  ok('乘数：1 ÷ 1.5 ≈ 0.67，1 ÷ 0.5 = 2', near(1 / 1.5, 0.6667, 1e-4) && near(1 / 0.5, 2));
  inL('它卖出 5,000 股，价格被压回 $0.50', '要买回 2,500 股，价格回升 $0.25', '再下一轮卖出 1,250 股，价格回落约 $0.13',
      '最后停在比原来高约 $0.67 的地方', '做市商合计卖出约 3,333 股，基金的买单有三分之一是它接下的',
      '它买入 5,000 股，价格再涨 $0.50', '它再买 2,500 股，再涨 $0.25；接着 1,250 股，约 $0.13',
      '最后停在比原来高 $2.00 的地方', '做市商合计买入 10,000 股', '净多那一周：−(+5,000) × $0.0001 = −0.5',
      '净空那一周：−(−5,000) × $0.0001 = +0.5', '净多时 $1 ÷ 1.5 ≈ $0.67，净空时 $1 ÷ 0.5 = $2.00',
      '每 1,000 股把价格推高 $0.10', '这笔买单单独会让股价涨 $1.00', '把净 gamma 调到 −10,000，增益就是 +1');
  inF('| +5,000 | −0.5 | 约 +$0.67 | 卖出约 3,333 股 |', '| −5,000 | +0.5 | +$2.00 | 买入 10,000 股 |',
      '| −10,000 | +1 | 不会自己停下 | 每轮买入 10,000 股 |', '逐轮累计 $1.00、$0.50、$0.75、$0.625、$0.6875',
      '逐轮累计 $1.00、$1.50、$1.75、$1.875、$1.9375', '累计变动 $1、$2、$3、$4、$5');
  // 滑块范围：上限 +8,000 时 |g| = 0.8 < 1，逐轮收敛；整个范围内（除 −10,000）g < 1
  let allConv = true;
  for (let G = -9000; G <= 8000; G += 1000) for (let Q = -20000; Q <= 20000; Q += 5000) {
    const r = loop(G, Q, 200); if (!(Math.abs(r.g) < 1) || Math.abs(r.path[200] - r.x) > 1e-6) allConv = false;
  }
  ok('图 1 滑块范围内（−9,000 到 +8,000）逐轮都收敛到 s ÷ (1 − g)', allConv);
  ok('上限 +8,000 时 g = −0.8', near(-lam * 8000, -0.8));
  inL('−10,000 到 +8,000 股每美元，步长 1,000', '−20,000 到 +20,000 股，步长 5,000');
  inF('−10,000 到 +8,000 股每美元，步长 1,000，默认 +5,000', 'g = −0.8');
  // 小题 2
  const q2 = loop(-2500, -10000), q2w = loop(2500, -10000);
  ok('小题 2：增益 +0.25，最终 ≈ −$1.33，卖出 ≈ 3,333', near(q2.g, 0.25) && near(q2.x, -4 / 3) && Math.round(q2.total) === -3333);
  ok('小题 2 干扰项 A：−$0.80、买入 2,000', near(q2w.x, -0.8) && near(q2w.total, 2000));
  ok('小题 2 干扰项 C：只算第一轮 −$1.25、卖出 2,500', near(q2.path[1], -1.25) && near(q2.trades[0], -2500));
  inL('A. 跌约 $0.80，做市商买入约 2,000 股', 'B. 跌约 $1.33，做市商卖出约 3,333 股', 'C. 跌 $1.25，做市商卖出 2,500 股',
      '增益是 +0.25，最终变动 −$1 ÷ 0.75 ≈ −$1.33；做市商卖出 2,500 × 1.33 ≈ 3,333 股');
  // 连续调整：小步调整时固定点 x = s/(1+λΓ)，对任何 λΓ > −1 成立（用很小的步长模拟）
  function cont(G, Q, steps = 20000) { // 外来买卖分成很多小份，每份之后做市商按累计变动完全对冲
    let P = 0, hedged = 0;
    for (let i = 0; i < steps; i++) { P += lam * Q / steps; for (let k = 0; k < 50; k++) { const need = -G * P - hedged; if (Math.abs(need) < 1e-9) break; P += lam * need * 0.2; hedged += need * 0.2; } }
    return P;
  }
  ok('连续小步调整：净多 21,298 时停在 s ÷ (1 + 2.13)', Math.abs(cont(21298, 1000, 2000) - 0.1 / (1 + 2.1298)) < 1e-4);
}

// ---------- 四、gamma 随价格与时间（图 2、第 4 节） ----------
const phi = x => Math.exp(-x * x / 2) / Math.sqrt(2 * Math.PI);
const gam = (S, days, sig = 0.4, K = 50) => { const T = days / 365; const d1 = (Math.log(S / K) + sig * sig * T / 2) / (sig * Math.sqrt(T)); return 100 * phi(d1) / (S * sig * Math.sqrt(T)); };
{
  const tbl = { 90: [4.067, 3.997, 3.088], 30: [5.334, 6.946, 4.263], 5: [1.586, 17.038, 1.859] };
  const one = { 90: '| 离到期 90 天 | 4.1 | 4.0 | 3.1 |', 30: '| 离到期 30 天 | 5.3 | 6.9 | 4.3 |', 5: '| 离到期 5 天 | 1.6 | 17.0 | 1.9 |' };
  for (const d of [90, 30, 5]) {
    const v = [45, 50, 55].map(S => gam(S, d));
    ok(`gamma ${d} 天（三位小数）`, v.every((x, i) => near(Math.round(x * 1000) / 1000, tbl[d][i])), v.map(x => x.toFixed(3)).join(' '));
    ok(`gamma ${d} 天（一位小数，课文表）`, lesson.includes(one[d]) && v.every((x, i) => one[d].includes(x.toFixed(1))));
    inF(`| ${d} 天 | ${tbl[d].map(x => x.toFixed(3)).join(' | ')} |`);
  }
  ok('课文「每张约 4 股每美元」= 90 天平值', near(Math.round(gam(50, 90)), 4));
  { let mn = 99, mx = 0; for (let S = 45; S <= 55.0001; S += 0.25) { const v = gam(S, 90); mn = Math.min(mn, v); mx = Math.max(mx, v); }
    ok('90 天 $45–$55 约 3.1 到 4.2 股', near(Math.round(mn * 10) / 10, 3.1) && near(Math.round(mx * 10) / 10, 4.2), mn.toFixed(3) + '–' + mx.toFixed(3)); }
  ok('5 天 $45 与 $55 都低于 2 股', gam(45, 5) < 2 && gam(55, 5) < 2);
  inL('约为 4 股每美元', '变化不大，约 3.1 到 4.2 股'); // 后者在图描述里
  const G50 = 1250 * gam(50, 5), G45 = 1250 * gam(45, 5);
  ok('净多 1,250 张、5 天、$50：Γ ≈ +21,300', Math.abs(G50 - 21300) < 50);
  ok('增益 ≈ −2.1，乘数 ≈ 0.32，$0.10 → 约 3 美分', near(Math.round(lam * G50 * 10) / 10, 2.1) && near(Math.round(100 / (1 + lam * G50)) / 100, 0.32) && near(Math.round(0.1 / (1 + lam * G50) * 100), 3));
  ok('$45：Γ ≈ +2,000，增益 ≈ −0.2，乘数 ≈ 0.83', Math.abs(G45 - 2000) < 50 && near(Math.round(lam * G45 * 10) / 10, 0.2) && near(Math.round(100 / (1 + lam * G45)) / 100, 0.83));
  inL('净 gamma 约 +21,300 股每美元，循环增益约 −2.1，乘数约 0.32', '只挪动约 3 美分', '净 gamma 只剩约 +2,000，增益约 −0.2，乘数约 0.83', '增益变成约 +2.1，远超过 1');
  inF('Γ ≈ +21,298，g ≈ −2.13，乘数 1 ÷ (1 − g) ≈ 0.320', 'Γ ≈ +1,982，g ≈ −0.198，乘数 ≈ 0.835', '实际约 $0.032');
  // 净空 g > 1 的区域边界
  const f = S => lam * 1250 * gam(S, 5) - 1;
  const bis = (a, b) => { for (let i = 0; i < 100; i++) { const m = (a + b) / 2; (f(a) * f(m) <= 0) ? b = m : a = m; } return (a + b) / 2; };
  const lo = bis(45, 50), hi = bis(50, 55);
  ok('净空 g > 1 区域约 $47.0–$52.8', near(Math.round(lo * 10) / 10, 47.0) && near(Math.round(hi * 10) / 10, 52.8), lo.toFixed(3) + '–' + hi.toFixed(3));
  ok('边界在 $46.5 与 $53.5 之间', lo > 46.5 && hi < 53.5);
  inF('约为 $47.0 到 $52.8');
  // 看跌与看涨 gamma 相同（数值二阶差分）
  const N = x => { const t = 1 / (1 + 0.2316419 * Math.abs(x)); const y = 1 - phi(x) * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return x >= 0 ? y : 1 - y; };
  const bs = (S, days, put) => { const T = days / 365, s = 0.4, K = 50; const d1 = (Math.log(S / K) + s * s * T / 2) / (s * Math.sqrt(T)), d2 = d1 - s * Math.sqrt(T); const c = S * N(d1) - K * N(d2); return put ? c - S + K : c; };
  const h = 0.01, sd = (S, p) => (bs(S + h, 30, p) - 2 * bs(S, 30, p) + bs(S - h, 30, p)) / (h * h) * 100;
  ok('看涨与看跌 gamma 相同，且与公式一致（30 天 $50）', Math.abs(sd(50, false) - sd(50, true)) < 1e-6 && Math.abs(sd(50, false) - gam(50, 30)) < 0.05);
}

// ---------- 五、文献中的单个数字（只核对课文写了） ----------
inL('0.165 个百分点', '约 90 亿美元', '1990 到 2001 年', '3.10%', '0.37 个百分点', '大约是平均波动的 12%',
    '六十多种', '从 1974 到 2020 年', '收盘前最后半小时', '1996 年到 2020 年 5 月', '为负的有 2,930 天，为正的有 3,158 天',
    '过去十天', '2021 年在《金融研究评论》正式发表', '2006 年工作论文');
ok('37 ÷ 310 ≈ 12%', Math.round(37 / 310 * 100) === 12);
ok('16.5 bp = 0.165 个百分点', near(16.5 / 100, 0.165));

// ---------- 六、结构 ----------
ok('小题 3 道', (body.match(/【小题 \d】/g) || []).length === 3);
ok('图 2 张', new Set((body.match(/【图 \d】/g) || [])).size === 2);
ok('正文 ## 节 6 个', (body.match(/^## /gm) || []).length === 6);
ok('展开 1 处', (body.match(/【展开】/g) || []).length === 1);
ok('正文无行话与弃用词', !/轧空|北岭银行|盘口|扫货|吃单/.test(body));
ok('正文无课号式回指', !/第 ?\d+ ?阶段第|本阶段第|S\d\d-\d\d/.test(body.split('### 参考来源')[0]));
{
  const pts = (body.split('### 本课要点')[1] || '').split('### 参考来源')[0];
  ok('要点 3–5 条，且不抄数字', (pts.match(/^- /gm) || []).length >= 3 && (pts.match(/^- /gm) || []).length <= 5 && !/\d/.test(pts.replace(/增益到 1/g, '')));
  ok('无「回到标题」节', !/^## 回到标题/m.test(body));
  ok('节间有分隔线（6 节 → 至少 6 条 ---）', (body.match(/^---$/gm) || []).length >= 6);
}
ok('正文不出现行业 gamma 数据商名', !/SpotGamma|SqueezeMetrics|GEX/i.test(body));

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
