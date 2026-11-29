/* S07-03 的数字：全部是教学模型，与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 罐子：甲罐 2 浅 1 深，乙罐 1 浅 2 深，各一半可能；打平时按自己的球猜；账本净差到 ±2，下一个人起进入瀑布
 * 价格版：甲罐时股票值 $60，乙罐时 $40；价格 = 根据前面所有买卖算出的平均价值 */
(function () {
  'use strict';
  const D = {
    HI: 60, LO: 40,
    SC: [
      { name: '一', urn: '甲', balls: 'LLDLLDLL' },
      { name: '二', urn: '乙', balls: 'LLDDDDDL' },
      { name: '三', urn: '甲', balls: 'LDLLDLDL' }
    ]
  };
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  /* 净多 d 个浅球时甲罐的可能性 */
  D.postA = d => Math.pow(2, d) / (Math.pow(2, d) + 1);
  D.value = d => D.LO + (D.HI - D.LO) * D.postA(d);
  D.pct = x => { const v = x * 100; return near(v, Math.round(v)) ? Math.round(v) + '%' : '约 ' + Math.round(v) + '%'; };
  D.usd = x => { const v = Math.round(x * 100) / 100; return Number.isInteger(v) ? '$' + v : '约 $' + v.toFixed(2); };
  D.usd0 = x => D.usd(x).replace('约 ', '');
  D.ZH = { L: '浅', D: '深' };
  const CN = ['零', '一', '两', '三', '四', '五', '六', '七', '八'];
  D.cn = n => CN[n];
  /* 净差的说法：净多一个浅 / 净多两个深 / 打平 */
  D.net = e => e === 0 ? '打平' : '净多' + CN[Math.abs(e)] + '个' + (e > 0 ? '浅' : '深');

  /* 价格固定（或者根本没有价格）：每个人看公开账本 + 自己的球 */
  D.fixedRun = function (balls) {
    let d = 0, cas = 0;
    const ledger = [];                       // 账本：推出来的球（进入瀑布前的人）
    const rows = [];
    [...balls].forEach((b, i) => {
      const s = b === 'L' ? 1 : -1, e = d + s, inCas = !!cas;
      let g;
      if (inCas) g = d > 0 ? '甲' : '乙';
      else g = e > 0 ? '甲' : e < 0 ? '乙' : (s > 0 ? '甲' : '乙');
      rows.push({ b, before: d, ledger: ledger.slice(), e, post: D.postA(e), g, inCas, tie: e === 0 });
      if (!inCas) { ledger.push(g === '甲' ? 'L' : 'D'); d += g === '甲' ? 1 : -1; if (Math.abs(d) >= 2) cas = i + 2; }
    });
    return { rows, cas, ledger };
  };
  /* 价格会动：每个人比较自己的估计和眼前的价格 */
  D.flexRun = function (balls) {
    let d = 0;
    const rows = [];
    [...balls].forEach(b => {
      const s = b === 'L' ? 1 : -1, price = D.value(d), est = D.value(d + s);
      const act = est > price ? '买' : est < price ? '卖' : '不交易';
      d += act === '买' ? 1 : act === '卖' ? -1 : 0;
      rows.push({ b, price, est, act, after: D.value(d), d });
    });
    return { rows, final: D.value(d), d };
  };
  /* 价格固定 $50 的市场：买 = 猜甲，卖 = 猜乙；他的估计用账本 + 自己的球 */
  D.fixedMkt = function (balls) {
    const f = D.fixedRun(balls);
    return { cas: f.cas, rows: f.rows.map(r => ({ b: r.b, price: 50, est: D.value(r.e), act: r.g === '甲' ? '买' : '卖', tie: r.tie, inCas: r.inCas, after: 50 })), final: 50 };
  };
  D.count = balls => { const nL = [...balls].filter(b => b === 'L').length; return { L: nL, D: balls.length - nL }; };

  /* 图 1：用甲罐、乙罐各 9 局（按 2/3、1/3 的比例摆出来） */
  D.ONE = { A: 'LLLLLLDDD', B: 'LLLDDDDDD' };
  D.TWO = { A: ['LL', 'LL', 'LL', 'LL', 'LD', 'LD', 'DL', 'DL', 'DD'], B: ['LL', 'LD', 'LD', 'DL', 'DL', 'DD', 'DD', 'DD', 'DD'] };
  window.S0703Data = D;
})();
