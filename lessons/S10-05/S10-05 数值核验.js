// S10-05 数值核验：重算课文与图方案里的每个计算，并断言数字确实出现在文件里。
// 运行：node "S10-05 数值核验.js"（任意目录均可）。不依赖网络。
// 文献与法规里的单个数字（185 亿枚、74.2 亿枚、46.5 亿美元、5.89 万亿枚、26% / 76%、33 亿美元、0.88 美元、93 天等）
// 只核对课文写了该数，并对能重算的部分做内部一致性检查；出处见《来源登记与证据核验表》。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S10-05 课文 v1 候选.md');
const figs = read('S10-05 图与交互方案 v1 候选.md');
const body = lesson.slice(lesson.indexOf('\n---') + 4);

let pass = 0, fail = 0;
function ok(name, cond, note) {
  if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); }
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));
const fmt = x => Math.round(x).toLocaleString('en-US');

// ---------- 一、挤兑模型（第 3 节、图 2、小题 1） ----------
// 100 位持有人各 1,000 枚 UST；LUNA 起点总市值 N0；每换走一人，LUNA 少 1,000（被拿走）+ d（额外下跌）。
const H = 100, U = 1000;
const N = (N0, d, n) => Math.max(0, N0 - (U + d) * n);
const wait = (N0, d, n) => n >= H ? NaN : Math.min(U, N(N0, d, n) / (H - n));     // 留下的人平均能分到
const exitPay = (N0, d, n) => Math.min(U, N(N0, d, n));                           // 第 n+1 个换的人拿到
const thresh = (N0, d) => N0 < H * U ? 0 : (d === 0 ? Infinity : (N0 - H * U) / d); // 门槛人数
const zeroAt = (N0, d) => N0 / (U + d);                                           // LUNA 归零的人数
{
  ok('起点 LUNA 是 UST 的 1.75 倍', near(175000 / 100000, 1.75));
  ok('门槛 50 人（175,000 − 2,500n = 100,000 − 1,000n）', near(thresh(175000, 1500), 50));
  ok('50 人换走时留下的人仍拿 $1,000', near(wait(175000, 1500, 50), 1000));
  ok('60 人换走：LUNA 剩 $25,000，40 人分，每人 $625', near(N(175000, 1500, 60), 25000) && near(wait(175000, 1500, 60), 625));
  ok('第 70 人换完 LUNA 归零；前 70 人足额', near(zeroAt(175000, 1500), 70) && near(exitPay(175000, 1500, 69), 1000) && near(exitPay(175000, 1500, 70), 0));
  ok('一共付出 $70,000；$105,000 没有落到任何人手里', 70 * U === 70000 && 175000 - 70000 === 105000 && 70 * 1500 === 105000);
  // 额外下跌为 0：任何 n 下覆盖率 ≥ 1，等永远不比换差
  let noRun = true; for (let n = 0; n < 100; n++) if (N(175000, 0, n) < (H - n) * U) noRun = false;
  ok('额外下跌为 0 时门槛不存在', noRun && thresh(175000, 0) === Infinity);
  ok('起点 $130,000：门槛 20 人', near(thresh(130000, 1500), 20));
  ok('起点 $95,000：一开始就该换（覆盖率 0.95）', thresh(95000, 1500) === 0 && near(wait(95000, 1500, 0), 950));
  inL('一共是 $100,000 的承诺', 'LUNA 的总市值是 $175,000，看上去足足是 UST 的 1.75 倍', '还要另外跌掉 $1,500',
      '175,000 − 2,500n', '(175,000 − 2,500n) ÷ (100 − n)', '两者相等时，n = 50', '所以门槛是 50 人',
      'LUNA 还剩 $25,000，由 40 位持有人分，每人约 $625', '到第 70 人换完，LUNA 的市值归零', '前 70 人拿全额',
      '最后一共只付出去 $70,000', '其中 $105,000 没有落到任何人手里', '(130,000 − 100,000) ÷ 1,500 = 20 人', '掉到 $95,000');
  // 小题 1
  const w30 = wait(130000, 1500, 30);
  ok('小题 1：30 人换走后 LUNA 剩 $55,000，70 人分，约 $786', near(N(130000, 1500, 30), 55000) && Math.round(w30) === 786);
  ok('小题 1 干扰项 B：$30,000 富余 ÷ $1,000 = 30 的错算', near((130000 - 100000) / 1000, 30));
  ok('小题 1 干扰项 C：55,000 ÷ 100 = 550', near(55000 / 100, 550));
  inL('A. 门槛 20 人；约 $786', 'C. 门槛 20 人；$550', '130,000 − 2,500n = 100,000 − 1,000n，n = 20', '130,000 − 75,000 = $55,000，由 70 人分，每人约 $786');
  // 图 2 静态表：三种起点、额外下跌 $1,500 时的门槛与归零人数
  ok('图 2：$130,000 时归零于 52 人；$95,000 时 38 人', near(zeroAt(130000, 1500), 52) && near(zeroAt(95000, 1500), 38));
  inF('| $175,000 | 1.75 | 50 人 | 70 人 |', '| $130,000 | 1.30 | 20 人 | 52 人 |', '| $95,000 | 0.95 | 0 人（一开始就该换） | 38 人 |');
  // 图 2 网格：图方案列出的若干格
  const grid = [[175000, 1500, 60, 25000, 625, 1000], [175000, 0, 60, 115000, 1000, 1000], [130000, 1500, 30, 55000, 786, 1000], [95000, 0, 50, 45000, 900, 1000], [95000, 1500, 40, 0, 0, 0]];
  for (const [N0, d, n, Nn, w, e] of grid) {
    ok(`图 2 网格 N0=${N0} d=${d} n=${n}`, near(N(N0, d, n), Nn) && Math.round(wait(N0, d, n)) === w && near(exitPay(N0, d, n), e));
    inF(`| $${fmt(N0)} | $${fmt(d)} | ${n} | $${fmt(Nn)} | $${fmt(w)} | $${fmt(e)} |`);
  }
  // 门槛就是覆盖率等于 1 的时刻
  ok('门槛处 LUNA 剩余市值 = 剩余 UST', near(N(175000, 1500, 50), (H - 50) * U) && near(N(130000, 1500, 20), (H - 20) * U));
}

