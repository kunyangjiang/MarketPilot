/* S09-01 的数字：与课文和本课的数值核验脚本一致。课程页生成时 config.js 也读这个文件
 * 河岸银行（亿美元）是教学假设；提款潮计算器的规则与数值核验脚本里的 run() 相同：
 * 先付现金与准备金，再按市价卖证券（卖出账面 = 所需现金 ÷ ps），再按急售价卖贷款（÷ pl）；当天付清、不能借钱、没有违约
 * 开场与图 3 的硅谷银行、美联银、华盛顿互惠银行数字取自联储事后审查与监察长办公室报告（单个数字，不画序列） */
(function () {
  'use strict';
  const D = { R: 1.2, C: 0.1, S: 2.7, L: 6.0, DEP: 9.0, E: 1.0 };
  D.CASH = D.R + D.C;                               // 1.3
  D.PS = [1, 0.88]; D.PL = [0.95, 0.85]; D.PCTS = [10, 20, 40, 60, 80, 90, 100];
  D.BASE = { ps: 0.88, pl: 0.85, p: 60 };

  D.run = function (W, ps, pl) {
    const cash = Math.min(W, D.CASH);
    let rem = W - cash;
    const secProceeds = Math.min(rem, ps * D.S), bookS = secProceeds / ps; rem -= secProceeds;
    const loanProceeds = Math.min(rem, pl * D.L), bookL = loanProceeds / pl, shortfall = rem - loanProceeds;
    const loss = bookS * (1 - ps) + bookL * (1 - pl);
    return { W, cash, secProceeds, loanProceeds, bookS, bookL, loss, shortfall,
      bookEq: D.E - loss, mvEq: D.E - D.S * (1 - ps) - bookL * (1 - pl) };
  };
  D.at = (p, ps, pl) => D.run(D.DEP * p / 100, ps, pl);

  // 两位小数；0 写作 0；负号用 −（与课文表格相同）
  D.f2 = x => { const r = Math.round(x * 100 + (x < 0 ? -1e-9 : 1e-9)) / 100; return r === 0 ? '0' : r.toFixed(2).replace('-', '−'); };
  D.pc = x => Math.round(x * 100) + '%';
  D.pc1 = x => (100 * x).toFixed(1) + '%';
  D.amt = p => (D.DEP * p / 100).toFixed(1);       // 提款额，如 5.4

  /* 图 1：变现的阶梯 */
  D.ladder = [
    { k: 'c', v: D.CASH, name: '当天可付', full: '准备金与金库现金', how: '当天就能用来付款', say: '准备金是联储欠河岸银行的钱，金库现金是自己手里的钞票', price: '不用卖，也就没有价格的问题' },
    { k: 's', v: D.S, name: '当天可卖出或抵押', full: '证券（国债等）', how: '当天可以卖出，或拿去抵押借钱；能换到多少，看那天的市价', say: '证券当天能卖出，或拿去抵押借钱；换到多少看当天市价', price: '价格由那天的市场决定' },
    { k: 'l', v: D.L, name: '要等到期或折价转让', full: '贷款', how: '借款人按合同分期还；想提前拿回，只能转让给别人', say: '借款人按合同分期还；提前拿回只能转让，买家要自己审，价格压得低', price: '价格由愿意接手的买家决定' }
  ];
  let cum = 0;
  D.ladder.forEach(s => { cum += s.v; s.cum = cum; s.cumPct = D.pc1(cum / D.DEP); });

  /* 图 3：提款有多快（亿美元） */
  D.runs = [
    { name: '美联银', when: '2008 年', amt: 100, days: 8, src: '联储审查所引的估计' },
    { name: '华盛顿互惠银行', when: '2008 年', amt: 190, days: 16, src: '联储审查所引的估计' },
    { name: '硅谷银行', when: '2023 年 3 月 9 日', amt: 420, days: 1, src: '监察长报告的约数', next: 1000 }
  ];
  D.runs.forEach(r => { r.perDay = (r.amt / r.days).toFixed(1).replace(/\.0$/, ''); });
  D.RUN_MAX = 1500;                                  // 图 3 的刻度上限，留出「超过 1,000 亿」的余地

  /* 开场：硅谷银行（亿美元） */
  D.SVB = { out: 420, dep: 1660, eq: 155, assets: 2090 };

  D.num = n => n.toLocaleString('en-US');
  window.S0901Data = D;
})();
