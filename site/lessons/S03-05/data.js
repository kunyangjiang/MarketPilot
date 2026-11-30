/* S03-05 的数字：全部是课文写明的教学假设，与本课的数值核验脚本一致。图上的数字都由这里算出 */
(function () {
  'use strict';
  const r2 = x => Math.round(x * 100) / 100;
  const D = { COST: 4000, OIL0: 60, OIL1: 63, ROLL: 0.30, MONTHS: 12 };
  D.oilGain = D.OIL1 - D.OIL0;                                       // 3
  /* 图 2 的五种情景。null 表示「没有这一项」；单位：占 $4,000 的百分点 */
  const rent = { cf: r2(160 / D.COST * 100), price: r2(80 / D.COST * 100), cost: null, roll: null };
  const goldUp = { cf: null, price: r2(200 / D.COST * 100), cost: r2(-20 / D.COST * 100), roll: null };
  const goldFlat = { cf: null, price: 0, cost: r2(-20 / D.COST * 100), roll: null };
  const oilDear = { cf: null, price: 0, cost: null, roll: r2((Math.pow(D.OIL0 / (D.OIL0 + D.ROLL), D.MONTHS) - 1) * 100) };
  const oilCheap = { cf: null, price: 0, cost: null, roll: r2((Math.pow(D.OIL0 / (D.OIL0 - D.ROLL), D.MONTHS) - 1) * 100) };
  D.modes = {
    rent: { name: '出租房产份额', scen: [{ k: 'a', name: '年底值 $4,080', seg: rent, note: '净租金 $160，$4,000 → $4,080' }] },
    gold: { name: '实物黄金', scen: [{ k: 'up', name: '金价涨到 $4,200', seg: goldUp, note: '保管和保险 $20' }, { k: 'flat', name: '金价不变', seg: goldFlat, note: '保管和保险 $20' }] },
    oil: { name: '期货持有原油', scen: [{ k: 'dear', name: '下月合约贵 $0.30', seg: oilDear, note: '现货 $60 全年不变，换月 12 次' }, { k: 'cheap', name: '下月合约便宜 $0.30', seg: oilCheap, note: '现货 $60 全年不变，换月 12 次' }] }
  };
  D.total = s => r2((s.cf || 0) + (s.price || 0) + (s.cost || 0) + (s.roll || 0));
  D.SEG = [['cf', '现金流'], ['price', '价格变动'], ['cost', '持有成本'], ['roll', '展期损益']];
  /* 百分数：带 + / − 号；0 写「0」 */
  D.pct = (v, sign) => v === 0 ? '0' : (v < 0 ? '−' : sign === false ? '' : '+') + Math.abs(v).toFixed(2) + '%';
  window.S0305Data = D;
})();
