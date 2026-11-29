/* S06-04 的数字：与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 图 1：奥丁 1998 年论文表 I 的计数（论文报告的统计量）；1 至 11 月 = 全年 − 12 月
 * 图 2：教学模型（假设）
 * 图 3：麦克莱恩与庞蒂夫 2016 年论文报告的平均回报与回归系数 */
(function () {
  'use strict';
  const D = {};

  /* ---------- 图 1：PGR 与 PLR ---------- */
  const year = { rg: 13883, pg: 79658, rl: 11930, pl: 110348 };
  const dec = { rg: 866, pg: 7131, rl: 1555, pl: 10604 };
  const janNov = { rg: year.rg - dec.rg, pg: year.pg - dec.pg, rl: year.rl - dec.rl, pl: year.pl - dec.pl };
  const pgr = d => d.rg / (d.rg + d.pg), plr = d => d.rl / (d.rl + d.pl);
  const r3 = v => Math.round(v * 1000) / 1000;
  D.groups = [
    { key: 'year', label: '全年', counts: year },
    { key: 'jn', label: '1 至 11 月', counts: janNov },
    { key: 'dec', label: '12 月', counts: dec }
  ].map(g => Object.assign(g, { pgr: r3(pgr(g.counts)), plr: r3(plr(g.counts)) }));   // 0.148/0.098、0.152/0.094、0.108/0.128
  D.ratioYear = Math.round(pgr(year) / plr(year) * 10) / 10;                          // 1.5
  D.f3 = v => v.toFixed(3);

  /* ---------- 图 2：错误抵消还是叠加（教学模型） ---------- */
  D.SIG = 20;                                   // 每人误差的标准差，%
  D.RHOS = [0, 0.01, 0.1, 0.5];
  D.NS = [{ n: 100, label: '100 人' }, { n: 10000, label: '1 万人' }, { n: Infinity, label: '很多很多人' }];
  D.dev = (N, rho) => D.SIG * Math.sqrt((N === Infinity ? 0 : 1 / N) + (N === Infinity ? 1 : 1 - 1 / N) * rho);
  /* 显示：约 0.2%、约 2.01%、约 6.33%、约 14.14%；恰好整数时写成 2%，不加「约」；人数无穷、误差不相关时写「趋于 0」 */
  D.pct = v => {
    if (v === 0) return '趋于 0';
    if (Math.abs(v - Math.round(v)) < 1e-12) return Math.round(v) + '%';
    let s = v.toFixed(2);
    if (v < 1) s = s.replace(/0+$/, '');
    return '约 ' + s + '%';
  };

  /* ---------- 图 3：发表前后（麦克莱恩与庞蒂夫 2016） ---------- */
  D.IN = 0.582; D.B_OUT = 0.150; D.B_PUB = 0.337;
  D.dropOut = Math.round(D.B_OUT / D.IN * 100);   // 26
  D.dropPub = Math.round(D.B_PUB / D.IN * 100);   // 58
  D.bars = [
    { label: '原论文的样本期', v: 100 },
    { label: '样本期之后、发表之前', v: 100 - D.dropOut },   // 74
    { label: '发表之后', v: 100 - D.dropPub }                // 42
  ];
  D.pubOnly = D.dropPub - D.dropOut;              // 32

  window.S0604Data = D;
})();
