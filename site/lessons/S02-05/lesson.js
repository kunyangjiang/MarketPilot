/* S02-05 的图。数字在 data.js；不自动播放。
 * 图 1（两处）：分步图，融资买入 5 步、卖空 6 步，可切换；图 2：价格滑块计算追缴线 */
(function () {
  'use strict';
  const D = window.S0205Data, usd = D.usd;
  const { stepper, isStatic, onMode } = window.LessonSteps;
  const $ = id => document.getElementById(id);

  /* 减少动态效果或打印时，把表格视图一并展开 */
  function tables(fig) {
    const d = fig.querySelector('details.tbl'); if (!d) return;
    const st = s => { if (s) d.open = true; };
    st(isStatic()); onMode(st);
  }

  /* ---------- 图 1：钱和股票在哪里 ---------- */
  // 每一步：账户的几行（hl = 这一步变化的行）、三个方框的说明、这一步的流向（money 实线 / stock 虚线 / maybe 淡色虚线 / order 指令）
  const eq0 = D.cost - D.loan, sEq = D.credit - D.proceeds, cash5 = D.credit - D.fee - D.pil;
  const pct = Math.round(eq0 / D.cost * 100);
  const M = {
    acct: '小林的账户', sub: '保证金账户 · 推演', mkt: '市场上的卖方', lndOff: true,
    steps: [
      { label: '自己的钱', what: `小林的保证金账户里有 ${usd(D.own)}。`, why: `按 ${D.IM * 100}% 的初始保证金，买 ${usd(D.cost)} 的股票，自己至少要出 ${usd(D.own)}。`, learn: '保证金是自己出的那部分，不是借来的钱。',
        rows: [['钱', usd(D.own), 1], ['股票', '0'], ['欠券商', '0'], ['权益', usd(D.own)]],
        brk: '开保证金账户的券商', mkt: `有 ${D.N} 股要卖，每股 $${D.P0}`, lnd: '这一模式下不参与', flows: [] },
      { label: '向券商借钱', what: `券商借给他 ${usd(D.loan)}，账户里另起一行「欠券商 ${usd(D.loan)}」。`, why: '这笔借款叫借方余额，要付利息，利率由券商自己定。', learn: '欠款是一个固定的数，不跟着股价变。',
        rows: [['钱', usd(D.cost), 1], ['股票', '0'], ['欠券商', usd(D.loan), 1, 'owe'], ['权益', usd(eq0)]],
        brk: `借出 ${usd(D.loan)}`, mkt: `有 ${D.N} 股要卖，每股 $${D.P0}`, lnd: '这一模式下不参与',
        flows: [['money', '券商', '小林的账户', usd(D.loan), '借款']], on: ['brk', 'acct'] },
      { label: '买入', what: `${usd(D.cost)} 付给卖方，${D.N} 股在下一个营业日交收进账户。`, why: `${D.N} 股 × $${D.P0} = ${usd(D.cost)}：一半是自己的钱，一半是借来的。`, learn: '账户里现在是股票，不是现金。',
        rows: [['钱', '0', 1], ['股票', `${D.N} 股（${usd(D.cost)}）`, 1], ['欠券商', usd(D.loan), 0, 'owe'], ['权益', usd(eq0)]],
        brk: `借出 ${usd(D.loan)}`, mkt: `卖出 ${D.N} 股，收到 ${usd(D.cost)}`, lnd: '这一模式下不参与',
        flows: [['money', '小林的账户', '卖方', usd(D.cost), '付款'], ['stock', '卖方', '小林的账户', `${D.N} 股`, '下一个营业日交收']], on: ['acct', 'mkt'] },
      { label: '股票作抵押', what: `${D.N} 股以街名记在券商处，作为借款的抵押。`, why: '借的是钱，押的是股票；在规则和保证金协议允许的范围内，券商可以把这些股票借出去。', learn: '卖空者借来的股票，有一部分就是这样来的。',
        rows: [['钱', '0'], ['股票', `${D.N} 股（${usd(D.cost)}）`, 1], ['欠券商', usd(D.loan), 0, 'owe'], ['权益', usd(eq0)]],
        brk: `${D.N} 股以街名记在这里，作借款的抵押`, mkt: `卖出 ${D.N} 股，收到 ${usd(D.cost)}`, lnd: '这一模式下不参与',
        flows: [['maybe', '券商', '其他借券人', `${D.N} 股`, '在规则和协议允许的范围内，可能被借出']], on: ['brk'] },
      { label: '一览', what: `市值 ${usd(D.cost)}，欠款 ${usd(D.loan)}，权益 ${usd(eq0)}，占市值的 ${pct}%。`, why: `权益 = 股票市值 − 借方余额；借 ${D.DAYS} 天，利息约 ${usd(D.interest)}。`, learn: '股价的涨跌全部落在权益上：自己出一半，股价每变动 1%，权益变动约 2%。',
        rows: [['钱', '0'], ['股票', `${D.N} 股（${usd(D.cost)}）`], ['欠券商', usd(D.loan), 0, 'owe'], ['权益', `${usd(eq0)}（${pct}%）`, 1], [`${D.DAYS} 天利息`, usd(D.interest), 1]],
        brk: `${D.N} 股作抵押；借出 ${usd(D.loan)}`, mkt: `卖出 ${D.N} 股，收到 ${usd(D.cost)}`, lnd: '这一模式下不参与', flows: [], on: ['acct'] }
    ]
  };
  const S = {
    acct: '周岚的账户', sub: '保证金账户', mkt: '市场上的买方', lndOff: false,
    steps: [
      { label: '标明卖空，确认可借', what: `周岚下单「卖空 ${D.SN} 股」，券商确认可借。`, why: '确认可借只要求有合理理由相信能借到，并不要求已经借到。', learn: `这时那 ${D.SN} 股很可能还没有借进来。`,
        rows: [['现金', '0'], ['欠股票', '0']],
        brk: '✓ 确认可借：有合理理由相信能借到', mkt: `愿意以 $${D.P0} 买 ${D.SN} 股`, lnd: '还没有动',
        flows: [['order', '周岚', '券商', `卖空 ${D.SN} 股`, '卖单标明「卖空」']], on: ['acct', 'brk'] },
      { label: '卖出', what: `卖空单和普通卖单一样成交：买方付 ${usd(D.proceeds)}。`, why: '这笔钱是卖空所得，要锁在账户里，作为「欠股票」的抵押。', learn: `账户里多了 ${usd(D.proceeds)}，也多了一行「欠 ${D.SN} 股」。`,
        rows: [['现金', `${usd(D.proceeds)}（锁住）`, 1], ['欠股票', `${D.SN} 股`, 1, 'owe']],
        brk: '下单时还不要求已经借到', mkt: `付出 ${usd(D.proceeds)}，等着收 ${D.SN} 股`, lnd: '还没有动',
        flows: [['money', '买方', '周岚的账户', usd(D.proceeds), '卖空所得，锁在账户里']], on: ['acct', 'mkt'] },
      { label: '结算日交付', what: `结算日，券商从出借方借来 ${D.SN} 股，交给买方。`, why: '股票到结算日必须交出；交不出就是交收失败，要在规定时间内了结。', learn: '买方成了登记的股东；出借方暂时没了投票权。',
        rows: [['现金', `${usd(D.proceeds)}（锁住）`], ['欠股票', `${D.SN} 股`, 0, 'owe']],
        brk: `借入 ${D.SN} 股，转交买方`, mkt: `收到 ${D.SN} 股：登记的股东，可以投票，也收公司的股息`, lnd: `借出 ${D.SN} 股，投票权暂时不在手上`,
        flows: [['stock', '出借方', '券商', `${D.SN} 股`, '借入'], ['stock', '券商', '买方', `${D.SN} 股`, '结算日交付']], on: ['lnd', 'brk', 'mkt'] },
      { label: '另交保证金', what: `周岚另交 ${usd(D.deposit)}，账户里共有 ${usd(D.credit)} 现金，叫贷方余额。`, why: `Regulation T 要求卖空账户有市值的 ${D.SHORT_REQ * 100}%：100% 是卖空所得，另外 ${D.SHORT_REQ * 100 - 100}% 自己交。`, learn: `权益 = ${usd(D.credit)} − 空头市值 ${usd(D.proceeds)} = ${usd(sEq)}，正好是她自己交的钱。`,
        rows: [['现金', `${usd(D.credit)}`, 1], ['欠股票', `${D.SN} 股（${usd(D.proceeds)}）`, 0, 'owe'], ['权益', usd(sEq), 1]],
        brk: `按每天的市价重新计算这笔账`, mkt: `持有 ${D.SN} 股`, lnd: `借出 ${D.SN} 股，投票权暂时不在手上`,
        flows: [['money', '周岚自己的钱', '周岚的账户', usd(D.deposit), '另交 50%']], on: ['acct'] },
      { label: `持有 ${D.DAYS} 天`, what: `借券费 ${usd(D.fee)} 付给出借方；公司把 ${usd(D.pil)} 股息付给买方，周岚另付 ${usd(D.pil)} 股息替代款给出借方。`, why: '出借方仍然享有这只股票的经济利益，它的股息由卖空者补上。', learn: `账户里的现金降到 ${usd(cash5)}。`,
        rows: [['现金', usd(cash5), 1], ['欠股票', `${D.SN} 股`, 0, 'owe']],
        brk: '借券费按和券商签的合同算', mkt: `收到公司的股息 ${usd(D.pil)}`, lnd: `收到借券费 ${usd(D.fee)} 和股息替代款 ${usd(D.pil)}`,
        flows: [['money', '周岚的账户', '出借方', usd(D.fee), `借券费（年费率 ${D.FEE * 100}%）`], ['money', '北岭电池（公司）', '买方', usd(D.pil), `股息，每股 $${D.DIV}`], ['money', '周岚的账户', '出借方', usd(D.pil), '股息替代款']], on: ['acct', 'lnd', 'mkt'] },
      { label: '买回并归还', what: `股价跌到 $${D.COVER_AT}，周岚花 ${usd(D.coverCost)} 买回 ${D.SN} 股，还给出借方。`, why: `卖出得 ${usd(D.proceeds)}，买回花 ${usd(D.coverCost)}，毛利 ${usd(D.proceeds - D.coverCost)}；减去借券费和股息替代款，净赚 ${usd(D.net)}。`, learn: `账户剩 ${usd(D.endCash)}，比她自己交的 ${usd(D.deposit)} 多 ${usd(D.net)}。`,
        rows: [['现金', usd(D.endCash), 1], ['欠股票', '0', 1], ['比投入多', usd(D.net), 1]],
        brk: '这笔卖空结束', mkt: `另一位卖方：卖出 ${D.SN} 股，收到 ${usd(D.coverCost)}`, lnd: `收回 ${D.SN} 股，投票权回到手上`,
        flows: [['money', '周岚的账户', '另一位卖方', usd(D.coverCost), '回补'], ['stock', '另一位卖方', '周岚的账户', `${D.SN} 股`, '买回'], ['stock', '周岚的账户', '出借方', `${D.SN} 股`, '归还']], on: ['acct', 'mkt', 'lnd'] }
    ]
  };
  const MODES = { margin: M, short: S };
  const KIND = { margin: '推演 · 虚构的数字', short: '虚构的数字' }, TITLE = { margin: '融资买入', short: '卖空' };
  const FK = { money: '钱', stock: '股票', maybe: '股票', order: '指令' };

  function fig1(el) {
    if (!el) return;
    const stage = el.querySelector('.pf-stage');
    const bx = k => stage.querySelector('[data-b=' + k + ']');
    let cur = el.dataset.mode;
    const runs = {};
    function draw(m, i) {
      const md = MODES[m], s = md.steps[i];
      el.dataset.m = m;
      bx('acct').querySelector('.bx-n').textContent = md.acct;
      bx('acct').querySelector('.bx-s').textContent = md.sub;
      bx('mkt').querySelector('.bx-n').textContent = m === 'short' && i === 5 ? '市场上的另一位卖方' : md.mkt;
      bx('acct').querySelector('.bx-l').innerHTML = s.rows.map(r => '<div class="' + (r[2] ? 'hl' : '') + (r[3] ? ' ' + r[3] : '') + '"><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>').join('');
      ['brk', 'mkt', 'lnd'].forEach(k => { bx(k).querySelector('.bx-t').textContent = s[k]; });
      bx('lnd').classList.toggle('off', md.lndOff);
      ['acct', 'brk', 'mkt', 'lnd'].forEach(k => bx(k).classList.toggle('cur', (s.on || []).includes(k)));
      stage.querySelector('.f1-flows').innerHTML = s.flows.length ? s.flows.map(f =>
        '<li class="fl ' + f[0] + '"><span class="fr">' + f[1] + '</span><span class="ar"><em>' + FK[f[0]] + ' ' + f[3] + '</em></span><span class="to">' + f[2] + '</span><small>' + f[4] + '</small></li>').join('')
        : '<li class="fl none">这一步没有钱或股票移动</li>';
    }
    ['margin', 'short'].forEach(m => {
      const box = el.querySelector('.f1-run[data-m=' + m + ']');
      runs[m] = stepper(box, {
        steps: MODES[m].steps,
        render(i, st) { if (m === cur) draw(m, st ? MODES[m].steps.length - 1 : i); }
      });
    });
    function pick(m) {
      cur = m;
      el.querySelectorAll('button[data-m]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === m)));
      el.querySelectorAll('.f1-run').forEach(b => b.classList.toggle('idle', b.dataset.m !== m));
      el.querySelector('.f1-tm').textContent = TITLE[m];
      el.querySelector('.f1-kind').textContent = KIND[m];
      runs[m].apply();
    }
    el.querySelectorAll('button[data-m]').forEach(b => b.addEventListener('click', () => pick(b.dataset.m)));
    pick(cur);
    tables(el);
  }
  fig1($('fig1'));
  fig1($('fig1b'));

  /* ---------- 图 2：价格线 ---------- */
  (function () {
    const fig = $('fig2'); if (!fig) return;
    const rng = $('fig2-p'), m30 = $('fig2-m30'), fee = $('fig2-fee');
    let mode = 'margin';
    const f2 = v => '$' + v.toFixed(2);
    const calc = p => mode === 'margin' ? D.margin(p, m30.checked ? D.MM[1] : D.MM[0]) : D.short(p, fee.checked);

    /* 价格轴：由追缴线、权益归零价和起点直接算出位置。宽屏画端点，窄屏只留三个刻度标签 */
    function axis(svg, W, narrow, p, r) {
      const L = narrow ? 14 : 26, R = W - L, Y = 50;
      const x = v => L + (v - D.MIN) / (D.MAX - D.MIN) * (R - L), f = v => x(v).toFixed(1);
      const g = [];
      // 追缴区与权益为负的区间
      const [c0, c1] = mode === 'margin' ? [r.zero, r.line] : [r.line, r.zero];
      const [n0, n1] = mode === 'margin' ? [D.MIN, r.zero] : [r.zero, D.MAX];
      g.push(`<rect class="zc" x="${f(c0)}" y="${Y - 12}" width="${(x(c1) - x(c0)).toFixed(1)}" height="24"/>`);
      g.push(`<rect class="zn" x="${f(n0)}" y="${Y - 12}" width="${(x(n1) - x(n0)).toFixed(1)}" height="24"/>`);
      g.push(`<line class="ax" x1="${L}" x2="${R}" y1="${Y}" y2="${Y}"/>`);
      if (!narrow) {
        g.push(`<text class="lt end" x="${L}" y="${Y + 30}" text-anchor="start">$${D.MIN}</text><text class="lt end" x="${R}" y="${Y + 30}" text-anchor="end">$${D.MAX}</text>`);
      }
      const zl = narrow ? '归零 ' : '权益归零 ', cl = narrow ? '追缴 ' : '追缴线 ';
      g.push(`<line class="tk st" x1="${f(D.P0)}" x2="${f(D.P0)}" y1="${Y - 14}" y2="${Y + 14}"/><text class="lt" x="${f(D.P0)}" y="${Y + 30}" text-anchor="middle">起点 $${D.P0}</text>`);
      g.push(`<line class="tk ln" x1="${f(r.line)}" x2="${f(r.line)}" y1="${Y - 20}" y2="${Y + 14}"/><text class="lt ln" x="${f(r.line)}" y="${Y - 26}" text-anchor="middle">${cl}${f2(r.line)}</text>`);
      g.push(`<line class="tk zr" x1="${f(r.zero)}" x2="${f(r.zero)}" y1="${Y - 14}" y2="${Y + 14}"/><text class="lt zr" x="${f(r.zero)}" y="${Y + 30}" text-anchor="middle">${zl}${f2(r.zero).replace('.00', '')}</text>`);
      g.push(`<circle class="now" cx="${f(p)}" cy="${Y}" r="7"/>`);
      svg.innerHTML = g.join('');
    }
    function draw() {
      const p = +rng.value, r = calc(p);
      $('fig2-pv').textContent = f2(p);
      rng.setAttribute('aria-valuetext', f2(p));
      $('fig2-mvk').textContent = mode === 'margin' ? `市值（${D.N} 股）` : `空头市值（${D.SN} 股）`;
      $('fig2-rqk').textContent = '维持要求（' + (mode === 'margin' ? (m30.checked ? 30 : 25) : 30) + '%）';
      $('fig2-mv').textContent = usd(r.mv);
      $('fig2-eq').textContent = usd(r.eq);
      $('fig2-rq').textContent = usd(r.req);
      const st = $('fig2-st');
      let t;
      if (r.state === 'ok') t = '<b>正常</b>　权益高于维持要求';
      else if (r.state === 'call') t = '<b>追缴：差 ' + usd(r.gap) + '</b>　不补钱的话，要' + (mode === 'margin' ? '卖出' : '回补') + '约 ' + r.fix + ' 股';
      else if (r.state === 'zero') t = '<b>权益归零</b>　' + (mode === 'margin' ? '自己出的 ' + usd(D.own) : '另交的 ' + usd(D.deposit)) + ' 全部亏光';
      else t = '<b>权益为负：倒欠 ' + usd(-r.eq) + '</b>　账户里的' + (mode === 'margin' ? '股票不够还借款' : '现金不够买回 ' + D.SN + ' 股');
      st.innerHTML = t;
      st.dataset.state = r.state;
      fig.dataset.state = r.state;
      axis($('fig2-w'), 640, false, p, r);
      axis($('fig2-n'), 340, true, p, r);
    }
    $('fig2-seg').addEventListener('click', e => {
      const b = e.target.closest('button[data-m]'); if (!b) return;
      mode = b.dataset.m;
      $('fig2-seg').querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
      fig.querySelectorAll('label.tg').forEach(l => { l.hidden = l.dataset.m !== mode; });
      draw();
    });
    rng.addEventListener('input', draw);
    m30.addEventListener('change', draw);
    fee.addEventListener('change', draw);
    /* 方向键 ±$0.50（滑块自带）；PageUp / PageDown ±$5 */
    rng.addEventListener('keydown', e => {
      if (e.key !== 'PageUp' && e.key !== 'PageDown') return;
      e.preventDefault();
      rng.value = Math.max(D.MIN, Math.min(D.MAX, +rng.value + (e.key === 'PageUp' ? 5 : -5)));
      draw();
    });
    draw();
    tables(fig);
  })();

  window.S0205 = { D, MODES };
})();