// ---------- 二、单个借款账户（第 5 节、小题 3） ----------
const LT = 0.8, CF = 0.5;
{
  const Q = 100, D = 1520, P0 = 20;
  const hf = (q, p, d) => q * p * LT / d;
  ok('起点健康因子 ≈ 1.05', near(Math.round(hf(Q, P0, D) * 100) / 100, 1.05));
  ok('清算价 $19', near(D / (Q * LT), 19));
  ok('$18 时健康因子 ≈ 0.95', near(Math.round(hf(Q, 18, D) * 100) / 100, 0.95));
  const repay = CF * D, seizeV = repay * 1.05, seizeQ = seizeV / 18;
  ok('还 $760，拿走 $798，约 44.33 枚', near(repay, 760) && near(seizeV, 798) && near(Math.round(seizeQ * 100) / 100, 44.33));
  const q2 = Q - seizeQ, v2 = q2 * 18;
  ok('清算后剩约 55.67 枚、约 $1,002、健康因子约 1.05', near(Math.round(q2 * 100) / 100, 55.67) && Math.round(v2) === 1002 && near(Math.round(hf(q2, 18, 760) * 100) / 100, 1.05));
  ok('借款人多付 $38', near(seizeV - repay, 38));
  inL('他借走 $1,520', '$2,000 × 80% ÷ $1,520 ≈ 1.05', '100 × P × 80% = 1,520，P = $19', '$1,800 × 80% ÷ $1,520 ≈ 0.95',
      '还掉一半，$760，拿走价值 $760 × 1.05 = $798 的代币甲，按 $18 是约 44.33 枚', '剩约 55.67 枚，市值约 $1,002，债务 $760，健康因子约 1.05', '多付了 $38');
  // 小题 3
  const L3 = 3000 / (200 * LT), hf3 = hf(200, 17, 3000), s3 = 1500 * 1.05 / 17;
  ok('小题 3：清算价 $18.75，$17 时 HF ≈ 0.91，拿走约 92.6 枚', near(L3, 18.75) && near(Math.round(hf3 * 100) / 100, 0.91) && near(Math.round(s3 * 10) / 10, 92.6));
  ok('小题 3 干扰项：88.2 枚（无奖励）、$15.00（未乘阈值）', near(Math.round(1500 / 17 * 10) / 10, 88.2) && near(3000 / 200, 15));
  inL('A. $18.75；约 92.6 枚', 'B. $18.75；约 88.2 枚', 'C. $15.00；约 92.6 枚', '200 × P × 80% = 3,000，P = $18.75', '3,400 × 80% ÷ 3,000 ≈ 0.91', '拿走价值 $1,575 的代币甲，即约 92.6 枚');
}

