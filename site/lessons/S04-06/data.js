/* S04-06 的数字：假设公司的估值模型（教学假设）与戴尔评估案判决书里的几个数。与课文和本课的数值核验脚本一致 */
(function () {
  'use strict';
  const D = { ROIC: 0.15, REV0: 100, SHARES: 5, T: 5 };
  D.G = [0.03, 0.05, 0.075, 0.10, 0.12];      // 前 5 年增长率
  D.M = [0.08, 0.10, 0.11, 0.12, 0.14];       // 税后利润率
  D.R = [0.07, 0.08, 0.09, 0.10, 0.11];       // 折现率
  D.GT = [0.01, 0.02, 0.025, 0.03, 0.04];     // 终值增长率
  D.MID = { g: 0.075, m: 0.11, r: 0.09, gt: 0.025 };
  D.A = { g: 0.10, m: 0.12, r: 0.08, gt: 0.03 };
  D.B = { g: 0.05, m: 0.10, r: 0.10, gt: 0.02 };
  D.REASON = {
    A: { g: '新产品会卖得好', m: '规模大了成本会降', r: '经营稳定，值得用低一点的折现率', gt: '远期增长停在 3%' },
    B: { g: '竞争对手在降价', m: '利润会被挤压', r: '前景更难预测，该用高一点的折现率', gt: '远期增长停在 2%' }
  };
  /* 第 t 年（1…5）收入 = 100 ×（1 + g）ᵗ，利润 = 收入 × m，再投资 = 利润 × 下一年的增长率 ÷ 15%（第 5 年用终值增长率），
     自由现金流 = 利润 − 再投资，按 r 折现；终值 = 第 6 年自由现金流 ÷（r − gt），折回今天；每股 = 价值 ÷ 5 亿股 */
  D.value = function (s) {
    const { g, m, r, gt } = s;
    let pv = 0, np1 = 0;
    for (let t = 1; t <= D.T; t++) {
      const np = D.REV0 * Math.pow(1 + g, t) * m, gn = t < D.T ? g : gt;
      if (t === 1) np1 = np;
      pv += (np - np * gn / D.ROIC) / Math.pow(1 + r, t);
    }
    const np6 = D.REV0 * Math.pow(1 + g, D.T) * (1 + gt) * m;
    const tv = np6 * (1 - gt / D.ROIC) / (r - gt), pvtv = tv / Math.pow(1 + r, D.T), v = pv + pvtv;
    return { pv, pvtv, v, ps: v / D.SHARES, share: pvtv / v, pe: v / np1 };
  };
  D.f2 = x => x.toFixed(2);
  D.usd = x => '$' + x.toFixed(2);
  D.pc = (x, d = 1) => (x * 100).toFixed(d) + '%';
  D.pcs = x => +(x * 100).toFixed(2) + '%';

  /* 图 3：一次只动一个数（用乙的值、用甲的值），按两端相差从大到小 */
  D.TORNADO = [['r', '折现率'], ['m', '税后利润率'], ['g', '前 5 年增长率'], ['gt', '终值增长率']].map(([k, name]) => {
    const lo = D.value({ ...D.MID, [k]: D.B[k] }).ps, hi = D.value({ ...D.MID, [k]: D.A[k] }).ps;
    return { k, name, lo, hi, span: hi - lo, loV: D.B[k], hiV: D.A[k] };
  }).sort((a, b) => b.span - a.span);
  D.MIDPS = D.value(D.MID).ps;
  D.ALL = { lo: D.value(D.B).ps, hi: D.value(D.A).ps };

  /* 图 2 横条的比例尺：625 组里公司价值的最大值 */
  D.MAXV = 0;
  D.G.forEach(g => D.M.forEach(m => D.R.forEach(r => D.GT.forEach(gt => { D.MAXV = Math.max(D.MAXV, D.value({ g, m, r, gt }).v); }))));

  /* 图 4：判决书里的数（美元 / 股） */
  D.DELL = [
    { k: 'deal', t: '合并价', p: 13.75, note: '2013 年 10 月 29 日完成合并' },
    { k: 'hub', t: '公司一方专家', p: 12.68, note: '哈伯德' },
    { k: 'cor', t: '股东一方专家', p: 28.61, note: '康奈尔' },
    { k: 'court', t: '衡平法院的判定', p: 17.62, note: '两套预测各算一次：$16.43、$18.81，各占一半' }
  ];
  window.S0406Data = D;
})();
