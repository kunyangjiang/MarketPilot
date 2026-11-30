/* S09-06 的数字：与课文和本课的数值核验脚本一致。图上的数字都由这里算出
 * 甲、乙、丙（教学模型，全部为本课假设，单位亿美元）：到期投资收入 12，外部债务 10，每家同业欠出与被欠各 9；只有甲被冲击，收入 12 − ε
 * 付款规则：外部债务优先（先付外部，余下按欠款比例付同业），或外部与同业按欠款比例分；支付均衡用不动点迭代求出 */
(function () {
  'use strict';
  const A = 12, V = 10, Y = 9, N = ['甲', '乙', '丙'];
  const D = { A, V, Y, N, BUF: A - V, SHOCKS: [1, 3, 5, 7, 9, 11], E_DEF: 5, NET_DEF: 'ring', SENIOR_DEF: true };
  D.SYS = 3 * D.BUF;                                                     // 体系缓冲合计 6
  D.NETS = {
    ring: { name: '环形', Y: [[0, Y, 0], [0, 0, Y], [Y, 0, 0]] },        // 甲欠乙，乙欠丙，丙欠甲
    comp: { name: '完全连接', Y: [[0, Y / 2, Y / 2], [Y / 2, 0, Y / 2], [Y / 2, Y / 2, 0]] },
    iso: { name: '互不往来', Y: [[0, 0, 0], [0, 0, 0], [0, 0, 0]] }
  };
  D.NET_KEYS = ['ring', 'comp', 'iso'];

  /* 两位小数，去掉多余的 0：9、4.5、8.53 */
  D.fmt = x => { const r = Math.round(x * 100 + 1e-9) / 100; return String(Math.abs(r) < 1e-9 ? 0 : r); };

  /* 支付均衡（与数值核验脚本的 solve 相同）：从「全部付满」开始迭代 */
  D.solve = function (Ym, z, senior) {
    const n = 3, out = Ym.map(r => r.reduce((s, x) => s + x, 0));
    let x = Ym.map(r => r.slice());
    for (let it = 0; it < 20000; it++) {
      let diff = 0; const nx = Ym.map(r => r.map(() => 0));
      for (let i = 0; i < n; i++) {
        let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
        const res = z[i] + inflow;
        const ratio = senior ? (out[i] > 0 ? Math.min(1, Math.max(0, res - V) / out[i]) : 1)
                             : Math.min(1, Math.max(0, res) / (V + out[i]));
        for (let j = 0; j < n; j++) { nx[i][j] = Ym[i][j] * ratio; diff = Math.max(diff, Math.abs(nx[i][j] - x[i][j])); }
      }
      x = nx; if (diff < 1e-14) break;
    }
    const rep = [];
    for (let i = 0; i < n; i++) {
      let inflow = 0; for (let k = 0; k < n; k++) inflow += x[k][i];
      const res = z[i] + inflow, owe = V + out[i];
      const inter = x[i].reduce((s, e) => s + e, 0);
      const outside = senior ? Math.min(V, Math.max(0, res)) : Math.min(1, Math.max(0, res) / owe) * V;
      rep.push({ inflow, res, inter, outside, def: res < owe - 1e-9 });
    }
    return { x, rep, d: rep.filter(r => r.def).length, who: rep.map((r, i) => r.def ? N[i] : '').join(''),
             loss: rep.reduce((s, r) => s + V - r.outside, 0) };
  };
  D.run = (net, e, senior) => D.solve(D.NETS[net].Y, [A - e, A, A], senior);

  /* 状态表：三种借法 × 六档冲击 × 两种规则 */
  D.states = {};
  for (const s of [true, false]) for (const k of D.NET_KEYS) for (const e of D.SHOCKS) D.states[k + '|' + e + '|' + s] = D.run(k, e, s);
  D.at = (net, e, senior) => D.states[net + '|' + e + '|' + senior];

  /* 阶梯线：违约家数随甲少收（0 到 12）变化，在跳变处用二分法定位 */
  D.steps = function (net, senior) {
    const d = e => D.run(net, e, senior).d, pts = [[0, d(0)]];
    let prev = d(0);
    for (let e = 0.05; e <= 12 + 1e-9; e += 0.05) {
      const now = d(e);
      if (now !== prev) {
        let lo = e - 0.05, hi = e;
        for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; if (d(m) === prev) lo = m; else hi = m; }
        pts.push([hi, now]); prev = now;
      }
    }
    return pts;                                                          // [[起点, 违约家数], …]
  };
  D.stepLines = {};
  for (const s of [true, false]) for (const k of ['ring', 'comp']) D.stepLines[k + '|' + s] = D.steps(k, s);

  /* 三家网络图（图 1 与图 2 共用）。箭头从欠钱的一方指向被欠的一方 */
  D.netSvg = function (Ym, o) {
    const f = v => Math.round(v * 10) / 10, P = o.pos, r = o.r, g = [];
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
      if (!Ym[i][j]) continue;
      const both = Ym[j][i] > 0;
      const [x1, y1] = P[i], [x2, y2] = P[j];
      const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
      const px = uy, py = -ux;                                            // 行进方向的左侧
      const b = both ? o.bend : 0;
      const sx = x1 + ux * (r + 3) + px * b * 0.55, sy = y1 + uy * (r + 3) + py * b * 0.55;
      const ex = x2 - ux * (r + 7) + px * b * 0.55, ey = y2 - uy * (r + 7) + py * b * 0.55;
      const cx = (x1 + x2) / 2 + px * b * 2, cy = (y1 + y2) / 2 + py * b * 2;
      const cls = o.edgeCls ? o.edgeCls(i, j) : '';
      g.push(`<path class="ed ${cls}" d="M${f(sx)},${f(sy)} Q${f(cx)},${f(cy)} ${f(ex)},${f(ey)}" marker-end="url(#${o.id}-ah${cls.includes('short') ? 's' : ''})"/>`);
      const al = both ? (o.along || 0) : 0;                               // 一对往返箭头的标签沿边错开
      const t = esc(o.label(i, j)), mx = (x1 + x2) / 2 + px * (b + o.lofs) + ux * al, my = (y1 + y2) / 2 + py * (b + o.lofs) + uy * al;
      const w = [...String(o.label(i, j))].length * o.cw + 8;
      g.push(`<rect class="lb ${cls}" x="${f(mx - w / 2)}" y="${f(my - o.fs * 0.8)}" width="${f(w)}" height="${f(o.fs * 1.55)}" rx="4"/>`);
      g.push(`<text class="el ${cls}" x="${f(mx)}" y="${f(my + o.fs * 0.36)}" text-anchor="middle">${t}</text>`);
    }
    for (let i = 0; i < 3; i++) {
      const [x, y] = P[i], cls = o.nodeCls ? o.nodeCls(i) : '';
      g.push(`<circle class="nd ${cls}" cx="${x}" cy="${y}" r="${r}"/>`);
      g.push(`<text class="nn ${cls}" x="${x}" y="${f(y + r * 0.24)}" text-anchor="middle">${N[i]}</text>`);
      if (o.sub) o.sub(i).forEach((s, k) => g.push(`<text class="ns ${s.c || ''}" x="${x}" y="${f(y + (i === 0 ? -(r + 10) - (o.sub(i).length - 1 - k) * 18 : r + 19 + k * 18))}" text-anchor="middle">${esc(s.t)}</text>`));
    }
    const mk = (id, c) => `<marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 Z" class="${c}"/></marker>`;
    return `<defs>${mk(o.id + '-ah', 'ah')}${mk(o.id + '-ahs', 'ah short')}</defs>` + g.join('');
  };

  window.S0906Data = D;
})();