// ---------- 三、清算接力（第 5 节表、图 4） ----------
function cascade(shock, LS, lam = 0.10 / 1000) {
  const g = [{ n: '甲', Q: 10000, L: 19 }, { n: '乙', Q: 20000, L: 17.8 }, { n: '丙', Q: 30000, L: 16.5 }].map(x => ({ ...x, D: x.L * LT * x.Q }));
  let P = 20 - lam * shock; const rows = []; let gap = 9;
  for (let r = 1; r <= 40; r++) {
    let sold = 0; const who = [];
    for (const x of g) {
      if (x.Q <= 1e-9) continue;
      const h = x.Q * P * LT / x.D; gap = Math.min(gap, Math.abs(h - 1));
      if (h < 1) {
        let repay = CF * x.D, seize = repay * (1 + LS) / P;
        if (seize > x.Q) { seize = x.Q; repay = x.Q * P / (1 + LS); }
        x.Q -= seize; x.D -= repay; sold += seize; who.push(x.n);
      }
    }
    if (!sold) break;
    const P0 = P; P -= lam * sold; rows.push({ r, P0, who, sold, P });
  }
  const total = rows.reduce((a, x) => a + x.sold, 0);
  const bad = g.filter(x => x.Q <= 1e-9).reduce((a, x) => a + x.D, 0);
  return { P, rows, g, total, bad, gap };
}
{
  ok('三组债务：152,000 / 284,800 / 396,000', near(19 * 0.8 * 10000, 152000) && near(17.8 * 0.8 * 20000, 284800) && near(16.5 * 0.8 * 30000, 396000));
  ok('甲组 = 100 户 × 上面的账户', near(100 * 100, 10000) && near(100 * 1520, 152000));
  ok('外来 20,000 枚 → $18', near(20 - 0.0001 * 20000, 18));
  const c = cascade(20000, 0.05);
  const expect = [['18.00', '甲', 4433, '17.56'], ['17.56', '乙', 8516, '16.71'], ['16.71', '甲', 2389, '16.47'], ['16.47', '丙', 12626, '15.20'], ['15.20', '乙', 4917, '14.71'], ['14.71', '甲', 1356, '14.58']];
  ok('20,000 枚、5%：六轮', c.rows.length === 6);
  c.rows.forEach((x, i) => {
    const [p0, w, s, p1] = expect[i];
    ok(`第 ${i + 1} 轮 ${p0} ${w} ${s} ${p1}`, x.P0.toFixed(2) === p0 && x.who.join('') === w && Math.round(x.sold) === s && x.P.toFixed(2) === p1);
    const label = w + (i === 2 || i === 4 ? '（第二次）' : i === 5 ? '（第三次）' : '');
    inL(`| ${i + 1} | $${p0} | ${label} | ${s.toLocaleString('en-US')} | $${p1} |`);
  });
  ok('合计约 34,237 枚，停在约 $14.58，无坏账', Math.round(c.total) === 34237 && c.P.toFixed(2) === '14.58' && c.bad === 0);
  ok('终局三组健康因子都 ≥ 1', c.g.every(x => x.Q * c.P * LT / x.D >= 1));
  inL('引出的清算卖单合计约 34,237 枚，价格停在约 $14.58', '甲组被清算了三次');
  const c15 = cascade(15000, 0.05);
  ok('15,000 枚：$18.50，只清算甲一次，停在约 $18.07', near(20 - 1.5, 18.5) && c15.rows.length === 1 && c15.rows[0].who.join('') === '甲' && c15.P.toFixed(2) === '18.07');
  ok('乙组清算价 $17.8 在 $18.07 下方二十多美分', c15.P - 17.8 > 0.2 && c15.P - 17.8 < 0.3);
  inL('价格到 $18.50，只清算甲组一次，停在约 $18.07', '二十多美分');
  const c10 = cascade(20000, 0.10);
  ok('奖励 10%：同样 20,000 枚停在约 $12.63', c10.P.toFixed(2) === '12.63');
  inL('价格停在约 $12.63');
  const c30 = cascade(30000, 0.05);
  ok('30,000 枚：甲组抵押品清算光，坏账约 $4,035', c30.g[0].Q <= 1e-9 && Math.round(c30.bad) === 4035);
  inL('还剩约 $4,035 的债务没有任何抵押品');
  // 1.05 倍：抵押率 CR < 1 + LS 时，清算一半后 CR' = 2CR − (1 + LS) < CR
  let worse = true, better = true;
  for (let cr = 0.6; cr < 1.05; cr += 0.01) if (!(2 * cr - 1.05 < cr)) worse = false;
  for (let cr = 1.06; cr < 1.25; cr += 0.01) if (!(2 * cr - 1.05 > cr)) better = false;
  ok('抵押品低于债务 1.05 倍时越清算越糟，高于时改善', worse && better);
  inL('低于债务的 1.05 倍');
  // 图 4 终局表：五种卖单 × 两种奖励
  const tbl = [];
  for (const s of [5000, 15000, 20000, 25000, 30000]) for (const LS of [0.05, 0.10]) {
    const o = cascade(s, LS);
    const line = `| ${s.toLocaleString('en-US')} | ${Math.round(LS * 100)}% | ${o.rows.length} | ${Math.round(o.total).toLocaleString('en-US')} | $${o.P.toFixed(2)} | $${Math.round(o.bad).toLocaleString('en-US')} |`;
    tbl.push(line); inF(line);
    ok(`图 4 ${s}/${LS}：离临界不太近（|HF−1| > 0.0002）`, o.gap > 0.0002, o.gap.toFixed(5));
  }
  inF('每净卖出 1,000 枚价格跌 $0.10', '清算价 $19、$17.8、$16.5');
}

