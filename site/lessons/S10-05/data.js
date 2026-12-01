/* S10-05 的数字：全部是教学假设，与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 图 2：100 位持有人各 1,000 枚 UST；LUNA 起点总市值 N0；每换走一人，LUNA 少 $1,000（被拿走）再加额外下跌 d
 * 图 3：2022 年 5 月的先后，只有日期与事件
 * 图 4：代币甲起始价 $20，清算阈值 80%，一次最多还一半，每净卖出 1,000 枚价格跌 $0.10；三组借款人各按一个合并账户计算 */
(function () {
  'use strict';
  const D = {};
  D.num = n => Math.round(n).toLocaleString('en-US');
  D.usd = n => '$' + D.num(n);
  D.p2 = x => '$' + x.toFixed(2);

  /* ---------- 图 2：轮到第几个人 ---------- */
  D.H = 100; D.U = 1000;
  D.N0S = [175000, 130000, 95000]; D.N0_DEF = 175000;
  D.DS = [1500, 0]; D.D_DEF = 1500;
  D.NS = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]; D.N_DEF = 0;
  D.left = (N0, d, n) => Math.max(0, N0 - (D.U + d) * n);                                   // LUNA 还剩的市值
  D.ust = n => D.U * (D.H - n);                                                              // 剩下的 UST
  D.wait = (N0, d, n) => n >= D.H ? NaN : Math.min(D.U, D.left(N0, d, n) / (D.H - n));       // 留下的人平均能分到
  D.exitPay = (N0, d, n) => Math.min(D.U, D.left(N0, d, n));                                 // 下一个换的人拿到
  D.thresh = (N0, d) => N0 < D.H * D.U ? 0 : (d === 0 ? Infinity : (N0 - D.H * D.U) / d);   // 门槛人数
  D.zeroAt = (N0, d) => N0 / (D.U + d);                                                      // LUNA 归零的人数
  D.threshLab = (N0, d) => { const t = D.thresh(N0, d); return t === Infinity ? '没有门槛' : t === 0 ? '一开始就该换' : t + ' 人'; };
  D.cell = (N0, d, n) => {
    const left = D.left(N0, d, n), u = D.ust(n), w = D.wait(N0, d, n), e = D.exitPay(N0, d, n);
    return { n, left, u, ratio: n >= D.H ? NaN : left / u, w, e, worse: n < D.H && w < D.U - 1e-9 };
  };

  /* ---------- 图 3：七天里的先后（只有日期与事件） ---------- */
  // t 是日期位置：4 月 1 日 = 1，5 月 1 日 = 31，5 月 7 日 = 37；小数表示一天之中的位置
  D.EVENTS = [
    { k: 'e1', t: 3, short: 'LUNA 见顶', date: '4 月初', say: 'LUNA 的价格见顶，之后随加密市场下跌' },
    { k: 'e2', t: 16, t1: 30.9, short: '离开的人变多', date: '4 月下半月', say: '离开 Anchor 的人变多，新来的变少' },
    { k: 'e3', t: 31, short: '补贴下调', date: '5 月 1 日', say: 'Anchor 的补贴利率开始逐步下调（4 月社区投票决定）' },
    { k: 'e4', t: 37.5, short: '大地址撤出', date: '5 月 7 日', say: '两个大地址从 Anchor 撤出、分批卖掉；中午后其他大地址跟上，UST 开始脱锚' },
    { k: 'e5', t: 38, t1: 39.7, short: '护盘', date: '5 月 8–9 日', say: 'TFL 和基金会动用储备护盘，价格一度稳住，提款没有停' },
    { k: 'e6', t: 39.8, short: '市值相等', date: '5 月 9 日晚', say: 'LUNA 的总市值跌到与流通中的 UST 相等，Anchor 提款加速' },
    { k: 'e7', t: 43.5, short: '兑换停止', date: '5 月 13 日', say: 'UST 与 LUNA 之间的兑换停止' }
  ];
  D.BANDS = [
    { k: 'b1', lab: '余额超过 1,000 万枚', short: '大', t: 37, t1: 43, fade: 0, kind: 'out', say: '余额超过 1,000 万枚的一组：5 月 7 日开始撤离，到 12 日结束几乎全部取走' },
    { k: 'b2', lab: '余额 1,000 到 1 万枚', short: '中', t: 38.6, t1: 44, fade: 0.8, kind: 'out', say: '余额 1,000 到 1 万枚的一组：比上一组晚将近两天，9 日前后才开始撤离' },
    { k: 'b3', lab: '余额不到 1,000 枚', short: '小', t: 37, t1: 41, fade: 0, kind: 'in', say: '余额不到 1,000 枚的一组：到 10 日还在往 Anchor 里存入' }
  ];
  D.TL_ROWS = [
    ['4 月初', 'LUNA 的价格见顶，之后随加密市场下跌'],
    ['4 月下半月', '离开 Anchor 的人变多，新来的变少'],
    ['5 月 1 日', 'Anchor 的补贴利率开始逐步下调'],
    ['5 月 7 日', '两个大地址撤出；其他大地址跟上，UST 脱锚；余额最大的一组开始撤离'],
    ['5 月 8–9 日', 'TFL 和基金会动用储备护盘'],
    ['5 月 9 日前后', '余额 1,000 到 1 万枚的一组开始撤离；9 日晚 LUNA 的总市值跌到与 UST 相等'],
    ['5 月 10 日', '余额不到 1,000 枚的一组还在存入'],
    ['5 月 12 日', '余额最大的一组几乎全部取走'],
    ['5 月 13 日', '兑换停止']
  ];

  /* ---------- 图 4：清算接力（循环照搬数值核验脚本，运算顺序相同） ---------- */
  D.P0 = 20; D.LT = 0.8; D.CF = 0.5; D.LAM = 0.10 / 1000;
  D.SHOCKS = [5000, 15000, 20000, 25000, 30000]; D.LSS = [0.05, 0.10];
  D.BASE = { shock: 20000, ls: 0.05 };
  D.GROUPS = [{ n: '甲', Q: 10000, L: 19 }, { n: '乙', Q: 20000, L: 17.8 }, { n: '丙', Q: 30000, L: 16.5 }];
  D.cascade = function (shock, LS) {
    const lam = D.LAM, LT = D.LT, CF = D.CF;
    const g = D.GROUPS.map(x => ({ ...x, D: x.L * LT * x.Q }));
    const snap = () => g.map(x => ({ n: x.n, Q: x.Q, D: x.D }));
    let P = 20 - lam * shock; const start = P, s0 = snap(), rows = [];
    for (let r = 1; r <= 40; r++) {
      let sold = 0; const who = [], acts = [];
      for (const x of g) {
        if (x.Q <= 1e-9) continue;
        const h = x.Q * P * LT / x.D;
        if (h < 1) {
          let repay = CF * x.D, seize = repay * (1 + LS) / P, all = false;
          if (seize > x.Q) { seize = x.Q; repay = x.Q * P / (1 + LS); all = true; }
          x.Q -= seize; x.D -= repay; sold += seize; who.push(x.n);
          acts.push({ n: x.n, hf: h, repay, seize, all });
        }
      }
      if (!sold) break;
      const P0 = P; P -= lam * sold; rows.push({ r, P0, who, acts, sold, P, st: snap() });
    }
    const total = rows.reduce((a, x) => a + x.sold, 0);
    const bad = g.filter(x => x.Q <= 1e-9).reduce((a, x) => a + x.D, 0);
    return { shock, ls: LS, start, s0, rows, P, total, bad, g: snap() };
  };
  D.key = o => o.shock + '-' + Math.round(o.ls * 100);
  D.ALL = {};
  D.SHOCKS.forEach(shock => D.LSS.forEach(ls => { D.ALL[D.key({ shock, ls })] = D.cascade(shock, ls); }));
  D.hf = (s, P) => s.Q <= 1e-9 ? null : s.Q * P * D.LT / s.D;
  D.line = s => s.Q <= 1e-9 ? null : s.D / (s.Q * D.LT);
  D.pct = ls => Math.round(ls * 100) + '%';

  /* ---------- 开场：100 张欠条，规则一条没违背 ---------- */
  D.HERO = { N0: 175000, d: 1500 };
  D.HERO.paid = D.zeroAt(D.HERO.N0, D.HERO.d);              // 70 人拿足额
  D.HERO.paidUsd = D.HERO.paid * D.U;                        // $70,000
  D.HERO.gone = D.HERO.N0 - D.HERO.paidUsd;                  // $105,000
  window.S1005Data = D;
})();
