/* S09-07 的数字：只有这一份。浏览器里由 lesson.js 使用，组装时 config.js 用 vm 读同一个文件生成开场与表格视图
 * 单位：亿美元。河岸银行沿用前面课程的教学设定；甲、乙、丙沿用三家机构的支付均衡模型（完全连接，外部债务优先，一天结清） */
(function (root) {
  'use strict';
  const r2 = x => Math.round(x * 100 + 1e-9) / 100;
  const r3 = x => Math.round(x * 1000 + 1e-9) / 1000;
  const fmt = x => (x < 0 ? '−' : '') + String(Math.abs(x));

  /* ---------- 图 1：一圈六环 ---------- */
  const RING = [
    { k: 'shock', t: '冲击', s: '一批投资亏了、利率涨了，或者一家大机构倒了' },
    { k: 'fear', t: '担心', s: '储户、回购出借方、基金投资者猜自己的钱安不安全，也猜别人会不会先走' },
    { k: 'run', t: '抢先撤走', s: '排队取款，不再续借，或者提高折扣率' },
    { k: 'fire', t: '被迫变现', s: '现金不够，只好在一两天里折价卖掉要很久才能变现的资产' },
    { k: 'insol', t: '资不抵债', s: '折价的损失吃掉资本' },
    { k: 'def', t: '违约与传染', s: '少还的钱落在债权人身上，甩卖压低别人手里同类资产的价格，旁人又开始担心' }
  ];
  // 三段推力：从第几环到第几环（RING 的下标）
  const DRIVES = [{ t: '靠预期', a: 1, b: 2 }, { t: '靠时间', a: 2, b: 4 }, { t: '靠账', a: 4, b: 5 }];

  /* ---------- 图 2：河岸银行与出借人的估价 ---------- */
  const CASH = 1.3, SEC = 2.7, SEC_MKT = 0.88, LOAN = 6.0, LOAN_FIRE = 0.85, LOAN_HAIR = 0.9, DEP = 9.0;
  const eqMkt = CASH + SEC * SEC_MKT + LOAN - DEP;                 // 0.676
  const eqFire = CASH + SEC * SEC_MKT + LOAN * LOAN_FIRE - DEP;    // −0.224
  const VALS = [
    { k: 'fire', t: '今天卖得掉的价', sec: SEC * SEC_MKT, loan: LOAN * LOAN_FIRE },
    { k: 'normal', t: '平常时候的价', sec: SEC * SEC_MKT, loan: LOAN * LOAN_HAIR },
    { k: 'par', t: '证券按面值', sec: SEC, loan: LOAN * LOAN_HAIR }
  ].map(v => Object.assign(v, { sec: r3(v.sec), loan: r3(v.loan), cap: r3(v.sec + v.loan) }));
  const WS = [0.4, 0.6, 0.8, 0.9, 1.0];
  function cell2(w, vk) {
    const v = VALS.find(x => x.k === vk), need = r2(DEP * w - CASH);
    const ok = need <= v.cap + 1e-12;
    return { w, need, v, ok, gap: ok ? 0 : r3(need - v.cap), eq: r2(ok ? eqMkt : eqFire) };
  }
  const rows2 = WS.map(w => ({ w, need: r2(DEP * w - CASH), cells: VALS.map(v => cell2(w, v.k)) }));
  const PEN = { amt: 7.7, rate: 0.02, months: 3 };
  PEN.extra = PEN.amt * PEN.rate * PEN.months / 12;               // 0.0385

  /* ---------- 图 3：甲、乙、丙 ---------- */
  const A = 12, V = 10, Y = 9, SHORT = 7, N = ['甲', '乙', '丙'];
  const COMP = [[0, Y / 2, Y / 2], [Y / 2, 0, Y / 2], [Y / 2, Y / 2, 0]];
  // 支付均衡：外部债务优先，余款按比例付同业；从全额付款出发迭代到最大不动点
  function solve(z) {
    const n = z.length, out = COMP.map(r => r.reduce((s, x) => s + x, 0));
    let x = COMP.map(r => r.slice());
    for (let it = 0; it < 20000; it++) {
      let diff = 0; const nx = COMP.map(r => r.map(() => 0));
      for (let i = 0; i < n; i++) {
        let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
        const ratio = Math.min(1, Math.max(0, z[i] + inflow - V) / out[i]);
        for (let j = 0; j < n; j++) { nx[i][j] = COMP[i][j] * ratio; diff = Math.max(diff, Math.abs(nx[i][j] - x[i][j])); }
      }
      x = nx; if (diff < 1e-14) break;
    }
    return z.map((zi, i) => {
      let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
      const res = zi + inflow, owe = V + out[i];
      return { res, paidEach: r2(x[i][(i + 1) % n]), outside: Math.min(V, Math.max(0, res)), left: r2(res - owe), def: res < owe - 1e-9 };
    });
  }
  const GS = [0, 1, 3, 5];
  const rows3 = GS.map(G => {
    const rep = solve([A - SHORT + G, A, A]);
    const d = rep.filter(r => r.def).length;
    return {
      G, rep, d,
      who: d === 3 ? '三家' : d === 0 ? '无' : rep.map((r, i) => r.def ? N[i] : '').join(''),
      paid: rep[0].paidEach,                        // 甲还给乙、丙各
      buf: Math.max(0, rep[1].left),                // 乙、丙缓冲各剩
      bcDef: rep[1].def,
      extLoss: r2(rep.reduce((s, r) => s + V - r.outside, 0)),
      give: G,                                      // 送：出钱的一方少了 G
      lend: G,                                      // 借：甲没有别的资产，明天还不出，同样少了 G
      tomorrow: G > 0 && !rep[0].def                // 借的那天没违约，明天违约于这笔借款
    };
  });

  root.S0907Data = { r2, r3, fmt, RING, DRIVES, CASH, SEC, SEC_MKT, LOAN, LOAN_FIRE, LOAN_HAIR, DEP, eqMkt, eqFire, VALS, WS, cell2, rows2, PEN,
    A, V, Y, SHORT, BUF: A + Y - V - Y, GS, rows3, N };
})(typeof window !== 'undefined' ? window : this);
