/* S10-04 的图。数字与事件在 data.js；不自动播放。小题与分步控件在 steps.js。
 * 图 1：四条泳道的时间轴。点事件点看说明与出处；点泳道名只看这一条，再点恢复；
 *        Tab 进入后左右方向键在事件之间移动，Enter 打开说明，Esc 关闭；「重来」回到初始
 * 图 2：一家券商的早晨，五步 */
(function () {
  'use strict';
  const D = window.S1004Data;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：四条线上的三个星期 ---------- */
  (function () {
    const fig = $('fig1'); if (!fig) return;
    const say = $('fig1-say'), idle = say.innerHTML;
    const btns = [...fig.querySelectorAll('.tl-e')];
    const byI = i => btns.find(b => +b.dataset.i === i);
    const lanes = [...fig.querySelectorAll('.tl-lb')];
    const after = fig.querySelector('.tl-after');
    let lane = null, cur = null, focusI = D.ORDER[0];

    const visible = () => D.ORDER.filter(i => lane === null || D.EVENTS[i].l === lane);
    function rove(i) {
      focusI = i;
      btns.forEach(b => b.tabIndex = +b.dataset.i === i ? 0 : -1);
    }
    function open(i) {
      const e = D.EVENTS[i];
      cur = i;
      btns.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.i === i)));
      say.classList.add('on');
      say.innerHTML = `<p class="tl-h"><b>${e.when}</b><span class="tl-lane l${e.l}">${D.LANES[e.l]}</span></p><p class="tl-x">${e.text}</p><p class="tl-src">出处：${e.src}</p>`;
      rove(i);
    }
    function close() {
      cur = null;
      btns.forEach(b => b.setAttribute('aria-pressed', 'false'));
      say.classList.remove('on');
      say.innerHTML = idle;
    }
    function setLane(l) {
      lane = l;
      lanes.forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.l === l)));
      if (l === null) delete fig.dataset.lane; else fig.dataset.lane = String(l);
      btns.forEach(b => b.disabled = l !== null && +b.dataset.l !== l);
      const v = visible();
      if (!v.includes(focusI)) rove(v[0]);
      if (cur !== null && !v.includes(cur)) close();
    }
    btns.forEach(b => {
      b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => { const i = +b.dataset.i; if (cur === i) close(); else open(i); });
      b.addEventListener('keydown', ev => {
        const v = visible(), k = v.indexOf(+b.dataset.i);
        let to = null;
        if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') to = v[Math.min(v.length - 1, k + 1)];
        else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') to = v[Math.max(0, k - 1)];
        else if (ev.key === 'Home') to = v[0];
        else if (ev.key === 'End') to = v[v.length - 1];
        else if (ev.key === 'Escape') { if (cur !== null) { close(); ev.preventDefault(); } return; }
        if (to === null || to === undefined) return;
        ev.preventDefault();
        rove(to); byI(to).focus();
        if (cur !== null) open(to);
      });
    });
    lanes.forEach(b => b.addEventListener('click', () => { const l = +b.dataset.l; setLane(lane === l ? null : l); }));
    fig.querySelector('.pf-ctrl [data-a=again]').addEventListener('click', () => { setLane(null); close(); rove(D.ORDER[0]); after.open = false; });
    rove(D.ORDER[0]);
    const st = s => { if (s) after.open = true; };
    st(isStatic()); onMode(st);
    tables(fig);
  })();

  /* ---------- 图 2：一家券商的早晨 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const M = D.MORNING;
    const pc = v => (v / D.SCALE * 100).toFixed(2) + '%';
    const NAME = { v: '波动部分', e: '超额资本附加费', o: '其余部分', b: '不含附加费', n: '缴款要求' };
    const steps = M.map(s => ({ label: s.when + '　' + s.label, what: s.what, why: s.why, learn: s.learn }));
    function render(i, st) {
      const s = M[st ? M.length - 1 : i];
      $('fig2-time').textContent = s.time;
      $('fig2-when').textContent = s.date + ' · ' + s.label;
      // 要求
      let x = 0;
      const segs = s.req.map(([k, v]) => {
        const h = `<i class="f2-sg ${k}" style="left:${pc(x)};width:${pc(v)}"><span>${v >= 5 ? D.r1(v) : ''}</span></i>`;
        x += v; return h;
      }).join('');
      const ghost = s.ghost ? `<i class="f2-gh" style="width:${pc(s.ghost)}"><span>前一天早上约 ${s.ghost} 亿</span></i>` : '';
      $('fig2-req').innerHTML = ghost + segs;
      $('fig2-rt').textContent = s.reqTxt;
      // 已押
      const row = $('fig2-deprow');
      row.hidden = s.dep === null;
      if (s.dep !== null) {
        let h = `<i class="f2-sg d" style="left:0;width:${pc(s.dep)}"><span>${D.r1(s.dep)}</span></i>`;
        if (s.wire) h += `<i class="f2-sg w" style="left:${pc(s.dep)};width:${pc(s.wire)}"><span>${D.r1(s.wire)}</span></i>`;
        if (s.showGap) {
          h += `<i class="f2-gp" style="left:${pc(s.dep)};width:${pc(s.gapV)}"><span>${s.gapV >= 12 ? s.gapTxt : ''}</span></i>`;
        }
        $('fig2-dep').innerHTML = h;
        $('fig2-dt').textContent = s.depTxt + (s.gapTxt ? ' · ' + s.gapTxt : '');
      }
      // 要求的右端，竖虚线贯穿两行
      const mk = $('fig2-mk');
      const end = s.req.reduce((a, r) => a + r[1], 0);
      mk.hidden = s.dep === null;
      mk.style.setProperty('--x', pc(end));
      // 图例：只列这一步出现的部分
      const keys = s.req.map(([k, v]) => [k, NAME[k], v]);
      if (s.dep !== null) keys.push(['d', '已押', s.dep]);
      if (s.wire) keys.push(['w', '电汇', s.wire]);
      $('fig2-key').innerHTML = keys.map(([k, n, v]) => `<li class="${k}"><i></i>${n} 约 ${D.r1(v)}</li>`).join('') + (s.showGap ? `<li class="g"><i></i>${s.gapTxt}</li>` : '');
      $('fig2-src').textContent = '出处：' + s.src;
    }
    stepper(fig, { steps, render });
    tables(fig);
  })();
})();
