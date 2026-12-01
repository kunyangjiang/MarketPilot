/* 泡沫实验室。模型是 S07-05 的同一份代码（../../lessons/S07-05/model.js，window.FWModel），画线用同一份 plot.js（window.S0705Plot）。
 * 这里只决定读者能调什么、怎样画、怎样分批计算；方程、随机数和统计量都来自 model.js，不在这里重写。
 * 一次运行：读者改参数时现场算（种子相同，结果与课文逐位一致）。参数地图与一百个种子：分批计算，每批约 12 毫秒，页面不卡；参数一变就作废重算。不自动播放 */
(function () {
  'use strict';
  const M = window.FWModel, P = window.S0705Plot, { fmt, int } = P;
  const $ = id => document.getElementById(id);
  const B0 = M.BASE, RG = M.RANGE, LAGS = M.LAGS;

  /* ---------- 参数 ---------- */
  const SPEC = {
    phi: { name: '基本面型的反应强度', sym: 'φ', d: '价格偏离价值时，基本面型下单的力度', step: 0.01 },
    chi: { name: '趋势型的反应强度', sym: 'χ', d: '趋势型追涨杀跌的力度', step: 0.05 },
    sc: { name: '趋势型的噪声', sym: 'σc', d: '趋势型订单里规则写不进去的随机部分有多大；基本面型的固定为 0.758', step: 0.01 },
    ao: { name: '偏好', sym: 'αo', d: '不看人数、不看价格时，大家天生偏向哪一类；负数偏向趋势型', step: 0.01 },
    an: { name: '从众', sym: 'αn', d: '哪一组人多，哪一组就更吸引人；数越大，这股力量越强', step: 0.01 },
    ap: { name: '偏离回归', sym: 'αp', d: '价格离价值越远，越多人回到基本面型；数越大，这股力量越强', step: 0.01 }
  };
  const KEYS = ['phi', 'chi', 'sc', 'ao', 'an', 'ap'], SWITCH = ['ao', 'an', 'ap'];
  /* 地图的格点：从众与趋势型的噪声用 S07-05 图 4 的取值；其余在可调范围内取几档，都含原文参数 */
  const AXV = { phi: [0, 0.06, 0.12, 0.2, 0.3, 0.4, 0.5], chi: [0, 0.5, 1, 1.5, 2, 2.5, 3], sc: M.MAP.SC.slice(), ao: [-1, -0.6, -0.327, 0, 0.3, 0.6, 1], an: M.MAP.AN.slice(), ap: [0, 5, 10, 18.43, 25, 30] };
  const FIXED_SHARE = 0.581;   // 原文偏好 −0.327 下、从众与偏离回归都为 0 时，趋势型约占 58.1%（S07-05 图 1 的 A 段）
  const KMAX = 5, AMAX = 0.25;  // 地图颜色的满格，与 S07-05 图 4 相同
  const CLT = { '有': '两样都有', '微弱': '微弱', '无': '两样都没有' };

  const S = Object.assign({}, pick(B0), { fixed: false, share: FIXED_SHARE, seed: 1, thr: 0.2, hlog: false });
  function pick(o) { const r = {}; for (const k of KEYS) r[k] = o[k]; return r; }
  const near = (a, b) => Math.abs(a - b) < 1e-9;
  const isOrig = () => !S.fixed && KEYS.every(k => near(S[k], B0[k]));
  function cur() { const o = pick(S); if (S.fixed) o.fixedNc = S.share; return M.params(o); }

  /* 数字：参数最多三位小数，负号用 − */
  const fv = v => String(+(+v).toFixed(3)).replace('-', '−');
  const pc = (x, d = 1) => fmt(x * 100, d) + '%';
  const sgn = (x, d = 1) => (x > 0 ? '+' : '') + pc(x, d);
  const erfc = x => { const z = Math.abs(x), t = 1 / (1 + 0.5 * z);
    const r = t * Math.exp(-z * z - 1.26551223 + t * (1.00002368 + t * (0.37409196 + t * (0.09678418 + t * (-0.18628806 + t * (0.27886807 + t * (-1.13520398 + t * (1.48851587 + t * (-0.82215223 + t * 0.17087277)))))))));
    return x >= 0 ? r : 2 - r; };
  const Phi = z => 0.5 * erfc(-z / Math.SQRT2);
  const NORM = k => erfc(k / Math.SQRT2) * 1e4;   // 一万天里超出 k 个标准差的预期天数

  /* 分批计算：每批约 12 毫秒，然后把主线程让给页面 */
  const yieldNow = () => new Promise(r => setTimeout(r, 0));
  async function chunked(n, work, gen, isLive, onProg) {
    let i = 0;
    while (i < n) {
      await yieldNow();
      if (!isLive(gen)) return false;
      const t0 = performance.now();
      do { work(i++); } while (i < n && performance.now() - t0 < 12);
      onProg(i, n);
    }
    return isLive(gen);
  }

  /* ---------- 控件 ---------- */
  function prmHTML(k) {
    const s = SPEC[k], [lo, hi] = RG[k];
    return `<div class="prm" data-k="${k}">
      <div class="prm-h"><label for="r-${k}"><b>${s.name}</b><i>${s.sym}</i></label><input type="number" id="n-${k}" min="${lo}" max="${hi}" step="any" aria-label="${s.name} ${s.sym} 的数值"></div>
      <input type="range" id="r-${k}" min="${lo}" max="${hi}" step="${s.step}" aria-describedby="d-${k}">
      <p class="prm-d" id="d-${k}">${s.d}<span>原文参数 ${fv(B0[k])} · 可调 ${fv(lo)} 到 ${fv(hi)}</span></p>
    </div>`;
  }
  $('g-order').innerHTML = ['phi', 'chi', 'sc'].map(prmHTML).join('');
  $('g-switch').innerHTML = SWITCH.map(prmHTML).join('');
  $('fx-prm').innerHTML = `<div class="prm-h"><label for="r-share"><b>趋势型固定占</b></label><span class="pcti"><input type="number" id="n-share" min="0" max="100" step="any" aria-label="趋势型固定占的百分比"><em>%</em></span></div>
    <input type="range" id="r-share" min="0" max="1" step="0.01" aria-describedby="d-share">
    <p class="prm-d" id="d-share">两类人的比例从第一天起就固定；按原文的偏好，不换组时趋势型约占 58.1%<span>可调 0 到 100%</span></p>`;

  function syncUI() {
    for (const k of KEYS) {
      const r = $('r-' + k), n = $('n-' + k);
      r.value = S[k]; r.setAttribute('aria-valuetext', fv(S[k]));
      if (document.activeElement !== n) n.value = +(+S[k]).toFixed(3);
    }
    $('r-share').value = S.share; $('r-share').setAttribute('aria-valuetext', pc(S.share));
    if (document.activeElement !== $('n-share')) $('n-share').value = +(S.share * 100).toFixed(1);
    $('fx-on').checked = S.fixed; $('fx-prm').hidden = !S.fixed; $('sw-off').hidden = !S.fixed;
    for (const k of SWITCH) { $('r-' + k).disabled = $('n-' + k).disabled = S.fixed; $('r-' + k).closest('.prm').classList.toggle('off', S.fixed); }
    if (document.activeElement !== $('seed')) $('seed').value = S.seed;
    const pre = presetNow();
    for (const b of $('presets').querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.dataset.p === pre));
  }
  const clamp = (v, [lo, hi]) => Math.min(hi, Math.max(lo, v));
  for (const k of KEYS) {
    $('r-' + k).addEventListener('input', e => { S[k] = +e.target.value; changed(); });
    $('n-' + k).addEventListener('change', e => { const v = parseFloat(e.target.value); if (isFinite(v)) S[k] = clamp(v, RG[k]); e.target.value = +(+S[k]).toFixed(3); changed(); });
  }
  $('r-share').addEventListener('input', e => { S.share = +e.target.value; changed(); });
  $('n-share').addEventListener('change', e => { const v = parseFloat(e.target.value); if (isFinite(v)) S.share = clamp(v / 100, RG.fixedNc); e.target.value = +(S.share * 100).toFixed(1); changed(); });
  $('fx-on').addEventListener('change', e => { S.fixed = e.target.checked; changed(); });
  $('seed').addEventListener('change', e => { const v = Math.round(parseFloat(e.target.value)); if (isFinite(v)) S.seed = clamp(v, RG.seed); e.target.value = S.seed; changed(); });
  $('seed-next').addEventListener('click', () => { S.seed = S.seed % RG.seed[1] + 1; changed(); });

  /* 预设：只改模型参数，种子不变；「回到原文参数」连种子一起回到 1 */
  const PRESETS = {
    orig: () => Object.assign(S, pick(B0), { fixed: false }),
    fixed: () => Object.assign(S, pick(B0), { fixed: true, share: FIXED_SHARE }),
    noherd: () => Object.assign(S, pick(B0), { fixed: false, an: 0 })
  };
  function presetNow() {
    const base = KEYS.every(k => k === 'an' || near(S[k], B0[k]));
    if (!base) return null;
    if (S.fixed) return near(S.share, FIXED_SHARE) && near(S.an, B0.an) ? 'fixed' : null;
    return near(S.an, B0.an) ? 'orig' : near(S.an, 0) ? 'noherd' : null;
  }
  $('presets').addEventListener('click', e => { const b = e.target.closest('button[data-p]'); if (!b) return; PRESETS[b.dataset.p](); changed(); });
  $('reset').addEventListener('click', () => { PRESETS.orig(); S.seed = 1; changed(); });

  /* 当前参数的一句话 */
  function describe() {
    const parts = [];
    if (S.fixed) parts.push('比例固定，趋势型占 ' + pc(S.share));
    for (const k of KEYS) if (!(S.fixed && SWITCH.includes(k)) && !near(S[k], B0[k])) parts.push(`${SPEC[k].name} ${fv(S[k])}（原文 ${fv(B0[k])}）`);
    return (parts.length ? parts.join('，') : '原文参数') + '，随机种子 ' + S.seed;
  }

  /* ---------- 一次运行 ---------- */
  let last = null, raf = 0, liveT = 0;
  function changed() {
    syncUI();
    cancelAnimationFrame(raf); raf = requestAnimationFrame(run);
    mapCheck(); seedsStale();
  }
  function run() {
    /* 从第 0 天起保留全部 11,000 天（burn 0），这样对数价格可以从 p = 0 一路累加；后 10,000 天与默认的一次运行逐位相同 */
    const sim = M.simulate(cur(), { seed: S.seed, T: 11000, burn: 0 });
    const r = sim.r.subarray(1000), nc = sim.nc.subarray(1000);
    const s = M.summary(r), cl = M.classify(s);
    const dev = new Float64Array(r.length);
    let p = 0;
    for (let t = 0; t < sim.r.length; t++) { p += sim.r[t] / 100; if (t >= 1000) dev[t - 1000] = Math.exp(p - B0.pstar) - 1; }
    last = { r, nc, dev, s, cl, desc: describe() };
    drawRun();
    $('run').dataset.state = 'ok';
  }
  function drawRun() {
    const { r, nc, s, cl, desc } = last;
    $('run-now').innerHTML = `<b>${desc}</b>`;
    const v = $('verdict'); v.dataset.cl = cl;
    $('verdict-t').textContent = '这一次运行：' + CLT[cl];
    $('mini').innerHTML = `<span>超额峰度 <b>${fmt(s.k)}</b></span><span>滞后 10 天 <b>${fmt(s.a[10])}</b></span><span class="mv" data-cl="${cl}">${CLT[cl]}</span>`;
    const o = $('outs');
    const set = (key, txt, raw) => { const d = o.querySelector(`[data-v=${key}]`); d.textContent = txt; d.dataset.raw = raw; };
    set('k', fmt(s.k), s.k); set('t3', s.t3 + ' 天', s.t3); set('t4', s.t4 + ' 天', s.t4);
    $('n3').textContent = '正态分布约 ' + fmt(NORM(3), 1) + ' 天'; $('n4').textContent = '正态分布约 ' + fmt(NORM(4)) + ' 天';
    $('lags').innerHTML = LAGS.map(L => `<div class="${s.a[L] > 0.05 ? 'up' : ''}"><dt>滞后 ${L} 天</dt><dd data-l="${L}" data-raw="${s.a[L]}">${fmt(s.a[L])}</dd></div>`).join('');
    drawDev(); drawSeries(); drawHist();
    clearTimeout(liveT);
    liveT = setTimeout(() => { $('run-live').textContent = `${desc}：超额峰度 ${fmt(s.k)}，绝对回报滞后 10 天的自相关 ${fmt(s.a[10])}，超出 4 个标准差 ${s.t4} 天；按教学约定，${CLT[cl]}`; }, 700);
  }

  /* 一条时间序列：宽版 640 × 150、窄版 340 × 132（与 S07-05 的图同尺寸），extra(c, y) 追加参照线 */
  function series(x, o) {
    return [false, true].map(n => {
      const W = n ? 340 : 640, H = n ? 132 : 150;
      const c = { L: n ? 40 : 50, R: W - 6, T: 8, B: H - 22, lo: o.lo, hi: o.hi, bins: n ? 294 : 584, yt: o.yt, xt: true, narrow: n, base: o.base, cls: o.cls };
      const y = v => c.B - (v - c.lo) / (c.hi - c.lo) * (c.B - c.T);
      return `<svg class="${n ? 'nw' : 'wd'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${P.chart(x, c)}${o.extra ? o.extra(c, y) : ''}</svg>`;
    }).join('');
  }
  const niceUp = v => { for (const m of [10, 20, 30, 50, 75, 100, 150, 200, 300, 500, 1000]) if (v <= m) return m; return Math.pow(10, Math.ceil(Math.log10(v))); };

  function drawDev() {
    const { dev } = last, thr = S.thr;
    let hi = 0, lo = 0, ihi = 0, ilo = 0, beyond = 0, run = 0, best = 0, bestSide = 0, side = 0, bestEnd = 0, sum = 0;
    for (let i = 0; i < dev.length; i++) {
      const d = dev[i]; sum += Math.abs(d);
      if (d > hi) { hi = d; ihi = i; } if (d < lo) { lo = d; ilo = i; }
      const sd = d > thr ? 1 : d < -thr ? -1 : 0;
      if (sd) beyond++;
      if (sd && sd === side) run++; else { run = sd ? 1 : 0; side = sd; }
      if (run > best) { best = run; bestSide = side; bestEnd = i; }
    }
    const pct = Array.from(dev, d => d * 100);
    const top = niceUp(Math.max(hi * 100, thr * 120)), bot = niceUp(Math.max(-lo * 100, thr * 120));
    const lab = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v) + '%';
    $('c-dev').innerHTML = series(pct, {
      lo: -bot, hi: top, base: 0, cls: 'devb', yt: [[-bot, lab(-bot)], [0, '价值'], [top, lab(top)]],
      extra: (c, y) => [thr, -thr].map(t => `<line class="thr" x1="${c.L}" x2="${c.R}" y1="${y(t * 100).toFixed(1)}" y2="${y(t * 100).toFixed(1)}"/>`).join('')
    });
    const T = pc(thr, 0);
    $('dev').innerHTML = `<div><dt>最多高出价值</dt><dd data-raw="${hi}">${sgn(hi)}</dd><small>第 ${int(ihi + 1)} 天</small></div>
      <div><dt>最多低于价值</dt><dd data-raw="${lo}">${sgn(lo)}</dd><small>第 ${int(ilo + 1)} 天</small></div>
      <div><dt>偏离超过 ${T} 的天数</dt><dd data-raw="${beyond}">${int(beyond)} 天</dd><small>平均偏离 ${pc(sum / dev.length)}</small></div>
      <div><dt>最长一段连续偏离超过 ${T}</dt><dd data-raw="${best}">${int(best)} 天</dd><small>${best ? (bestSide > 0 ? '高于' : '低于') + '价值，第 ' + int(bestEnd - best + 2) + ' 到 ' + int(bestEnd + 1) + ' 天' : '没有出现'}</small></div>`;
    $('c-dev').setAttribute('role', 'img');
    $('c-dev').setAttribute('aria-label', `一万天里价格相对基本价值的偏离：最多高出 ${sgn(hi)}，最多低于 ${sgn(lo)}；偏离超过 ${T} 的有 ${beyond} 天，最长一段连续 ${best} 天`);
  }
  function drawSeries() {
    const { r, nc } = last;
    const m = Math.max(2, P.scaleFor(r));
    $('c-r').innerHTML = series(r, { lo: -m, hi: m, base: 0, cls: 'bar', yt: P.yTicksR(m) });
    let sum = 0, over = 0; for (const v of nc) { sum += v; if (v > 0.5) over++; }
    $('c-nc').innerHTML = series(nc, { lo: 0, hi: 1, base: null, cls: 'ncb', yt: [[0, '0'], [0.5, '50%'], [1, '100%']],
      extra: (c, y) => `<line class="half" x1="${c.L}" x2="${c.R}" y1="${y(0.5).toFixed(1)}" y2="${y(0.5).toFixed(1)}"/>` });
    $('c-nc-t').innerHTML = `趋势型所占的比例<small>平均 ${pc(sum / nc.length)}，过半的日子 ${int(over)} 天</small>`;
    $('c-r').setAttribute('role', 'img'); $('c-nc').setAttribute('role', 'img');
    $('c-r').setAttribute('aria-label', `一万天的日回报，纵轴 −${m}% 到 +${m}%；超出 4 个标准差的有 ${last.s.t4} 天`);
    $('c-nc').setAttribute('aria-label', `一万天里趋势型的比例：平均 ${pc(sum / nc.length)}，过半的日子 ${over} 天`);
  }
  function drawHist() {
    const { r } = last, N = r.length, mu = M.stats.mean(r), sd = M.stats.sd(r);
    const m = Math.max(2, P.scaleFor(r)), log = S.hlog;
    const out = [false, true].map(n => {
      const W = n ? 340 : 640, H = n ? 200 : 230, L = n ? 40 : 50, R = W - 8, T = 10, B = H - 26, nb = n ? 40 : 64, w = 2 * m / nb;
      const cnt = new Array(nb).fill(0);
      for (const v of r) cnt[Math.min(nb - 1, Math.max(0, Math.floor((v + m) / w)))]++;
      const pdf = x => Math.exp(-0.5 * ((x - mu) / sd) ** 2) / (sd * Math.sqrt(2 * Math.PI)) * N * w;
      const ymax = Math.max(Math.max(...cnt), pdf(mu)) * 1.08, ylo = 0.5;
      const y = v => log ? B - (Math.log10(Math.max(v, ylo)) - Math.log10(ylo)) / (Math.log10(ymax * 1.6) - Math.log10(ylo)) * (B - T) : B - v / ymax * (B - T);
      const X = v => L + (v + m) / (2 * m) * (R - L);
      const g = [];
      const yt = log ? [1, 10, 100, 1000, 10000].filter(v => v < ymax * 1.6) : (() => { const st = ymax > 2000 ? 1000 : ymax > 800 ? 500 : ymax > 300 ? 200 : 100, a = []; for (let v = 0; v < ymax; v += st) a.push(v); return a; })();
      for (const v of yt) g.push(`<line class="gl" x1="${L}" x2="${R}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}"/><text class="ty" x="${L - 6}" y="${(y(v) + 4).toFixed(1)}" text-anchor="end">${int(v)}</text>`);
      const xs = m <= 4 ? 1 : m <= 8 ? 2 : 4;
      for (let v = -Math.floor(m / xs) * xs; v <= m; v += xs) g.push(`<text class="tx" x="${X(v).toFixed(1)}" y="${B + 16}" text-anchor="middle">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}%</text>`);
      let bars = '';
      for (let b = 0; b < nb; b++) if (cnt[b] > 0) { const x0 = X(-m + b * w), x1 = X(-m + (b + 1) * w), y0 = y(cnt[b]); bars += `M${(x0 + 0.5).toFixed(1)} ${B}V${y0.toFixed(1)}H${(x1 - 0.5).toFixed(1)}V${B}Z`; }
      g.push(`<path class="hbar" d="${bars}"/>`);
      let d = '';
      for (let i = 0; i <= 200; i++) { const x = -m + 2 * m * i / 200, v = pdf(x); if (log && v < ylo) { continue; } d += (d ? 'L' : 'M') + X(x).toFixed(1) + ' ' + y(v).toFixed(1); }
      g.push(`<path class="ncurve" d="${d}"/><line class="zl" x1="${L}" x2="${R}" y1="${B}" y2="${B}"/>`);
      return `<svg class="${n ? 'nw' : 'wd'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
    });
    $('c-h').innerHTML = out.join('');
    $('c-h').setAttribute('role', 'img');
    $('c-h').setAttribute('aria-label', `日回报的分布与同样标准差的正态分布对照：超额峰度 ${fmt(last.s.k)}；超出 3 个标准差的有 ${last.s.t3} 天，正态分布约 ${fmt(NORM(3), 1)} 天`);
  }
  function seg(id, attr, on) {
    $(id).addEventListener('click', e => {
      const b = e.target.closest('button[data-' + attr + ']'); if (!b) return;
      $(id).querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      on(b.dataset[attr]);
    });
  }
  seg('thr', 't', v => { S.thr = +v; if (last) drawDev(); });
  seg('hscale', 's', v => { S.hlog = v === 'log'; if (last) drawHist(); });

  /* ---------- 参数地图 ---------- */
  const AX = { x: 'an', y: 'sc' };
  let metric = 'k', mapGen = 0, mapT = 0, gridKey = '', fixKey = '', res = null, fres = null, axesKey = '';
  const optHTML = KEYS.map(k => `<option value="${k}">${SPEC[k].name} ${SPEC[k].sym}</option>`).join('');
  $('ax-x').innerHTML = optHTML; $('ax-y').innerHTML = optHTML;
  $('ax-x').value = AX.x; $('ax-y').value = AX.y;
  function axChange(which, other) {
    return e => {
      const v = e.target.value;
      if (v === AX[other]) { AX[other] = AX[which]; $('ax-' + other).value = AX[other]; }
      AX[which] = v; mapCheck(true);
    };
  }
  $('ax-x').addEventListener('change', axChange('x', 'y'));
  $('ax-y').addEventListener('change', axChange('y', 'x'));
  seg('metric', 'm', v => { metric = v; paintMap(); });

  const held = () => KEYS.filter(k => k !== AX.x && k !== AX.y);
  const gKey = () => AX.x + '|' + AX.y + '|' + held().map(k => S[k]).join(',');
  const fKey = () => ['phi', 'chi', 'sc'].map(k => S[k]).join(',');
  const pct0 = x => Math.round(x * 100) + '%';
  const xlab = k => SPEC[k].name + ' ' + SPEC[k].sym;

  function buildMap() {
    const xs = AXV[AX.x], ys = AXV[AX.y];
    $('map-xl').innerHTML = `<span class="wd">${xlab(AX.x)} →</span><span class="nw">${SPEC[AX.x].sym} →</span>`;
    const head = `<thead><tr><th scope="col"><span class="wd">${SPEC[AX.y].name} ↓</span><span class="nw">${SPEC[AX.y].sym} ↓</span></th>${xs.map(v => `<th scope="col">${fv(v)}</th>`).join('')}</tr></thead>`;
    const rows = ys.map((vy, i) => `<tr><th scope="row">${fv(vy)}${AX.y === 'sc' && near(vy, B0.sf) ? '<small>同基本面型</small>' : ''}</th>${xs.map((vx, j) => `<td role="gridcell" tabindex="-1" class="c pend" data-i="${i}" data-j="${j}" aria-selected="false"><span>··</span></td>`).join('')}</tr>`).join('');
    $('map-grid').innerHTML = head + '<tbody>' + rows + '</tbody>';
    $('map-grid').setAttribute('aria-label', `参数地图：横向是${xlab(AX.x)}，纵向是${xlab(AX.y)}`);
    $('map-fixed').innerHTML = `<thead><tr><th scope="col"><span class="wd">趋势型固定占</span><span class="nw">固定占</span></th>${M.MAP.FIXED.map(x => `<th scope="col">${pct0(x)}</th>`).join('')}</tr></thead><tbody><tr><th scope="row">比例固定</th>${M.MAP.FIXED.map((x, j) => `<td role="gridcell" tabindex="-1" class="c pend" data-f="${j}" aria-selected="false"><span>··</span></td>`).join('')}</tr></tbody>`;
    $('map-fixed').setAttribute('aria-label', '比例固定：不换组，趋势型的比例固定');
    const first = $('map-grid').querySelector('td.c'); if (first) first.tabIndex = 0;
    res = ys.map(() => xs.map(() => null)); fres = M.MAP.FIXED.map(() => null);
  }
  function cellLabel(td) {
    if (td.dataset.f != null) return `比例固定，趋势型占 ${pct0(M.MAP.FIXED[+td.dataset.f])}`;
    return `${SPEC[AX.x].name} ${fv(AXV[AX.x][+td.dataset.j])}，${SPEC[AX.y].name} ${fv(AXV[AX.y][+td.dataset.i])}`;
  }
  function fillCell(td, c) {
    const cl = M.classify(c);
    td.dataset.k = c.k; td.dataset.a = c.a10; td.dataset.cl = cl;
    td.classList.remove('pend', 'yes', 'weak', 'no');
    td.classList.add(cl === '有' ? 'yes' : cl === '微弱' ? 'weak' : 'no');
    paintCell(td);
  }
  function paintCell(td) {
    if (td.dataset.k == null) return;
    const v = metric === 'k' ? +td.dataset.k : +td.dataset.a, h = P.heat(v / (metric === 'k' ? KMAX : AMAX));
    td.style.background = h.bg; td.classList.toggle('dk', h.dark);
    td.firstChild.textContent = fmt(v);
    const mark = td.classList.contains('cur') ? (td.dataset.near ? '，最接近当前参数' : '，当前参数') : '';
    td.setAttribute('aria-label', cellLabel(td) + '，' + (metric === 'k' ? '超额峰度 ' : '绝对回报滞后 10 天的自相关 ') + fmt(v) + '，' + CLT[td.dataset.cl] + (td.classList.contains('orig') ? '，原文参数' : '') + mark);
  }
  function paintMap() {
    document.querySelectorAll('#map-wrap td.c').forEach(paintCell);
    $('ramp-hi').textContent = (metric === 'k' ? KMAX : AMAX) + ' 以上';
  }
  $('ramp').style.background = 'linear-gradient(90deg,' + [0, 0.25, 0.5, 0.75, 1].map(t => P.heat(t).bg).join(',') + ')';

  /* 原文参数格与当前参数格的标记 */
  function marks() {
    const xs = AXV[AX.x], ys = AXV[AX.y];
    const heldOrig = held().every(k => near(S[k], B0[k]));
    document.querySelectorAll('#map-wrap td.c').forEach(td => { td.classList.remove('orig', 'cur'); delete td.dataset.near; });
    if (heldOrig) {
      const i = ys.findIndex(v => near(v, B0[AX.y])), j = xs.findIndex(v => near(v, B0[AX.x]));
      if (i >= 0 && j >= 0) $('map-grid').tBodies[0].rows[i].cells[j + 1].classList.add('orig');
    }
    const ni = (arr, v) => arr.reduce((b, a, i) => Math.abs(a - v) < Math.abs(arr[b] - v) ? i : b, 0);
    let td, exact;
    if (S.fixed) { const j = ni(M.MAP.FIXED, S.share); td = $('map-fixed').tBodies[0].rows[0].cells[j + 1]; exact = near(M.MAP.FIXED[j], S.share); }
    else { const i = ni(ys, S[AX.y]), j = ni(xs, S[AX.x]); td = $('map-grid').tBodies[0].rows[i].cells[j + 1]; exact = near(ys[i], S[AX.y]) && near(xs[j], S[AX.x]); }
    td.classList.add('cur'); if (!exact) td.dataset.near = '1';
    paintMap();
    const hl = held().filter(k => !(S.fixed && SWITCH.includes(k)));
    const heldTxt = hl.map(k => `${SPEC[k].name} ${fv(S[k])}`).join('、');
    $('map-note').textContent = `每格是种子 1 到 5 的平均；有 / 微弱 / 无 的划分是 S07-05 的教学约定。除横轴、纵轴两项外，其余参数取你在上面设的值：${heldTxt}${heldOrig ? '（都是原文参数）' : ''}。上面的格子都允许换组；最下面一行是比例固定，不换组` +
      (exact ? '' : '。当前参数不在格点上，标出的是最接近的一格');
  }

  function mapCheck(axesChanged) {
    const gk = gKey(), fk = fKey();
    const needG = gk !== gridKey || axesChanged, needF = fk !== fixKey;
    if (!needG && !needF) { if (res) marks(); return; }
    mapGen++;
    if (axesChanged || AX.x + AX.y !== axesKey) { buildMap(); axesKey = AX.x + AX.y; }
    if (needG) gridKey = ''; if (needF) fixKey = '';
    document.querySelectorAll(needG ? '#map-grid td.c' : '#map-fixed td.c').forEach(td => td.classList.add('stale'));
    if (needG && needF) document.querySelectorAll('#map-fixed td.c').forEach(td => td.classList.add('stale'));
    $('map').dataset.state = 'busy';
    $('map-prog').hidden = false; $('map-bar').value = 0; $('map-pt').textContent = '参数变了，地图等你停手后重算';
    marks();
    clearTimeout(mapT);
    mapT = setTimeout(() => computeMap(gk, fk, needG, needF), 350);
  }
  async function computeMap(gk, fk, needG, needF) {
    const gen = ++mapGen, xs = AXV[AX.x], ys = AXV[AX.y], base = pick(S);
    const jobs = [];
    if (needG) ys.forEach((vy, i) => xs.forEach((vx, j) => jobs.push(() => {
      const c = M.cell(M.params(Object.assign({}, base, { [AX.x]: vx, [AX.y]: vy })));
      res[i][j] = c; const td = $('map-grid').tBodies[0].rows[i].cells[j + 1]; td.classList.remove('stale'); fillCell(td, c);
    })));
    if (needF) M.MAP.FIXED.forEach((x, j) => jobs.push(() => {
      const c = M.cell(M.params(Object.assign({}, base, { fixedNc: x })));
      fres[j] = c; const td = $('map-fixed').tBodies[0].rows[0].cells[j + 1]; td.classList.remove('stale'); fillCell(td, c);
    }));
    const ok = await chunked(jobs.length, i => jobs[i](), gen, g => g === mapGen,
      (i, n) => { $('map-bar').value = i / n; $('map-pt').textContent = `正在算 ${i} / ${n} 格，每格 5 个种子`; });
    if (!ok) return;
    if (needG) gridKey = gk; if (needF) fixKey = fk;
    $('map-prog').hidden = true; $('map').dataset.state = 'done';
    marks(); mapTables();
    const all = [...res.flat(), ...fres].map(M.classify);
    const n = t => all.filter(x => x === t).length;
    $('map-live').textContent = `参数地图算好了：${all.length} 格里，两样都有 ${n('有')} 格，微弱 ${n('微弱')} 格，两样都没有 ${n('无')} 格`;
  }
  function mapTables() {
    const xs = AXV[AX.x], ys = AXV[AX.y];
    const head = `<thead><tr><th>${SPEC[AX.y].name} ＼ ${SPEC[AX.x].name}</th>${xs.map(v => `<th>${fv(v)}</th>`).join('')}</tr></thead>`;
    const tb = (cap, f) => `<table class="bs"><caption>${cap}</caption>${head}<tbody>${ys.map((vy, i) => `<tr><th scope="row">${fv(vy)}</th>${xs.map((vx, j) => `<td class="n">${f(res[i][j])}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
    $('map-tbls').innerHTML = tb('超额峰度（种子 1 到 5 平均）', c => fmt(c.k)) + tb('绝对回报滞后 10 天的自相关（种子 1 到 5 平均）', c => fmt(c.a10)) + tb('分类（S07-05 的教学约定）', c => M.classify(c)) +
      `<table class="bs"><caption>比例固定（不换组）</caption><thead><tr><th>趋势型固定占</th><th>超额峰度</th><th>滞后 10 天的自相关</th><th>分类</th></tr></thead><tbody>${M.MAP.FIXED.map((x, j) => `<tr><td>${pct0(x)}</td><td class="n">${fmt(fres[j].k)}</td><td class="n">${fmt(fres[j].a10)}</td><td>${M.classify(fres[j])}</td></tr>`).join('')}</tbody></table>`;
  }

  /* 点格子（或回车、空格）：把这一组参数载入上面的一次运行 */
  function load(td) {
    if (td.classList.contains('pend')) return;
    document.querySelectorAll('#map-wrap td.sel').forEach(x => { x.classList.remove('sel'); x.setAttribute('aria-selected', 'false'); });
    td.classList.add('sel'); td.setAttribute('aria-selected', 'true');
    if (td.dataset.f != null) { S.fixed = true; S.share = M.MAP.FIXED[+td.dataset.f]; }
    else { S.fixed = false; S[AX.x] = AXV[AX.x][+td.dataset.j]; S[AX.y] = AXV[AX.y][+td.dataset.i]; }
    $('map-live').textContent = '已载入：' + cellLabel(td) + '。上面的一次运行已经换成这组参数';
    $('map-msg').innerHTML = `已载入 <b>${cellLabel(td)}</b> <a href="#run">看这一次运行 ↑</a>`;
    $('map-msg').hidden = false;
    changed();
  }
  const msg = document.createElement('p'); msg.id = 'map-msg'; msg.className = 'lx-msg'; msg.hidden = true; $('map-note').before(msg);
  $('map-wrap').addEventListener('click', e => { const td = e.target.closest('td.c'); if (td) { focusCell(td); load(td); } });
  function focusCell(td) { document.querySelectorAll('#map-wrap td.c').forEach(x => x.tabIndex = -1); td.tabIndex = 0; td.focus(); }
  $('map-wrap').addEventListener('keydown', e => {
    const td = e.target.closest && e.target.closest('td.c'); if (!td) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); load(td); return; }
    const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key]; if (!d) return;
    e.preventDefault();
    const G = $('map-grid'), F = $('map-fixed'), g = td.closest('table'), tr = td.parentElement;
    const r = [...g.tBodies[0].rows].indexOf(tr), c = [...tr.querySelectorAll('td.c')].indexOf(td);
    let nt = null;
    if (d[0] === 0) nt = tr.querySelectorAll('td.c')[c + d[1]];
    else if (g === G) { const nr = G.tBodies[0].rows[r + d[0]]; nt = nr ? nr.querySelectorAll('td.c')[c] : (d[0] > 0 ? F.tBodies[0].rows[0].querySelectorAll('td.c')[Math.min(c, 4)] : null); }
    else if (d[0] < 0) { const rows = G.tBodies[0].rows; const cs = rows[rows.length - 1].querySelectorAll('td.c'); nt = cs[Math.min(c, cs.length - 1)]; }
    if (nt) focusCell(nt);
  });

  /* ---------- 换 100 个种子 ---------- */
  let seedGen = 0, seedsFor = '';
  const pKey = () => JSON.stringify(cur());
  function seedsStale() {
    if ($('seeds').dataset.state === 'idle' || pKey() === seedsFor) return;
    seedGen++;
    $('seeds').dataset.state = 'idle';
    $('seeds-prog').hidden = true; $('seeds-out').hidden = true;
    $('seeds-go').textContent = '参数改了：用当前参数重新跑种子 1 到 100';
  }
  $('seeds-go').addEventListener('click', async () => {
    const gen = ++seedGen, Pc = cur(), desc = describe().replace(/，随机种子 \d+$/, ''), orig = isOrig();
    const out = [];
    seedsFor = pKey();
    $('seeds').dataset.state = 'busy'; $('seeds-out').hidden = true; $('seeds-prog').hidden = false;
    $('seeds-go').disabled = true;
    const ok = await chunked(100, i => { const s = M.summary(M.simulate(Pc, { seed: i + 1 }).r); out.push({ seed: i + 1, k: s.k, a10: s.a[10], cl: M.classify(s) }); }, gen, g => g === seedGen,
      (i, n) => { $('seeds-bar').value = i; $('seeds-pt').textContent = `已算 ${i} / ${n} 个种子`; });
    $('seeds-go').disabled = false;
    if (!ok) return;
    $('seeds-prog').hidden = true; $('seeds-go').textContent = '再跑一遍';
    const ks = out.map(o => o.k).sort((a, b) => a - b), med = (ks[49] + ks[50]) / 2;
    const n = t => out.filter(o => o.cl === t).length;
    $('seeds-now').innerHTML = `<b>${desc}</b>，种子 1 到 100 各跑一次`;
    $('seeds-st').innerHTML = `<div class="k"><dt>超额峰度的范围</dt><dd data-v="range" data-lo="${ks[0]}" data-hi="${ks[99]}">${fmt(ks[0])} 到 ${fmt(ks[99])}</dd></div>
      <div><dt>中位数</dt><dd data-v="med" data-raw="${med}">${fmt(med)}</dd></div>
      <div><dt>两样都有</dt><dd data-v="yes" data-raw="${n('有')}">${n('有')} 次</dd></div>
      <div><dt>微弱</dt><dd data-v="weak" data-raw="${n('微弱')}">${n('微弱')} 次</dd></div>
      <div><dt>两样都没有</dt><dd data-v="no" data-raw="${n('无')}">${n('无')} 次</dd></div>` +
      (orig ? `<div class="ref"><dt>对照 S07-05 课文</dt><dd>1.20 到 2.53，中位数约 1.80，98 次两样都有</dd></div>` : '');
    $('c-s').innerHTML = strip(out, med);
    $('c-s').setAttribute('role', 'img');
    $('c-s').setAttribute('aria-label', `一百次运行的超额峰度，从 ${fmt(ks[0])} 到 ${fmt(ks[99])}，中位数 ${fmt(med)}`);
    $('seeds-tbl').innerHTML = `<table class="bs"><thead><tr><th>种子</th><th>超额峰度</th><th>滞后 10 天的自相关</th><th>分类</th></tr></thead><tbody>${out.map(o => `<tr><td class="n">${o.seed}</td><td class="n">${fmt(o.k)}</td><td class="n">${fmt(o.a10)}</td><td>${CLT[o.cl]}</td></tr>`).join('')}</tbody></table>`;
    $('seeds-out').hidden = false; $('seeds').dataset.state = 'done';
    $('seeds-live').textContent = `一百个种子算好了：超额峰度 ${fmt(ks[0])} 到 ${fmt(ks[99])}，中位数 ${fmt(med)}；两样都有 ${n('有')} 次，微弱 ${n('微弱')} 次，两样都没有 ${n('无')} 次`;
  });
  /* 一百个点的分布：按数值排开，挤在一起的往上叠 */
  function strip(out, med) {
    const ks = out.map(o => o.k);
    let lo = Math.min(0, ...ks), hi = Math.max(0.5, ...ks);
    const span = hi - lo, st = span > 6 ? 2 : span > 3 ? 1 : span > 1.2 ? 0.5 : span > 0.5 ? 0.2 : 0.1;
    lo = Math.floor(lo / st) * st; hi = Math.ceil(hi / st) * st;
    return [false, true].map(n => {
      const W = n ? 340 : 640, L = 14, R = W - 14, rad = n ? 3.6 : 4.2;
      const X = v => L + (v - lo) / (hi - lo) * (R - L);
      const rows = [];
      const pts = out.slice().sort((a, b) => a.k - b.k).map(o => {
        const x = X(o.k); let row = rows.findIndex(e => x - e >= 2 * rad + 0.6);
        if (row < 0) { rows.push(x); row = rows.length - 1; } else rows[row] = x;
        return { o, x, row };
      });
      const T = 8, base = T + rows.length * (2 * rad + 1) + 4, H = base + 34;
      const g = [];
      for (let v = lo; v <= hi + 1e-9; v += st) g.push(`<line class="gl" x1="${X(v).toFixed(1)}" x2="${X(v).toFixed(1)}" y1="${T}" y2="${base}"/><text class="tx" x="${X(v).toFixed(1)}" y="${base + 16}" text-anchor="middle">${fmt(v, st < 0.5 ? 1 : st < 1 ? 1 : 0)}</text>`);
      if (lo < 0.5 && hi > 0.5) g.push(`<line class="thr" x1="${X(0.5).toFixed(1)}" x2="${X(0.5).toFixed(1)}" y1="${T}" y2="${base}"/>`);
      g.push(`<line class="med" x1="${X(med).toFixed(1)}" x2="${X(med).toFixed(1)}" y1="${T - 4}" y2="${base}"/>`);
      for (const { o, x, row } of pts) {
        const y = base - rad - 2 - row * (2 * rad + 1);
        g.push(o.cl === '无' ? `<rect class="sd no" x="${(x - rad + 0.6).toFixed(1)}" y="${(y - rad + 0.6).toFixed(1)}" width="${(2 * rad - 1.2).toFixed(1)}" height="${(2 * rad - 1.2).toFixed(1)}"/>` : `<circle class="sd ${o.cl === '有' ? 'yes' : 'weak'}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rad - 0.6}"/>`);
      }
      g.push(`<text class="ax" x="${R}" y="${base + 30}" text-anchor="end">超额峰度 →</text>`);
      return `<svg class="${n ? 'nw' : 'wd'}" viewBox="0 0 ${W} ${H}" aria-hidden="true">${g.join('')}</svg>`;
    }).join('');
  }

  /* ---------- 开始：默认只算一次运行；参数地图在之后分批算，不挡住页面 ---------- */
  syncUI();
  run();
  mapCheck(true);
})();
