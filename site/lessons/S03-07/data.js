/* S03-07 的数字：全部是课文写明的教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里算出。
 * 另含一个盈亏图的绘制函数 D.chart，课程页的图（浏览器里）和开场、表格（组装时）共用同一份 */
(function () {
  'use strict';
  const D = {
    S0: 50, K: 50, C: 3.00, P: 2.75, N: 100,        // 今天的股价、行权价、看涨与看跌的权利金（每股）、每张股数
    SH: 600, K45: 45, P45: 0.90, P50: 2.75,          // 小林的 600 股；行权价 $45 的看跌权利金
    PRESETS: [0, 30, 40, 47.25, 50, 53, 60, 70, 100],
    COLS3: [30, 40, 45, 50, 60, 70]
  };
  const r2 = v => Math.round(v * 100) / 100;
  /* 四种头寸，每股。mode 'pl' 扣除权利金；'pay' 只看到期收益 */
  D.pay = {
    bc: (s, m) => r2(Math.max(s - D.K, 0) - (m === 'pay' ? 0 : D.C)),
    sc: (s, m) => r2(-(Math.max(s - D.K, 0) - (m === 'pay' ? 0 : D.C))),
    bp: (s, m) => r2(Math.max(D.K - s, 0) - (m === 'pay' ? 0 : D.P)),
    sp: (s, m) => r2(-(Math.max(D.K - s, 0) - (m === 'pay' ? 0 : D.P)))
  };
  D.KEYS = ['bc', 'sc', 'bp', 'sp'];
  D.NAMES = { bc: '买入看涨', sc: '卖出看涨', bp: '买入看跌', sp: '卖出看跌' };
  /* 保险：600 股，相对今天市值 $30,000 */
  D.ins = {
    only: s => r2((s - D.S0) * D.SH),
    k50: s => r2((Math.max(s, 50) - D.S0 - D.P50) * D.SH),
    k45: s => r2((Math.max(s, D.K45) - D.S0 - D.P45) * D.SH)
  };
  D.fee50 = D.SH / D.N * D.N * D.P50;   // 1,650
  D.fee45 = D.SH * D.P45;               // 540

  /* 金额：dp 位小数；sign 为真时正数带 +；负数用 − ；零不带符号 */
  D.m = function (x, dp, sign) {
    dp = dp === undefined ? 0 : dp;
    const v = Math.abs(x), t = v.toLocaleString('en-US', { minimumFractionDigits: dp, maximumFractionDigits: dp });
    const z = +v.toFixed(dp) === 0;
    return (z ? '' : x < 0 ? '−' : sign ? '+' : '') + '$' + t;
  };

  /* ---------- 盈亏图 ----------
   * o: W,H,L,R,T,B（绘图区），x0,x1,y0,y1，xt、yt（刻度），xf、yf（刻度文字），
   *    lines: [{f, bp, cls}]，f 是函数，bp 是折线的转折点（含两端），
   *    extra(x, y): 返回要叠在上面的标注。返回 {g, x, y} */
  D.chart = function (o) {
    const x = v => o.L + (v - o.x0) / (o.x1 - o.x0) * (o.R - o.L), y = v => o.B - (v - o.y0) / (o.y1 - o.y0) * (o.B - o.T);
    const n = v => (Math.round(v * 10) / 10).toString();
    const g = [];
    (o.shade || []).forEach(s => g.push('<rect class="shade" x="' + n(x(s[0])) + '" y="' + n(o.T) + '" width="' + n(x(s[1]) - x(s[0])) + '" height="' + n(o.B - o.T) + '"/>'));
    (o.yt || []).forEach(v => {
      g.push('<line class="g' + (v === 0 ? ' z0' : '') + '" x1="' + o.L + '" x2="' + o.R + '" y1="' + n(y(v)) + '" y2="' + n(y(v)) + '"/>');
      g.push('<text class="ax" x="' + (o.L - 6) + '" y="' + n(y(v) + 4) + '" text-anchor="end">' + o.yf(v) + '</text>');
    });
    (o.xt || []).forEach(v => {
      g.push('<line class="tk" x1="' + n(x(v)) + '" x2="' + n(x(v)) + '" y1="' + o.B + '" y2="' + (o.B + 4) + '"/>');
      g.push('<text class="ax" x="' + n(x(v)) + '" y="' + (o.B + 18) + '" text-anchor="middle">' + o.xf(v) + '</text>');
    });
    (o.lines || []).forEach(l => {
      const xs = l.bp.slice().sort((a, b) => a - b);
      g.push('<polyline class="ln ' + (l.cls || '') + '" points="' + xs.map(v => n(x(v)) + ',' + n(y(Math.max(o.y0, Math.min(o.y1, l.f(v)))))).join(' ') + '"/>');
    });
    if (o.extra) g.push(o.extra(x, y, n));
    return { g: g.join(''), x, y };
  };
  /* 滑块位置的圆点 */
  D.dot = (x, y, cls) => '<circle class="dot ' + (cls || '') + '" cx="' + x + '" cy="' + y + '" r="5.5"/>';
  window.S0307Data = D;
})();
