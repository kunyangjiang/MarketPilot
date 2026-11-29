/* S07-04 的数字：全部是教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 价格规则：除做市商以外所有人当天合计的净买入每 1,000 股，价格上调 $0.10；净卖出下调同样多
 * 冲击：第 0 天一笔 20,000 股的买单，价格 $50 → $52；价值型估值 $50；趋势型按前一天的涨跌 */
(function () {
  'use strict';
  const D = { V: 50, P0: 52, START: 50, SHOCK: 20000, PX: 0.0001, UNIT: 5000, HEAVY: 15000, SELL_CAP: 12000, HOLD_CAP: 90000 };
  const r6 = x => Math.round(x * 1e6) / 1e6;
  D.r6 = r6;
  /* 金额：整数不带小数；其余至少两位，需要时三位 */
  D.usd = x => {
    const v = Math.round(Math.abs(x) * 1000) / 1000;
    let s;
    if (Number.isInteger(v)) s = '$' + v.toLocaleString('en-US');
    else { s = v.toFixed(3); if (s.endsWith('0')) s = v.toFixed(2); s = '$' + s; }
    return (x < 0 && v > 0 ? '−' : '') + s;
  };
  D.sh = n => n.toLocaleString('en-US') + ' 股';
  D.num = n => n.toLocaleString('en-US');
  D.gain = g => (g > 0 ? '+' : '−') + Math.abs(g);

  /* 单一规则的循环：kind = 'value' 看与估值的差距，'trend' 看前一天的涨跌
   * unit：每 $1 买卖多少股；cap：价值型最多能卖的股数，或趋势型最多能持有的股数 */
  D.loop = function (kind, o) {
    let prev = D.P0, pp = D.START, used = 0;
    const rows = [];
    for (let day = 1; day <= o.days; day++) {
      const sig = kind === 'value' ? r6(prev - D.V) : r6(prev - pp);
      const want = Math.round(Math.abs(sig) * o.unit);
      const dir = kind === 'value' ? (sig > 0 ? -1 : sig < 0 ? 1 : 0) : (sig > 0 ? 1 : sig < 0 ? -1 : 0);
      const room = o.cap == null ? Infinity : o.cap - used;
      const did = Math.min(want, room);
      used += did;
      const ch = r6(dir * did * D.PX), close = r6(prev + ch);
      rows.push({ day, prev, sig, want, did, dir, ch, close, capped: did < want, used });
      pp = prev; prev = close;
    }
    return rows;
  };
  D.G1 = D.loop('value', { unit: D.UNIT, days: 4 });                          // 图 1：无约束
  D.G1c = D.loop('value', { unit: D.UNIT, days: 3, cap: D.SELL_CAP });         // 图 1：最多卖 12,000 股
  D.G2 = D.loop('trend', { unit: D.UNIT, days: 4 });                          // 图 2：增益 +0.5
  D.G2c = D.loop('trend', { unit: D.HEAVY, days: 4, cap: D.HOLD_CAP });        // 图 2：增益 +1.5，最多持有 90,000 股
  D.G2u = D.loop('trend', { unit: D.HEAVY, days: 3 });                        // 增益 +1.5 而没有上限时的前三天（课文里的 30,000 / 45,000 / 67,500）
  D.GAIN = { v1: -0.5, t1: 0.5, t2: 1.5 };   // 每 $1 差距 × 每股挪动 = 5,000 × $0.0001 = 0.5；15,000 × $0.0001 = 1.5

  /* 图 3：两种规则同时在场，8 天 */
  D.mix = function () {
    let prev = D.P0, pp = D.START;
    const rows = [], ref = [];
    for (let day = 1; day <= 8; day++) {
      const v = Math.round(-D.UNIT * (prev - D.V)), t = Math.round(D.UNIT * (prev - pp)), net = v + t;
      const close = r6(prev + net * D.PX);
      rows.push({ day, prev, pp, v, t, net, close });
      pp = prev; prev = close;
    }
    // 只有价值型时的路径
    let p = D.P0;
    for (let day = 1; day <= 8; day++) { p = r6(p + Math.round(-D.UNIT * (p - D.V)) * D.PX); ref.push(p); }
    return { rows, ref };
  }();
  window.S0704Data = D;
})();
