/* S03-01 的数字：全部是教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里算出 */
(function () {
  'use strict';
  const Y = 1e8, W = 1e4;
  const D = {
    N0: 1000 * W,       // 1,000 万股
    DEBT: 3 * Y,        // 债务 3 亿，同一顺位
    V0: 8 * Y,          // 公司价值约 8 亿
    XL: 600,            // 小林的股数
    COST: 30017,        // 小林当初花的钱
    // 图 1 的滑块（亿）
    VMIN: 0, VMAX: 12, VSTEP: 0.5, PRESETS: [12, 8, 4, 2],
    // 图 2：现金 1 亿，其中 5,000 万拿出来
    CASH: 1 * Y, DIV: 0.5 * Y, BB_P: 50
  };
  D.Y = Y; D.W = W;

  /* 清算：公司价值 V（美元） */
  D.liq = function (V) {
    const debt = Math.min(V, D.DEBT), eq = Math.max(V - D.DEBT, 0), ps = eq / D.N0;
    return { V, debt, rec: debt / D.DEBT, eq, ps, xl: ps * D.XL };
  };

  /* 特别股息与同额回购 */
  D.E0 = D.V0 - D.DEBT;                         // 5 亿
  D.P0 = D.E0 / D.N0;                           // $50
  D.V1 = D.V0 - D.DIV;                          // 7.5 亿
  D.E1 = D.V1 - D.DEBT;                         // 4.5 亿
  D.dps = D.DIV / D.N0;                         // $5
  D.Pdiv = D.E1 / D.N0;                         // $45
  D.bbN = D.DIV / D.BB_P;                       // 100 万股
  D.N1 = D.N0 - D.bbN;                          // 900 万股
  D.Pbb = D.E1 / D.N1;                          // $50
  D.sold = D.XL * D.bbN / D.N0;                 // 60 股

  /* 稀释：新股 n 股，每股收 price；公司价值不因发股以外的原因变化 */
  D.issue = function (n, price) {
    const N1 = D.N0 + n, E = D.V0 + n * price - D.DEBT, P = E / N1;
    return { n, got: n * price, N1, E, P, ratio: D.XL / N1, xl: P * D.XL };
  };
  D.DILUTE = [
    { k: '起点', n: 0, price: 0, start: true },
    { k: '按 $50 增发 100 万股', n: 100 * W, price: 50 },
    { k: '按 $40 增发 100 万股', n: 100 * W, price: 40 },
    { k: '股权激励 50 万股', n: 50 * W, price: 0 }
  ];

  /* ---------- 格式 ---------- */
  D.usd = function (x, dec) {
    const v = Math.round(Math.abs(x) * 100) / 100;
    const s = dec ? v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return (x < 0 && v > 0 ? '−' : '') + '$' + s;
  };
  D.yi = x => String(+(x / Y).toFixed(2)) + ' 亿';
  D.wan = x => (+(x / W).toFixed(0)).toLocaleString('en-US') + ' 万';
  D.pct = r => (Math.abs(r * 100 - Math.round(r * 100)) < 1e-9 ? String(Math.round(r * 100)) : (r * 100).toFixed(1)) + '%';
  /* 持股比例：600 ÷ 股数，写成「万分之零点六」，不是整数位时加「约」 */
  const CN = '零一二三四五六七八九';
  D.ratio = function (r) {
    const x = r * 1e4, t = +x.toFixed(2);
    const exact = Math.abs(x - t) < 1e-9;
    const [a, b] = String(t).split('.');
    const s = [...a].map(c => CN[+c]).join('') + (b ? '点' + [...b].map(c => CN[+c]).join('') : '');
    return (exact ? '' : '约') + '万分之' + s;
  };
  window.S0301Data = D;
})();
