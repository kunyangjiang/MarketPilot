/* S05-01 的数字。图 1 是课文假设的四年成绩单；图 2、图 4 的日元数字来自联储 H.10（课程页配置在生成页面时用原始数据逐项复核）；
 * 图 3 是写明参数的教学模型，模拟只在生成页面时运行，页面上不现场产生随机数。与课文和本课的数值核验脚本一致 */
(function () {
  'use strict';
  const D = {
    // 图 1：四年成绩单（假设）
    R: [0.40, 0.30, -0.50, 0.12], V0: 10000, STEADY: 0.08,
    // 图 2：联储 H.10 日元汇率，每日纽约中午买入汇率（日元兑 1 美元）
    yen: {
      first: { d: '2000-01-03', r: 101.70 },
      peak: { d: '2011-10-28', r: 75.72 },
      trough: { d: '2026-07-29', r: 163.86 },
      last: { d: '2026-11-13', r: 159.93 },
      n: 6735,                 // 日回报个数
      sd: 0.0062,              // 日回报标准差（两位小数的百分数）
      cnt: { 3: 92, 4: 36, 5: 7 }   // 超出 k 个标准差的天数
    },
    // 图 3：模型参数
    SIG: [0, 0.10, 0.20, 0.30, 0.40], MEAN: 1.08, YEARS: 30, PATHS: 10000, SEED: 20261120,
    // 图 4
    K: [3, 4, 5]
  };
  // 图 1
  D.vals = [D.V0]; D.R.forEach(r => D.vals.push(D.vals[D.vals.length - 1] * (1 + r)));      // 10,000 14,000 18,200 9,100 10,192
  D.A = D.R.reduce((a, b) => a + b, 0) / D.R.length;                                        // 8%
  D.G = Math.pow(D.vals[4] / D.V0, 1 / D.R.length) - 1;                                     // 0.48%
  D.dev = D.R.map(r => Math.round((r - D.A) * 100));                                        // +32 +22 −58 +4
  D.sdp = Math.sqrt(D.R.reduce((a, r) => a + (r - D.A) ** 2, 0) / D.R.length);              // 35.0%
  D.sds = Math.sqrt(D.R.reduce((a, r) => a + (r - D.A) ** 2, 0) / (D.R.length - 1));        // 40.4%
  D.steady = D.vals.map((_, t) => D.V0 * Math.pow(1 + D.STEADY, t));                        // 四年后 13,605
  D.geo = D.vals.map((_, t) => D.V0 * Math.pow(1 + D.G, t));
  (function () { let pk = 0, best = 0; D.vals.forEach((v, i) => { if (v > D.vals[pk]) pk = i; const dd = 1 - v / D.vals[pk]; if (dd > best) { best = dd; D.ddPk = pk; D.ddTr = i; } }); D.mdd = best; })();
  // 图 2：2011-10-28 换成日元的 1 美元，按当日汇率折回多少美元
  const Y = D.yen;
  Y.val = r => Y.peak.r / r;
  Y.mdd = 1 - Y.val(Y.trough.r);              // 53.8%
  Y.ddLast = 1 - Y.val(Y.last.r);             // 52.7%
  Y.back = Y.trough.r / Y.peak.r - 1;          // 再涨 116%
  Y.ann = Y.sd * Math.sqrt(252);               // 9.8%
  // 图 4：每 10,000 个交易日里超出 k 个标准差的天数
  D.normal = k => { const x = k / Math.SQRT2; let f = 0; for (let n = 60; n >= 1; n--) f = n / 2 / (x + f); return 1e4 * Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + f); };
  D.t4 = k => { const t = k * Math.SQRT2; return 1e4 * (1 - t * (t * t + 6) / Math.pow(t * t + 4, 1.5)); };   // 自由度 4，标准化到同一标准差
  D.yenTail = k => 1e4 * Y.cnt[k] / Y.n;
  /* 格式 */
  D.usd = (x, d) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  D.pct = (x, d) => (x * 100).toFixed(d) + '%';
  D.sgn = x => (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x);
  D.days = x => x >= 1 ? x.toFixed(1) : x >= 0.1 ? x.toFixed(2) : x.toFixed(4);
  D.date = s => { const [y, m, d] = s.split('-').map(Number); return y + ' 年 ' + m + ' 月 ' + d + ' 日'; };
  window.S0501Data = D;
})();
