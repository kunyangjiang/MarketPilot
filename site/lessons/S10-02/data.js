/* S10-02 的数字：与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 开场：纽约—芝加哥光缆，布迪什等人论文开头引用的报道数字；眨眼约 400 毫秒为约数
 * 图 2：「被抢先」模型，全部为本课假设。h 为半个价差：(100 − k)·h = k·p·(J − h)，p = N/(N + 1)；分批竞价时 p = 0
 * 图 3：CFTC 与 SEC 联合工作人员报告（2010 年 9 月 30 日）里的单个数字，纽约时间 */
(function () {
  'use strict';
  const D = {};
  const r9 = x => Math.round(x * 1e9) / 1e9;

  /* 开场 */
  D.hero = { cost: 3, before: 16, after: 13, blink: 400, later: [10, 9, 8.5] };
  D.hero.saved = D.hero.before - D.hero.after;

  /* 图 2：模型 */
  D.MID = 50.01; D.SH = 100; D.EVENTS = 100;
  D.JS = [0.03, 0.04, 0.05, 0.06, 0.08, 0.10];
  D.NS = [0, 1, 2, 3, 5, 9];
  D.KS = [10, 15, 20, 25, 30, 40];
  D.BASE = { J: 0.05, N: 3, k: 25, batch: false };
  D.calc = function (J, N, k, batch) {
    const p = batch ? 0 : N / (N + 1);
    const h = r9(k * p * J / ((D.EVENTS - k) + k * p));
    const sniped = r9(k * p), first = r9(k - k * p);
    const perLoss = r9(D.SH * (J - h));
    return { J, N, k, batch, p, h, spread: r9(2 * h), bid: r9(D.MID - h), ask: r9(D.MID + h),
      liq: D.EVENTS - k, gain: r9((D.EVENTS - k) * D.SH * h), sniped, first, perLoss, loss: r9(sniped * perLoss), perGain: r9(D.SH * h) };
  };
  /* 横条的同一把尺子：所有组合里最大的一边 */
  D.MAX = Math.max(...D.JS.flatMap(J => D.NS.flatMap(N => D.KS.map(k => D.calc(J, N, k, false).gain))));
  /* 表格视图：图方案里的九行 */
  D.TK = [10, 25, 40]; D.TJ = [0.03, 0.05, 0.10];

  /* 图 3：那十几分钟 */
  D.emini = [
    { t: '2:32', h: '卖出程序启动', p: '75,000 张 E-mini，约 41 亿美元；按前一分钟成交量的 9% 卖出，不看价格，也不看时间' },
    { t: '2:41–2:44', h: '高频交易者转身卖出', p: '此前一度净多约 3,300 张，这几分钟卖出约 2,000 张；四分钟里价格跌约 3%' },
    { t: '2:45:13–2:45:27', h: '烫手山芋', p: '高频交易者之间成交 27,000 多张，约占 49%，净买入只有约 200 张；买方挂单深度约 5,800 万美元，不到早上的 1%', big: true },
    { t: '2:45:28', h: '交易自动暂停 5 秒', p: '芝加哥商业交易所的系统触发' },
    { t: '2:45:33', h: '恢复交易', p: '价格稳住，开始回升' }
  ];
  D.stocks = [
    { t: '约 2:45', h: '做市程序自动暂停', p: '有的拉宽价差，有的减少挂单，相当多完全退出；批发做市商把散户订单大量转送交易所' },
    { t: '2:47:47–2:47:54', h: '埃森哲的买价', p: '7 秒里从约 30 美元落到 1 美分', big: true },
    { t: '2:40–3:00', h: '成交在离谱的价格上', p: '300 多只证券的 2 万多笔成交，偏离 2:40 时的价格 60% 以上，事后全部取消' },
    { t: '约 3:00', h: '多数证券回到正常价格', p: '' }
  ];
  D.link = '跨市场套利者买期货、卖股票，把卖压传到股市';

  /* 数字格式 */
  D.d4 = x => '$' + x.toFixed(4);
  D.d2 = x => '$' + x.toFixed(2);
  D.n2 = x => String(Math.round(x * 100) / 100);
  D.J$ = x => '$' + x.toFixed(2);
  window.S1002Data = D;
})();