// ---------- 四、文献与法规的单个数字（只核对课文写了） ----------
inL('发行量约 185 亿枚', '约 74.2 亿枚 UST', '约 46.5 亿美元', '约 5.89 万亿枚', '约 500 亿美元', '不到 20 美分',
    '约 0.34 个百分点', '约 8% 的储备、33 亿美元', '一度跌到 0.88 美元', '约 420 亿美元', '约 19.5%', '每天约 600 万美元',
    '约有 120 亿枚存在 Anchor 上', '只比流通中的 UST 多约 40 亿美元', '约 25 亿美元',
    '跌到 0.75 美元', '0.2 到 0.9 美元', '不到 20 亿枚 UST', '平均亏损约 26%', '约 76%', '约 750 万个区块、2.28 亿笔交易',
    '19 家中心化交易平台', '在 5% 到 15% 之间', '不超过 93 天', '2025 年 7 月 18 日',
    '2027 年 1 月 18 日', '银发〔2021〕237号', '2021 年 9 月 15 日', '银发〔2026〕42号', '2026 年 2 月 6 日');
ok('33 亿 ÷ 421 亿 ≈ 8%', Math.round(33 / 421 * 100) === 8);
ok('46.5 ÷ 74.2 ≈ 每枚 0.63 美元（低于面值）', near(Math.round(46.5 / 74.2 * 100) / 100, 0.63));
ok('120 ÷ 185 ≈ 65%', Math.round(120 / 185 * 100) === 65);
ok('货币监理署最终规则 2026-10-21 加 120 天 = 2027-02-18，晚于签署满 18 个月', (() => { const d = new Date(Date.UTC(2026, 9, 21)); d.setUTCDate(d.getUTCDate() + 120); return d.toISOString().slice(0, 10) === '2027-02-18'; })());
ok('签署后 18 个月 = 2027-01-18', (() => { const d = new Date(Date.UTC(2025, 6, 18)); d.setUTCMonth(d.getUTCMonth() + 18); return d.toISOString().slice(0, 10) === '2027-01-18'; })());

// ---------- 五、结构 ----------
ok('小题 4 道', (body.match(/【小题 \d】/g) || []).length === 4);
ok('图 4 张，编号 1–4 连续', JSON.stringify([...new Set(body.match(/【图 \d】/g) || [])]) === JSON.stringify(['【图 1】', '【图 2】', '【图 3】', '【图 4】']));
ok('图方案四张图与课文编号一致', ['## 图 1 ', '## 图 2 ', '## 图 3 ', '## 图 4 '].every(h => figs.includes(h)));
ok('玩具银行沿用桥头银行，不用河岸银行', body.includes('桥头银行') && !body.includes('河岸银行') && !figs.includes('河岸银行'));
ok('时间线图不画价格或市值曲线', figs.includes('不画价格、市值或供应量曲线') && body.includes('不画价格或市值曲线'));
ok('正文不再写 Anchor 借款上限与比特币储备枚数', !/8\.03 万枚|先后调到 60%|119\.18/.test(body));
ok('正文 ## 节 8 个', (body.match(/^## /gm) || []).length === 8);
ok('展开 1 处、中国对照 1 处', (body.match(/【展开】/g) || []).length === 1 && (body.match(/【中国对照】/g) || []).length === 1);
ok('正文无弃用词与行话', !/轧空|北岭银行|盘口|扫货|吃单/.test(body));
ok('正文无课号式回指', !/第 ?\d+ ?阶段第|本阶段第|S\d\d-\d\d/.test(body.split('### 参考来源')[0]));
ok('正文没有投资建议式措辞', !/建议买入|建议卖出|值得投资|可以买/.test(body));

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
