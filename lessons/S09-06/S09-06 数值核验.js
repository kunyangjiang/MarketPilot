// S09-06 数值核验：重算课文与图方案里的每个计算，并断言数字确实出现在文件里。
// 运行：node "S09-06 数值核验.js"（任意目录均可）。不依赖网络。
// 模型：Acemoglu、Ozdaglar 与 Tahbaz-Salehi（2015）的结构，n = 3；数字为本课假设。规格见《图与交互方案》。
// 文献中的单个数字（厄珀的 29%、25%、104 起等）这里只核对课文写了该数；出处见《来源登记与证据核验表》。
'use strict';
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const read = f => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r/g, '');
const lesson = read('S09-06 课文 v1 候选.md');
const figs = read('S09-06 图与交互方案 v1 候选.md');
const body = lesson.slice(lesson.indexOf('\n---') + 4);

let pass = 0, fail = 0;
function ok(name, cond, note) {
  if (cond) pass++; else { fail++; console.log('失败：' + name + (note ? '（' + note + '）' : '')); }
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;
const inL = (...a) => a.forEach(s => ok('课文含「' + s + '」', lesson.includes(s)));
const inF = (...a) => a.forEach(s => ok('图方案含「' + s + '」', figs.includes(s)));
const f2 = x => { const r = Math.round(x * 100 + 1e-9) / 100; return Math.abs(r - Math.round(r)) < 1e-9 ? String(Math.round(r)) : r.toFixed(2); };

// ---------- 模型 ----------
const a = 12, v = 10, y = 9, N = ['甲', '乙', '丙'];
const RING = [[0, y, 0], [0, 0, y], [y, 0, 0]];            // 甲欠乙，乙欠丙，丙欠甲
const COMP = [[0, y / 2, y / 2], [y / 2, 0, y / 2], [y / 2, y / 2, 0]];
const ISO = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
const scale = (Y, k) => Y.map(r => r.map(x => x * k));

// 支付均衡：senior = 外部债务优先；否则外部与同业按比例分。start = 'full' 或 'zero'
function solve(Y, z, senior, start = 'full') {
  const n = z.length, out = Y.map(r => r.reduce((s, x) => s + x, 0));
  let x = Y.map(r => r.map(e => start === 'full' ? e : 0));
  for (let it = 0; it < 20000; it++) {
    let diff = 0; const nx = Y.map(r => r.map(() => 0));
    for (let i = 0; i < n; i++) {
      let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
      const res = z[i] + inflow;
      const ratio = senior ? (out[i] > 0 ? Math.min(1, Math.max(0, res - v) / out[i]) : 1)
                           : Math.min(1, Math.max(0, res) / (v + out[i]));
      for (let j = 0; j < n; j++) { nx[i][j] = Y[i][j] * ratio; diff = Math.max(diff, Math.abs(nx[i][j] - x[i][j])); }
    }
    x = nx; if (diff < 1e-14) break;
  }
  const rep = [];
  for (let i = 0; i < n; i++) {
    let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
    const res = z[i] + inflow, owe = v + out[i];
    const inter = x[i].reduce((s, e) => s + e, 0);
    const outside = senior ? Math.min(v, Math.max(0, res)) : Math.min(1, Math.max(0, res) / owe) * v;
    rep.push({ inflow, res, inter, outside, def: res < owe - 1e-9 });
  }
  return { x, rep, d: rep.filter(r => r.def).length, who: rep.map((r, i) => r.def ? N[i] : '').join('') || '无',
           loss: rep.reduce((s, r) => s + v - r.outside, 0) };
}
const run = (Y, e, senior = true, start) => solve(Y, [a - e, a, a], senior, start);

// ---------- 一、三家的账 ----------
ok('缓冲 12 + 9 − 10 − 9 = 2', a + y - v - y === 2);
inL('12 加 9，减去 10 和 9，剩下 2', '借出和借入都是 9');
ok('体系缓冲 2 + 2 + 2 = 6', 3 * (a - v) === 6);
inL('2 + 2 + 2 = 6');

// ---------- 二、少收 5 ----------
{ const r = run(RING, 5);
  ok('环形 5：甲可用 16', near(r.rep[0].res, 16)); ok('甲还乙 6', near(r.x[0][1], 6)); ok('甲差 3', near(9 - r.x[0][1], 3));
  ok('乙可用 18', near(r.rep[1].res, 18)); ok('乙还丙 8', near(r.x[1][2], 8));
  ok('丙可用 20、剩 1', near(r.rep[2].res, 20) && near(r.rep[2].res - 19, 1)); ok('丙还甲 9（对得上）', near(r.x[2][0], 9));
  ok('环形 5：甲乙违约', r.who === '甲乙');
  inL('一共 16', '只能还 6，差 3', '一共 18', '剩下 8，欠丙 9，差 1', '一共 20', '还剩 1');
}
{ const r = run(COMP, 5);
  ok('完全 5：甲可用 16', near(r.rep[0].res, 16)); ok('甲还乙丙各 3', near(r.x[0][1], 3) && near(r.x[0][2], 3));
  ok('各差 1.5', near(4.5 - r.x[0][1], 1.5)); ok('乙可用 19.5', near(r.rep[1].res, 19.5)); ok('乙剩 0.5', near(r.rep[1].res - 19, 0.5));
  ok('完全 5：只有甲违约', r.who === '甲');
  inL('各还 3，各差 1.5', '一共 19.5', '合计 19，还剩 0.5', '切成两个 1.5');
}
ok('互不往来 5：外部少拿 3', near(run(ISO, 5).loss, 3));
// 小题 1
{ const r = run(RING, 4.5);
  ok('小题 1：甲 16.5、还乙 6.5、差 2.5', near(r.rep[0].res, 16.5) && near(r.x[0][1], 6.5));
  ok('小题 1：乙 18.5、还丙 8.5', near(r.rep[1].res, 18.5) && near(r.x[1][2], 8.5));
  ok('小题 1：丙 20.5、剩 1.5', near(r.rep[2].res, 20.5) && near(r.rep[2].res - 19, 1.5));
  ok('小题 1：甲乙违约 → C', r.who === '甲乙');
  inL('7.5 + 9 = 16.5', '还乙 6.5，差 2.5', '12 + 6.5 = 18.5', '还丙 8.5，差 0.5', '12 + 8.5 = 20.5', '还剩 1.5', '**答案：** C。甲有');
}

// ---------- 三、少收 7 ----------
{ const r = run(COMP, 7);
  ok('完全 7：甲同业 0、外部 9', near(r.rep[0].inter, 0) && near(r.rep[0].outside, 9));
  ok('完全 7：乙丙各还出 4、给两家各 2', near(r.rep[1].inter, 4) && near(r.x[1][0], 2) && near(r.x[1][2], 2) && near(r.x[2][0], 2));
  ok('完全 7：乙可用 14', near(r.rep[1].res, 14)); ok('完全 7：甲可用 9', near(r.rep[0].res, 9));
  ok('完全 7：九分之四', near(r.rep[1].inter / 9, 4 / 9)); ok('完全 7：三家违约、外部少拿 1', r.d === 3 && near(r.loss, 1));
  ok('完全 7：从零出发同一结果', near(run(COMP, 7, true, 'zero').rep[1].inter, 4));
  inL('乙和丙各还出 4，给另外两家各 2', '一共 14', '一共 9；外部欠 10，只能付 9', '九分之四', '拿到 9，少了 1');
}
// 「就算乙和丙照常还钱」：甲 5 + 9 = 14，还出 4，乙丙各少拿 4.5 − 2 = 2.5 > 2
ok('完全 7 首轮：甲 14、还出 4、各少拿 2.5 > 2', 5 + 9 === 14 && 14 - 10 === 4 && 4.5 - 4 / 2 === 2.5 && 2.5 > 2);
inL('甲也只有 14，付完外部只能还出 4，乙和丙各少拿 2.5');
{ const r = run(RING, 7);
  ok('环形 7：乙还丙 2、丙还甲 4、甲外部 9', near(r.x[1][2], 2) && near(r.x[2][0], 4) && near(r.rep[0].outside, 9));
  ok('环形 7：三家违约、外部少拿 1', r.d === 3 && near(r.loss, 1));
  inL('只能还丙 2', '还甲 4', '甲有 5 加 4，付外部 9');
}
{ const r = run(ISO, 7); ok('互不往来 7：一家、外部少拿 5', r.d === 1 && near(r.loss, 5)); inL('只有 5，欠外部 10，少了 5'); }
ok('总缺口 7 − 6 = 1', 7 - 6 === 1);

// 违约家数表（课文）与状态表（图方案）
const shocks = [1, 3, 5, 7, 9, 11];
for (const [nm, Y] of [['环形', RING], ['完全连接', COMP], ['互不往来', ISO]]) {
  const row = '| ' + nm + ' | ' + shocks.map(e => run(Y, e).d).join(' | ') + ' |';
  ok('课文违约家数表：' + nm, lesson.includes(row), row);
}
inL('| 甲少收 | 1 | 3 | 5 | 7 | 9 | 11 |');
for (const senior of [true, false]) for (const [nm, Y] of [['环形', RING], ['完全连接', COMP], ['互不往来', ISO]]) {
  if (!senior && nm === '互不往来') continue;
  for (const e of shocks) {
    const r = run(Y, e, senior), rz = run(Y, e, senior, 'zero');
    ok(`唯一性：${senior ? '优先' : '比例'} ${nm} ${e}`, r.rep.every((q, i) => near(q.inter, rz.rep[i].inter, 1e-7)));
    const row = `| ${nm} | ${e} | ${r.rep.map(q => f2(q.inter) + ' / ' + f2(q.outside)).join(' | ')} | ${r.who} | ${f2(r.loss)} |`;
    const tbl = figs.split(senior ? '### 状态表一' : '### 状态表二')[1].split('###')[0];
    ok(`图方案状态表：${senior ? '优先' : '比例'} ${nm} ${e}`, tbl.includes(row), row);
  }
}
// 翻转点
const firstDefault = (Y, k, senior = true) => { for (let e = 0; e <= 12; e += 0.001) if (run(Y, e, senior).d >= k) return e; return NaN; };
ok('环形：超过 2、4、6 依次 1、2、3 家', near(firstDefault(RING, 1), 2, 0.002) && near(firstDefault(RING, 2), 4, 0.002) && near(firstDefault(RING, 3), 6, 0.002));
ok('完全：超过 2 一家、超过 6 三家', near(firstDefault(COMP, 1), 2, 0.002) && near(firstDefault(COMP, 2), 6, 0.002));
inL('超过 2，甲倒；超过 4，乙也倒；超过 6，丙也倒', '一过 6，三家同时倒下');
ok('两种连接：外部少拿 = max(0, ε − 6)', shocks.every(e => near(run(RING, e).loss, Math.max(0, e - 6)) && near(run(COMP, e).loss, Math.max(0, e - 6))));
ok('互不往来：外部少拿 = max(0, ε − 2)', shocks.every(e => near(run(ISO, e).loss, Math.max(0, e - 2))));

// ---------- 四、换掉假设 ----------
{ const r = run(COMP, 7, false);
  ok('比例：甲 14、欠 19、约 0.74', near(r.rep[0].res, 14) && (14 / 19).toFixed(2) === '0.74');
  ok('比例：乙在甲身上少拿约 1.18', (4.5 * 5 / 19).toFixed(2) === '1.18' && near(4.5 - r.x[0][1], 4.5 * 5 / 19, 1e-9));
  ok('比例：完全 7 只有甲违约', r.who === '甲');
  inL('有 5 加 9 共 14', '外部 10 加同业 9 共 19', '约 0.74', '约 1.18');
}
{ const t = 21 - 95 / 9; ok('比例：翻转点 21 − 95/9 ≈ 10.44', t.toFixed(2) === '10.44');
  ok('比例：完全连接数值翻转点', near(firstDefault(COMP, 2, false), t, 0.002));
  ok('比例：9 时 1 家、11 时 3 家', run(COMP, 9, false).d === 1 && run(COMP, 11, false).d === 3);
  inL('从 6 挪到了约 10.4'); inF('≈ 10.44', '≈ 6.22');
  ok('比例：环形乙违约起点约 6.22', near(firstDefault(RING, 2, false), 21 - 19 * 7 / 9, 0.002) && (21 - 19 * 7 / 9).toFixed(2) === '6.22');
}
ok('同业只有 1：任何借法少收 7 只有甲', [RING, COMP].every(Y => run(scale(Y, 1 / 9), 7).who === '甲'));
inL('假设每家只欠别人 1');

// ---------- 五、共同资产 ----------
ok('40 × 6% = 2.4 > 2', near(40 * 0.06, 2.4) && 40 * 0.06 > 2);
inL('丙持有 40', '跌了 6%', '40 乘以 6%，账面少了 2.4');

// ---------- 六、中央对手方（小题 3） ----------
{ const net = RING.map((r, i) => r.reduce((s, x) => s + x, 0) - RING.reduce((s, row) => s + row[i], 0));
  ok('多边净额：每家 0', net.every(x => x === 0));
  const r = run(ISO, 7); ok('净额后少收 7：只有甲、外部少拿 5', r.who === '甲' && near(r.loss, 5));
  ok('对比环形外部少拿 1', near(run(RING, 7).loss, 1));
  inL('**答案：** B。每家欠出 9、被欠 9', '要少拿 5，而在环形或完全连接里只少拿 1');
}

// ---------- 七、结尾 ----------
ok('甲吞不下的部分 7 − 2 = 5', 7 - 2 === 5);
ok('送来 5：三种借法都无人违约', [RING, COMP, ISO].every(Y => solve(Y, [a - 7 + 5, a, a], true).d === 0));
ok('送来 4.99：甲仍违约（5 是最小数）', solve(RING, [a - 7 + 4.99, a, a], true).rep[0].def);
inL('有人给甲送来 5', '整个体系实际上只差 1');

// ---------- 八、文献中的单个数字（只核对课文写了） ----------
inL('瑞士银行总资产的 29%、德国银行的 25%', '104 起银行倒闭', '将近四分之三', '约四分之三', '约 15%', '16% 到 20%');
// v1.1：104 起倒闭与奥地利研究移入第二个「展开」；要点不再重抄正文数字
{ const ex = body.split('【展开】这类模拟怎样算，还发现了什么')[1].split(/\n\n/)[0];
  ok('104 起倒闭在「展开」里', ex.includes('104 起银行倒闭'));
  ok('奥地利研究在「展开」里', ex.includes('奥地利'));
  const pts = lesson.split('### 本课要点')[1].split('### 参考来源')[0];
  ok('要点 4 条', (pts.match(/^- /gm) || []).length === 4);
  ok('要点不含数字', !/[0-9]/.test(pts)); }
ok('16% 到 20%：比利时 20、意大利 16、英国 16', Math.min(20, 16, 16) === 16 && Math.max(20, 16, 16) === 20);

// ---------- 九、图方案一致 ----------
inF('| 外部债务 v | 10 |', '| 每家余量 a − v | 2 |', '| 体系余量 n(a − v) | 6 |', '1、3、5、7、9、11');
inL('1、3、5、7、9、11');

// ---------- 十、结构 ----------
ok('小题 3 道', (body.match(/【小题 \d】/g) || []).length === 3);
ok('图 3 张', new Set((body.match(/【图 \d】/g) || [])).size === 3);
ok('正文 ## 节 9 个', (body.match(/^## /gm) || []).length === 9);
ok('展开 2 处', (body.match(/【展开】/g) || []).length === 2);
ok('正文无行话与弃用词', !/轧空|北岭银行|盘口|扫货|吃单/.test(body));
ok('正文不用「系统性风险」（与讲分散投资时的 systematic risk 区分）', !/系统性风险/.test(body));

console.log(`通过 ${pass}，失败 ${fail}`);
process.exit(fail ? 1 : 0);
