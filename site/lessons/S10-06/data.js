/* S10-06 的数字：只有这一份。浏览器里由 lesson.js 使用，组装时 config.js 用 vm 读同一个文件生成各图与表格视图
 * 全部是本课的教学假设：1 美元换 156 日元，一年期美元利率 4%、日元利率 1%，发票 15.15 亿日元；图 3 是英格兰银行季报里的单个数字 */
(function (root) {
  'use strict';
  const S = 156, IU = 0.04, IJ = 0.01, YEN = 15.15e8, YEN0 = 15e8;
  const F = x => S * (1 + IJ + x) / (1 + IU);            // x：日元基差（小数），0 时就是抛补利率平价
  const BORROW = YEN0 / S;                               // 今天借入的美元，约 961.54 万
  const wan = v => v / 1e4;                              // 美元 → 万美元
  const comma = (v, d) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
  const minus = s => String(s).replace(/^-/, '−');

  /* ---------- 图 1：两条路 ---------- */
  const PATH = {
    F0: F(0),                         // 151.5
    usd: wan(YEN / F(0)),             // 1,000 万美元
    borrow: wan(BORROW),              // 961.54 万
    yen0: YEN0 / 1e8,                 // 15 亿
    yen1: YEN0 * (1 + IJ) / 1e8,      // 15.15 亿
    repay: wan(BORROW * (1 + IU))     // 1,000 万
  };

  /* ---------- 图 2：一条缝值不值得补 ---------- */
  const XS = [0, -0.001, -0.002, -0.003, -0.005];        // 基差：0、−0.1、−0.2、−0.3、−0.5 个百分点
  const LS = [0.03, 0.05];                               // 杠杆率要求
  const TARGET = 0.10;                                   // 资本每年要赚 10%
  function cell(x, L) {
    const f = F(x), cost = YEN / f, profit = cost - 1e7, cap = BORROW * L, ret = profit / cap;
    return { x, L, f, cost: wan(cost), extra: wan(cost - 1e7), profit: wan(profit), cap: wan(cap), ret,
      worth: profit > 1e-6 && ret >= TARGET, none: Math.abs(profit) < 1e-6 };
  }
  const rows2 = XS.map(x => ({ x, a: cell(x, LS[0]), b: cell(x, LS[1]) }));

  /* ---------- 图 3：1992 年 9 月 16 日到 18 日 ---------- */
  const FLOOR = 2.7780, OPEN = 2.7794, CLOSE18 = 2.6100;
  const EVENTS = [
    { d: '16 日', t: '8:00', k: 'fx', v: '2.7794 马克', s: '英镑离下限只差一点；英格兰银行在德、法央行协助下大量买入英镑' },
    { d: '16 日', t: '11:00', k: 'rate', v: '12%', s: '最低贷款利率从 10% 提高到 12%，英镑仍贴着下限' },
    { d: '16 日', t: '14:15', k: 'rate', v: '15%', s: '宣布第二天起提高到 15%，英镑还是没离开下限' },
    { d: '16 日', t: '当日', k: 'rate', v: '100% 与 180%', s: '干预买入的外汇要在周四、周五交割，抽走大量英镑；周四隔夜与周末借款的利率被推到这里' },
    { d: '16 日', t: '19:30 后', k: 'stop', v: '暂停', s: '财政大臣宣布英镑暂停参加汇率机制，撤回 15% 的决定' },
    { d: '17 日', t: '9:30', k: 'rate', v: '10%', s: '最低贷款利率降回 10%' },
    { d: '18 日', t: '收盘', k: 'fx', v: '2.6100 马克', s: '比下限 2.7780 低 ' + Math.round((1 - CLOSE18 / FLOOR) * 100) + '%' }
  ];

  root.S1006Data = { S, IU, IJ, YEN, YEN0, F, BORROW, PATH, XS, LS, TARGET, cell, rows2, FLOOR, OPEN, CLOSE18, EVENTS, wan, comma, minus };
})(typeof window !== 'undefined' ? window : globalThis);
