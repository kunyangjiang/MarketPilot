/* S09-08 的数字：全部是教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里算出，单位亿美元
 * 图 1：甲、乙、丙沿用讲金融网络时的模型（完全连接，外部债务优先，一天结清）；甲有两个方案，三家的缓冲都为 b
 * 图 2：河岸银行沿用前面课程的表；存款的两种构成是本课的假设 */
(function () {
  'use strict';
  const D = { A: 12, Y: 9, SAFE: 12, GOOD: 15, BAD: 5, BS: [2, 3, 4, 7], BASE: { b: 2, priced: false } };
  const r6 = x => Math.round(x * 1e6) / 1e6;

  /* 支付均衡：z 是三家今天的投资收入，v 是每家的外部债务；每家欠另外两家各 Y ÷ 2。
   * 外部债务优先，余款按比例付同业；从全额付款出发迭代到不动点 */
  D.solve = function (v, z) {
    const n = 3, h = D.Y / 2;
    const M = [[0, h, h], [h, 0, h], [h, h, 0]];
    let x = M.map(r => r.slice());
    for (let it = 0; it < 20000; it++) {
      let diff = 0; const nx = M.map(r => r.map(() => 0));
      for (let i = 0; i < n; i++) {
        let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
        const ratio = Math.min(1, Math.max(0, z[i] + inflow - v) / D.Y);
        for (let j = 0; j < n; j++) { nx[i][j] = M[i][j] * ratio; diff = Math.max(diff, Math.abs(nx[i][j] - x[i][j])); }
      }
      x = nx; if (diff < 1e-14) break;
    }
    return [0, 1, 2].map(i => {
      let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
      const res = z[i] + inflow;
      return { left: r6(res - v - D.Y), def: res < v + D.Y - 1e-9, extLoss: r6(v - Math.min(v, Math.max(0, res))), paid: r6(x[i].reduce((s, e) => s + e, 0)) };
    });
  };

  /* 图 1 的一个状态：缓冲 b，出借人是否按风险要价 */
  D.at = function (b, priced) {
    const v = D.A - b;                                        // 外部债务 12 − b
    const own = z => Math.max(0, z + D.Y - v - D.Y);           // 老板所得（有限责任），其余两家照常付款
    const bad = D.solve(v, [D.BAD, D.A, D.A]);                 // 坏年景，没有人送钱
    const lossB = r6(b - Math.max(0, bad[1].left)), lossC = r6(b - Math.max(0, bad[2].left));
    const ext = r6(bad.reduce((s, r) => s + r.extLoss, 0));
    const others = r6(lossB + lossC + ext);                    // 别人在坏年景合计少拿的
    const prem = priced ? others : 0;                          // 按各一半的机会，好年景要多付的
    const goodRaw = own(D.GOOD), good = r6(goodRaw - prem), badOwn = own(D.BAD);
    const safe = own(D.SAFE), risky = r6((good + badOwn) / 2);
    const pick = safe > risky + 1e-9 ? 'safe' : risky > safe + 1e-9 ? 'risky' : 'tie';
    return { b, v, priced, safe, risky, goodRaw, good, badOwn, prem, pick, defaults: bad.filter(r => r.def).length, def: bad.map(r => r.def), lossB, lossC, ext, others, hole: D.A - D.BAD };
  };
  D.ALL = {};
  D.BS.forEach(b => [false, true].forEach(p => { D.ALL[b + '-' + p] = D.at(b, p); }));
  D.PICK = { safe: '稳的', risky: '险的', tie: '一样' };

  /* 开场：缓冲 2、出借人不要价时的两个方案 */
  D.hero = (function () {
    const s = D.ALL['2-false'];
    const avgRisky = (D.GOOD + D.BAD) / 2;
    return { safeAvg: D.SAFE, riskyAvg: avgRisky, socialGap: D.SAFE - avgRisky, ownSafe: s.safe, ownRisky: s.risky, ownGap: r6(s.risky - s.safe), whoPays: r6(D.SAFE - avgRisky + s.risky - s.safe) };
  })();

  /* 图 2：河岸银行的流动性覆盖率 */
  D.CASH = r6(1.2 + 0.1);
  D.SEC = r6(2.7 * 0.88);
  D.HQLA = r6(D.CASH + D.SEC);
  D.DEP = 9.0;
  D.COMPS = [
    { k: 'retail', name: '普通储户为主', parts: [
      { n: '受保护的稳定零售存款', v: 6.0, r: 5 },
      { n: '不太稳定的零售存款', v: 1.5, r: 10 },
      { n: '企业无担保大额存款', v: 1.5, r: 40 }] },
    { k: 'svb', name: '像硅谷银行', parts: [
      { n: '受保护的稳定零售存款', v: 0.5, r: 5 },
      { n: '企业无担保大额存款', v: 8.5, r: 40 }] }
  ];
  D.COMPS.forEach(c => {
    c.out = r6(c.parts.reduce((s, p) => s + p.v * p.r / 100, 0));
    c.lcr = Math.round(D.HQLA / c.out * 100);
    c.sum = r6(c.parts.reduce((s, p) => s + p.v, 0));
  });
  D.DAY = r6(D.DEP * 0.25);
  D.TWO = r6(D.DEP * 0.85);
  D.MAX = D.TWO;
  D.gap = x => r6(Math.max(0, x - D.HQLA));

  /* 数字格式：最多三位小数，去掉末尾的 0 */
  D.f = x => String(r6(Math.round(x * 1000) / 1000));
  D.f1 = x => x.toFixed(1);
  window.S0908Data = D;
})();
