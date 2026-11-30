/* S08-03 的数字：与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 图 1：2000 年 3 月 2 日 Palm 与 3Com 的收盘价和分配比例（拉蒙特与塞勒的论文）
 * 图 2：假设的卖空例子（卖空 100 股 @$100，维持要求 30%，价格一步跳到高点，再到 $50）
 * 图 3：布伦纳迈尔与纳格尔 2004 年论文正文报告的六个比重 */
(function () {
  'use strict';
  const D = {};
  D.num = n => Math.round(n).toLocaleString('en-US');
  D.usd = x => (x < 0 ? '−' : '') + '$' + Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: Number.isInteger(x) ? 0 : 2, maximumFractionDigits: 2 });
  D.usd0 = x => (x < 0 ? '−' : '') + '$' + D.num(Math.abs(x));
  D.sgn = x => (x >= 0 ? '+' : '−') + '$' + D.num(Math.abs(x));

  /* ---------- 图 1：一股 3Com ---------- */
  const P = { palm: 95.06, ratio: 1.525, com: 81.81, comPrev: 104.13 };
  P.implied = P.palm * P.ratio;            // 约 $145
  P.stub = P.com - P.implied;              // 约 −$63
  D.P = P;

  /* ---------- 图 2：路径模型 ---------- */
  const N = 100, S0 = 100, END = 50, MM = 0.30;
  D.M = { N, S0, END, MM, HIGHS: [110, 130, 140, 150], CAPS: [5000, 10000], RATES: [0.03, 0.35], MONTHS: [6, 12, 18], BASE: N * S0 };
  D.call = M => (N * S0 + M) / (N * (1 + MM));
  D.run = function (M, H) {
    const cash = N * S0 + M, E = cash - N * H, req = MM * N * H;
    let k = 0;
    if (E < req) k = Math.min(N, Math.ceil((req - E) / (MM * H) - 1e-9));
    const left = N - k, final = cash - k * H - left * END;
    return { M, H, k, left, final, pnl: final - M };
  };
  D.fee = (r, m) => D.M.BASE * r * m / 12;
  D.GROSS = N * (S0 - END);                // 不被追缴时的毛利 $5,000

  /* ---------- 图 3：对冲基金持仓里科技股的比重（%） ---------- */
  D.HF = [
    { when: '1999 年 6 月末', short: '1999.6', hf: 16, mkt: 14 },
    { when: '1999 年 9 月末', short: '1999.9', hf: 29, mkt: 17 },
    { when: '2000 年 3 月末', short: '2000.3', hf: 31, mkt: 21 }
  ];

  /* ---------- 开场：老虎基金（原创示意图）。月份从 1999 年 10 月起算，0 = 1999 年 10 月初 ---------- */
  D.TIGER = {
    months: ['1999.10', '1999.11', '1999.12', '2000.1', '2000.2', '2000.3'],
    notice: { m: 0, from: 3, to: 6 },          // 赎回提前通知 3 个月 → 6 个月
    outflow: { from: 0, to: 3, share: '约四分之一' }, // 1999 年第四季度撤资，美洲豹基金
    close: { m: 5 }                            // 2000 年 3 月清盘，科技股开始掉头
  };

  window.S0803Data = D;
})();
