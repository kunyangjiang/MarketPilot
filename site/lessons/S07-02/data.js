/* S07-02 的数字。图 1 的层级是 50 × (2/3)ⁿ 的计算；图 2 是内格尔（1995）表 1 里 p 为三分之二的四场的每轮平均数（论文报告的统计量）；图 3 的收益表是教学假设。
 * 与课文和本课的数值核验脚本一致。图上的数字都由这里算出 */
(function () {
  'use strict';
  const D = { P: 2 / 3, START: 50 };
  D.lvl = n => D.START * Math.pow(D.P, n);
  D.f1 = v => Math.abs(v - Math.round(v)) < 1e-9 ? String(Math.round(v)) : v.toFixed(1);
  D.LEVELS = [0, 1, 2, 3, 4, 5].map(D.lvl);                  // 50、33.3、22.2、14.8、9.9、6.6
  D.EXP = { mean: 36.73, median: 33, target: 36.73 * D.P };   // 目标约 24.5
  D.ROOMS = [
    { name: '第 4 场', v: [39.7, 28.6, 20.2, 16.7] },
    { name: '第 5 场', v: [37.7, 20.2, 10.0, 3.2] },
    { name: '第 6 场', v: [32.9, 20.3, 16.7, 8.3] },
    { name: '第 7 场', v: [36.4, 26.5, 16.7, 8.7] }
  ];
  /* 收益表：pay[行][列] = [你, 对方]；行是你的选择，列是对方的选择 */
  D.PAGES = [
    { id: 'photo', tab: '挑照片', rows: ['甲', '乙'], cols: ['甲', '乙'], pay: [[[1, 1], [0, 0]], [[0, 0], [1, 1]]],
      final: '两个均衡：照片没变，结果可能是甲，也可能是乙', foot: '教学简化：两张照片，两个人；挑中同一张各得 1，不同各得 0' },
    { id: 'cash', tab: '投入还是留现金', rows: ['投入', '留现金'], cols: ['投入', '留现金'], pay: [[[12, 12], [8, 10]], [[10, 8], [10, 10]]],
      final: '两个均衡，一个好、一个坏；坏的那个，没有人能单独扭过来', foot: '教学简化，数字是假设；马勒布的模型里有大量参与者' }
  ];
  /* 单格分析：你单独改、对方单独改 */
  D.analyse = (pg, r, c) => {
    const p = pg.pay, r2 = 1 - r, c2 = 1 - c;
    const me = { from: p[r][c][0], to: p[r2][c][0], to_label: pg.rows[r2] };
    const op = { from: p[r][c][1], to: p[r][c2][1], to_label: pg.cols[c2] };
    me.better = me.to > me.from; op.better = op.to > op.from;
    return { me, op, eq: !me.better && !op.better, rr: r2, cc: c2 };
  };
  D.equilibria = pg => { const out = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 2; c++) if (D.analyse(pg, r, c).eq) out.push([r, c]); return out; };
  window.S0702Data = D;
})();
