/* S08-05 的数字：图 1 的组合保险教学模型，全部为本课假设，与课文和本课的数值核验脚本一致
 * 起点 $100，坏消息先让价格到 $95；M 家相同的保险机构，每家持有 10,000 份，价格每比 $100 低 $1 累计卖出 200 份；
 * 保险机构每累计净卖出 d 份，价格多跌 $1。停止条件：卖光、本轮卖出不足 0.5 份、最多 200 轮
 * 图 2 的时刻与数字取自《布雷迪报告》第四章（单个数字，不连成曲线）。课程页生成时 config.js 也读这个文件 */
(function () {
  'use strict';
  const D = { P0: 100, SHOCK: 5, HOLD: 10000, RULE: 200, MAXR: 200, MS: [1, 25, 40], DS: [5000, 10000, 20000], M0: 40, D0: 10000 };

  D.run = function (M, d) {
    const cap = D.HOLD * M, rows = [];
    let drop = D.SHOCK, cum = 0, out = false;
    while (rows.length < D.MAXR && !out) {
      const target = Math.min(cap, D.RULE * M * drop);
      const q = target - cum;
      if (q < 0.5) break;
      cum = target; drop = D.SHOCK + cum / d;
      out = cum >= cap - 1e-9;
      rows.push({ n: rows.length + 1, q, cum, price: D.P0 - drop, out });
    }
    return { M, d, rows, price: D.P0 - drop, sold: cum, out, g: D.RULE * M / d, own: D.RULE * D.SHOCK / d };
  };

  D.num = n => Math.round(n).toLocaleString('en-US');
  D.usd = x => '$' + x.toFixed(2);
  D.gain = g => (Math.round(g * 100) / 100).toString();

  /* 图 2：10 月 19 日（美国东部时间），依据《布雷迪报告》第四章 */
  D.day = [
    { t: '开盘前后', h: '期货先开，保险机构大量卖出', p: '头半小时卖出相当于近 $4 亿股票的股指期货；纽交所还没开盘，电子下单系统里已堆着近 $5 亿市价卖单' },
    { t: '第一个小时', h: '许多股票开不出盘', p: '卖单与买单悬殊，不少专营商迟迟定不出开盘价' },
    { t: '约 10:50', h: '反弹', p: '市场回升了大约一个小时，到 11:40 前后' },
    { t: '11:40', h: '保险卖单压过反弹', p: '道指从约 2,140 点往下走；其间传出纽交所可能关闭的消息，下跌进一步加快', v: '约 2,140 点' },
    { t: '下午 2:00', h: '道指跌到 1,950 点', p: '期货跌得更狠，这两个多小时里跌了 14.5%', v: '1,950 点' },
    { t: '2:45 前后', h: '一度回升', p: '道指回到 2,000 点' },
    { t: '收盘', h: '最后一个多小时又跌近 300 点', p: '全天成交 6.04 亿股，创下纪录；标准普尔 500 指数期货下跌 29%', v: '1,738 点', big: '−508 点 · −22.6%' }
  ];

  window.S0805Data = D;
})();
