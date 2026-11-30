/* S09-05 的数字：与课文和本课的数值核验脚本一致。图上的数字都由这里算出；课程页生成时 config.js 也读这个文件
 * 开场：研究者从交易商收集的隔夜双边回购条件，2007 年上半年与 2008 年全年的平均折扣率（单个数字，不连成序列）
 * 图 1：假设的交易商（单位亿美元）。证券 1,000，自有资本 50，隔夜回购 950，折扣率 5%，没有其他现金
 *   折扣率升到 h、卖出折价 d：卖出 S，续借条件 (1 − d)S + (1,000 − S)(1 − h) = 950，解得 S = (1,000h − 50) ÷ (h − d) */
(function () {
  'use strict';
  const D = { A: 1000, E: 50, B: 950, H0: 5, HS: [5, 10, 20, 50, 100], DS: [0, 2, 4], BASE: { h: 10, d: 0 } };

  D.run = function (hp, dp) {
    const h = hp / 100, d = dp / 100;
    if (hp === D.H0) return { h: hp, d: dp, S: 0, A2: D.A, repo: D.B, E2: D.E, loss: 0 };
    if (h <= d) return null;                                   // 卖出填不上缺口：本图的组合中不出现
    const S = Math.min(D.A, Math.max(0, (D.A * h - D.E) / (h - d)));
    const A2 = D.A - S;
    return { h: hp, d: dp, S, A2, repo: A2 * (1 - h), E2: D.E - d * S, loss: d * S };
  };
  D.key = (h, d) => h + '-' + d;
  D.ALL = {};
  D.HS.forEach(h => D.DS.forEach(d => { D.ALL[D.key(h, d)] = D.run(h, d); }));

  /* 开场：同一类债券，市值 100 美元，作抵押平均能借到多少 */
  D.HERO = [
    { when: '2007 年上半年', what: 'AA 到 AAA 级抵押贷款支持证券', hc: 0 },
    { when: '2008 年', what: 'AA 到 AAA 级抵押贷款支持证券', hc: 17.1 },
    { when: '2008 年', what: 'AA 到 AAA 级担保债务凭证', hc: 53.5 }
  ];

  /* 亿美元：整数不带小数，其余保留一位 */
  D.yi = x => {
    const v = Math.round(x * 10) / 10;
    return Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  };
  /* 图 1 的一句结论（config.js 生成初始状态，lesson.js 在点按钮时更新） */
  D.say = function (r) {
    const y = D.yi;
    if (r.h === D.H0) return '折扣率还是 5%，950 亿照常续上，一张证券也不用卖';
    if (r.d === 0 && r.h === 100) return '折扣率 100% 就是拒绝续借：950 亿全部还清，只剩自有资本买得起的 50 亿证券';
    if (r.d === 0) return `50 ÷ ${r.h}% = ${y(r.A2)}：能撑住的证券只剩 ${y(r.A2)} 亿，回购借款少了 ${y(D.B - r.repo)} 亿`;
    const r0 = D.ALL[D.key(r.h, 0)];
    return `卖出折价吃掉资本 ${y(r.loss)} 亿：比按市值成交多卖 ${y(r.S - r0.S)} 亿，资本只剩 ${y(r.E2)} 亿`;
  };

  /* 图 1 的两根条：narrow 为手机版。返回 SVG 字符串，config.js 与 lesson.js 共用 */
  D.bars = function (r, narrow) {
    const y = D.yi, W = narrow ? 340 : 640, X0 = narrow ? 6 : 92, X1 = W - 8, sc = v => X0 + v / D.A * (X1 - X0);
    const R1 = narrow ? 26 : 30, R2 = narrow ? 138 : 112, BH = narrow ? 36 : 40, AX = R2 + BH + 18, H = AX + 22;
    const f = v => (Math.round(v * 10) / 10).toString();
    const g = [], pid = narrow ? 'f1hn' : 'f1hw';
    g.push(`<defs><pattern id="${pid}" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="hb"/><line x1="0" y1="0" x2="0" y2="6" class="hl"/></pattern></defs>`);
    // 文字：放得下就放在条内，否则放在条右侧（右侧放不下就放在左侧）
    const len = t => [...t].reduce((u, c) => u + (c.charCodeAt(0) < 128 ? (narrow ? 7.4 : 8) : (narrow ? 12.5 : 13.5)), 0);
    function lab(t, a, b, yy, cls) {
      const w = len(t);
      if (b - a >= w + 10) return `<text class="${cls}" x="${f((a + b) / 2)}" y="${yy}" text-anchor="middle">${t}</text>`;
      if (b + 6 + w <= X1) return `<text class="${cls} out" x="${f(b + 6)}" y="${yy}">${t}</text>`;
      return `<text class="${cls} out" x="${f(a - 6)}" y="${yy}" text-anchor="end">${t}</text>`;
    }
    const ty = (r0) => r0 + BH / 2 + 5;
    // 行名
    if (narrow) {
      g.push(`<text class="rn" x="${X0}" y="${R1 - 8}">证券</text><text class="rn" x="${X0}" y="${R2 - 8}">回购借款</text>`);
    } else {
      g.push(`<text class="rn" x="0" y="${ty(R1)}">证券</text><text class="rn" x="0" y="${ty(R2)}">回购借款</text>`);
    }
    // 证券：原有 1,000 的虚线框；卖出的一段斜纹；持有的一段白底，其中资本那一段紫色
    const xA = sc(r.A2), xR = sc(r.repo);
    g.push(`<rect class="was" x="${f(X0)}" y="${R1}" width="${f(X1 - X0)}" height="${BH}"/>`);
    if (r.S > 0) g.push(`<rect class="sold" fill="url(#${pid})" x="${f(xA)}" y="${R1}" width="${f(X1 - xA)}" height="${BH}"/>`);
    g.push(`<rect class="held" x="${f(X0)}" y="${R1}" width="${f(xA - X0)}" height="${BH}"/>`);
    g.push(`<rect class="cap" x="${f(xR)}" y="${R1}" width="${f(Math.max(1.5, xA - xR))}" height="${BH}"/>`);
    // 回购借款：原有 950 的虚线框；还剩的一段墨黑
    const xB = sc(D.B);
    g.push(`<rect class="was" x="${f(X0)}" y="${R2}" width="${f(xB - X0)}" height="${BH}"/>`);
    if (r.repo > 0) g.push(`<rect class="repo" x="${f(X0)}" y="${R2}" width="${f(xR - X0)}" height="${BH}"/>`);
    // 资本 = 两根条右端之差：两条细虚线向下
    g.push(`<line class="gd" x1="${f(xR)}" x2="${f(xR)}" y1="${R1 + BH}" y2="${R2}"/><line class="gd" x1="${f(xA)}" x2="${f(xA)}" y1="${R1 + BH}" y2="${R2}"/>`);
    // 文字
    const midY = (R1 + BH + R2) / 2 + 5;
    const capT = `资本 ${y(r.E2)}`, capW = len(capT), cx = (xR + xA) / 2;
    const capX = Math.min(X1 - capW / 2, Math.max(X0 + capW / 2, cx));
    g.push(`<text class="ct" x="${f(capX)}" y="${f(midY)}" text-anchor="middle">${capT}</text>`);
    g.push(lab(`持有 ${y(r.A2)}`, X0, xA, ty(R1), 'tv'));
    if (r.S > 0) g.push(lab(`卖出 ${y(r.S)}`, xA, X1, ty(R1), 'ts'));
    if (r.repo > 0) g.push(lab(y(r.repo), X0, xR, ty(R2), 'tr'));
    if (D.B - r.repo > 0.05) g.push(lab(r.repo > 0 ? `少了 ${y(D.B - r.repo)}` : `少了 950 · 一分钱也借不到`, xR, xB, ty(R2), 'tg'));
    // 刻度
    g.push(`<line class="ax" x1="${f(X0)}" x2="${f(X1)}" y1="${AX}" y2="${AX}"/>`);
    (narrow ? [0, 500, 1000] : [0, 250, 500, 750, 1000]).forEach(v => {
      const x = sc(v);
      g.push(`<line class="ax" x1="${f(x)}" x2="${f(x)}" y1="${AX}" y2="${AX + 5}"/><text class="tk" x="${f(x)}" y="${AX + 18}" text-anchor="${v === 0 ? 'start' : v === 1000 ? 'end' : 'middle'}">${v.toLocaleString('en-US')}${v === 1000 ? ' 亿美元' : ''}</text>`);
    });
    return `<svg class="${narrow ? 'f1n' : 'f1w'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
  };

  window.S0905Data = D;
})();
