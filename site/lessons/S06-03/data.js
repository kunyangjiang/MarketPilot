/* S06-03 的数字：全部是本课的教学假设（图 1 的结构来自阿克洛夫 1970，图 2、图 3 的结构来自格洛斯滕与米尔格罗姆 1985），
 * 与课文和本课的数值核验脚本一致。图和表都由这里算出 */
(function () {
  'use strict';
  const D = {};
  const r2 = v => Math.round(v * 100 + 1e-7) / 100;
  /* ---------- 图 1：二手车市场 ---------- */
  D.C = { MAX: 2000, MULT: 1.5, ROUNDS: 4 };
  D.rounds = [];
  for (let k = 1, bid = D.C.MULT * D.C.MAX / 2; k <= D.C.ROUNDS; k++, bid *= 0.75) {
    D.rounds.push({ k, bid, share: bid / D.C.MAX, avg: bid / 2, pay: D.C.MULT * bid / 2 });
  }
  D.cents = v => '$' + (Number.isInteger(r2(v)) ? r2(v).toLocaleString('en-US') : r2(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  D.share = v => { const p = Math.round(v * 1000) / 10; return (Number.isInteger(p) ? '' : '约 ') + p + '%'; };
  /* ---------- 图 2：一百个来客 ---------- */
  D.V = { hi: 60, lo: 40, mid: 50, N: 100 };
  D.mix = function (alpha) {
    const inf = Math.round(D.V.N * alpha), liq = D.V.N - inf, half = liq / 2;
    const gb = inf + half, bb = half, gs = half, bs = inf + half;
    const ask = (gb * D.V.hi + bb * D.V.lo) / D.V.N, bid = (gs * D.V.hi + bs * D.V.lo) / D.V.N;
    return { inf, liq, half, gb, bb, gs, bs, ask, bid, spread: ask - bid };
  };
  /* 验算：两天合起来，知情买家共拿走 inf × (60 − 卖价)；流动性买家共 liq 位（两天各 liq ÷ 2 位），每人比平均价值 $50 多付 卖价 − 50 */
  D.check = function (alpha) {
    const m = D.mix(alpha);
    return { gain: m.inf * (D.V.hi - m.ask), pay: m.liq * (m.ask - D.V.mid) };
  };
  /* ---------- 图 3：知情者比例与价差 ---------- */
  D.T = 10;                                       // 两种价值之差的一半
  D.sure = a => { const s = D.T * a; return { s, ask: D.V.mid + s, bid: D.V.mid - s, spread: 2 * s, stay: 1, open: true }; };
  D.leave = a => {
    if (a >= 0.5 - 1e-9) return { open: false, stay: 0 };
    const s = D.T * a / (1 - a);
    return { s, ask: D.V.mid + s, bid: D.V.mid - s, spread: 2 * s, stay: 1 - s / D.T, open: true };
  };
  /* 逐轮加价：s(1) = 10α；s(k+1) = 10α ÷ [α + (1 − α)(1 − s(k) ÷ 10)] */
  D.iter = function (a, n) {
    const out = []; let s = D.T * a;
    for (let k = 1; k <= n; k++) { out.push(s); s = D.T * a / (a + (1 - a) * (1 - s / D.T)); }
    return out;
  };
  D.usd2 = v => '$' + (Math.round(v * 100 + 1e-7) / 100).toFixed(2);
  window.S0603Data = D;
})();
