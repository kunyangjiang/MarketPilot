// S03-01 课程页配置：课文之外的部分（开场原创图、图、读图说明、来源说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S03-01/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场、表格视图和图 3
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S03-01', 'data.js'), 'utf8'), box);
const D = box.window.S0301Data, { usd, yi, wan, pct, ratio } = D;

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';

/* 开场（形式 D）：北岭电池的两栏。右栏的高度按债务与股东权益的比例 */
const debtShare = D.DEBT / D.V0;
const hero = `    <figure class="own" aria-labelledby="own-t">
      <p class="own-k" id="own-t">北岭电池的账 · 按价值约 ${yi(D.V0)}</p>
      <div class="own-t" role="img" aria-label="北岭电池的两栏：左边是公司的财产，厂房、生产线、仓库里的电池、银行存款，归公司所有；右边是欠债权人的 ${yi(D.DEBT)} 和股东的 ${yi(D.E0)}，也就是 ${wan(D.N0)}股、每股 ${usd(D.P0)}；小林的 ${D.XL} 股是股东那一块里的${ratio(D.XL / D.N0)}">
        <div class="own-a">
          <span class="own-h">左边：公司的财产</span>
          <ul><li>厂房</li><li>生产线</li><li>仓库里的电池</li><li>银行存款</li></ul>
          <p class="own-who">归<b>北岭电池</b>所有</p>
        </div>
        <div class="own-r">
          <span class="own-h">右边：谁对它有要求</span>
          <div class="own-d" style="flex-grow:${debtShare.toFixed(3)}"><b>债权人</b><span>${yi(D.DEBT)}</span></div>
          <div class="own-e" style="flex-grow:${(1 - debtShare).toFixed(3)}"><b>股东</b><span>${yi(D.E0)} = ${wan(D.N0)}股 × ${usd(D.P0)}</span><i class="own-x"></i></div>
        </div>
      </div>
      <p class="own-me"><i></i>小林的 ${D.XL} 股：股东那一块里的${ratio(D.XL / D.N0)}</p>
    </figure>`;

/* 图 1 的表格视图：四个快捷按钮 */
const f1rows = D.PRESETS.map(v => {
  const r = D.liq(v * D.Y);
  return `<tr><td class="n">${yi(r.V)}</td><td class="n">${yi(r.debt)}</td><td class="n">${pct(r.rec)}</td><td class="n">${r.eq ? yi(r.eq) : '0'}</td><td class="n">${usd(r.ps)}</td><td class="n">${usd(Math.round(r.xl))}</td></tr>`;
}).join('');

/* 图 2 的表格视图：六步对照 */
const xlP0 = D.XL * D.P0, xlDivStock = D.XL * D.Pdiv, xlCash = D.XL * D.dps;
const f2rows = [
  ['1', `公司价值 ${yi(D.V0)}（其中现金 ${yi(D.CASH)}），债务 ${yi(D.DEBT)}，股东 ${yi(D.E0)}，${wan(D.N0)}股，每股 ${usd(D.P0)}；小林 ${D.XL} 股 ${usd(xlP0)}，${ratio(D.XL / D.N0)}`, '同左'],
  ['2', `${wan(D.DIV)}发给所有股东；公司价值 ${yi(D.V1)}，股东 ${yi(D.E1)}`, `${wan(D.DIV)}付给卖出股票的人；公司价值 ${yi(D.V1)}，股东 ${yi(D.E1)}`],
  ['3', `股数仍 ${wan(D.N0)}`, `买回 ${wan(D.bbN)}股，剩 ${wan(D.N1)}股`],
  ['4', `每股 ${usd(D.Pdiv)}`, `每股 ${usd(D.Pbb)}`],
  ['5', `${D.XL} 股值 ${usd(xlDivStock)} + 现金 ${usd(xlCash)} = ${usd(xlDivStock + xlCash)}；${ratio(D.XL / D.N0)}`, `${D.XL} 股值 ${usd(D.XL * D.Pbb)}；${ratio(D.XL / D.N1)}`],
  ['6', '不变', `如果按比例卖出 ${D.sold} 股：现金 ${usd(D.sold * D.BB_P)} + ${D.XL - D.sold} 股值 ${usd((D.XL - D.sold) * D.Pbb)} = ${usd(D.sold * D.BB_P + (D.XL - D.sold) * D.Pbb)}；${ratio((D.XL - D.sold) / D.N1)}`]
].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('');

/* 图 3：稀释对照表（宽屏是表，窄屏每一行排成一张卡片） */
const f3rows = D.DILUTE.map(c => {
  const r = c.start ? { N1: D.N0, P: D.P0, ratio: D.XL / D.N0, xl: D.XL * D.P0 } : D.issue(c.n, c.price);
  const valSame = Math.abs(r.P - D.P0) < 1e-9;
  const mark = c.start ? '—' : `比例：下降；价值：${valSame ? '不变' : '下降'}`;
  return `<tr${c.start ? ' class="st"' : ''}><th scope="row">${c.k}${c.start ? '' : '<span class="f3-mk">' + mark + '</span>'}</th>` +
    `<td class="n" data-l="新股数">${c.start ? '—' : wan(c.n)}</td><td class="n" data-l="公司收到">${c.start ? '—' : r.got ? wan(r.got) : '0'}</td><td class="n" data-l="股数合计">${wan(r.N1)}</td>` +
    `<td class="n k" data-l="每股价值">${usd(r.P, true)}</td><td class="n k" data-l="小林的比例">${ratio(r.ratio)}</td><td class="n k" data-l="小林 ${D.XL} 股">${usd(Math.round(r.xl))}</td>` +
    `<td class="f3-m">${mark}</td></tr>`;
}).join('\n    ');

module.exports = {
  md: path.join(__dirname, '..', 'S03-01 课文 v1 候选.md'),
  n: 1,
  q: '股东的权利在法律和经济上各是什么？',
  goal: '能解释剩余索取权、有限责任、分红与回购、稀释',
  desc: 'MarketPilot S03-01：公司是独立的法人，厂房和电池归公司；股东拥有的是股份，一组排在债权人之后的权利。剩余索取权与有限责任、特别股息与股票回购、增发与股权激励带来的稀释。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits">开场图与课内各图均为原创示意；北岭电池和小林都是虚构的，清算、特别股息、回购与增发都是假设的例子。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：股东的部分<br><span class="sw" style="border-top:6px solid var(--vio)"></span>紫色斜纹：债权人的部分<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：这一步、当前位置<br><span class="sw" style="border-top:2px dashed var(--ink2)"></span>虚线：离开公司的钱、买回的股票</div>
      <div><b>史实与模型</b>北岭电池和小林是虚构的。图 1 的清算、图 2 的特别股息与回购、图 3 的增发和股权激励都是假设，北岭电池实际上没有这样做；每股价值是模型算出的数，不是交易软件上的股价。第 2 节表格里的法律规定是真实的，以特拉华州为例</div>`,
  figs: {
    1: `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">公司价值怎样切</span><span class="kind model">假设 · 清算</span></figcaption>
  <p class="pf-desc">先切给债权人，最多 ${yi(D.DEBT)}；剩下的才归股东</p>
  <div class="ctl f1-ctl"><span class="seg" role="group" aria-label="课文里的四种假设" id="fig1-seg">${D.PRESETS.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === D.V0 / D.Y}">${v} 亿</button>`).join('')}</span><button type="button" class="f1-tg" id="fig1-tg" aria-pressed="false">看成一条线</button></div>
  <div class="ctl"><label class="rng" for="fig1-v">假设的公司价值 <span class="val" id="fig1-vv">${yi(D.V0)}</span><input type="range" id="fig1-v" min="${D.VMIN}" max="${D.VMAX}" step="${D.VSTEP}" value="${D.V0 / D.Y}"></label></div>
  <div class="pf-stage f1">
    <div class="f1-bar"><svg class="vw" id="fig1-bw" viewBox="0 0 640 100" aria-hidden="true"></svg><svg class="vn" id="fig1-bn" viewBox="0 0 300 108" aria-hidden="true"></svg></div>
    <div class="f1-line" hidden><svg class="vw" id="fig1-lw" viewBox="0 0 640 300" aria-hidden="true"></svg><svg class="vn" id="fig1-ln" viewBox="0 0 340 280" aria-hidden="true"></svg></div>
    <dl class="outs f1-outs">
      <div><dt>债权人拿到</dt><dd id="fig1-d"></dd></div>
      <div><dt>债权人收回</dt><dd id="fig1-r"></dd></div>
      <div><dt>股东一共拿到</dt><dd id="fig1-e"></dd></div>
      <div><dt>每股</dt><dd id="fig1-p"></dd></div>
      <div class="me"><dt>小林的 ${D.XL} 股</dt><dd id="fig1-x"></dd></div>
    </dl>
  </div>
  <p class="sr" id="fig1-live" aria-live="polite"></p>
  <p class="pf-note">假设北岭电池被清算、所有债务同一顺位、清算价值已知；真实的清偿顺序更复杂，公司价值也需要估计</p>
  <details class="tbl"><summary>表格：四种假设</summary><div class="tblw"><table class="bs"><thead><tr><th>公司价值</th><th>债权人拿到</th><th>债权人收回</th><th>股东一共</th><th>每股</th><th>小林 ${D.XL} 股</th></tr></thead><tbody>${f1rows}</tbody></table></div></details>
</figure>`,
    2: `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">同样 ${wan(D.DIV)}：特别股息与股票回购</span><span class="kind model">假设推演</span></figcaption>
  <p class="pf-desc">北岭电池实际上没有这样做；与每季度每股 $0.25 的定期股息无关</p>
  <div class="pf-stage f2">
    <div class="f2-bars">
      <div class="f2-col"><p class="f2-ch">特别股息</p><svg id="fig2-sd" viewBox="0 0 320 128" aria-hidden="true"></svg></div>
      <div class="f2-col"><p class="f2-ch">股票回购</p><svg id="fig2-sb" viewBox="0 0 320 128" aria-hidden="true"></svg></div>
    </div>
    <div class="tblw"><table class="bs f2-t"><thead><tr><th scope="col"><span class="sr">项目</span></th><th scope="col">特别股息</th><th scope="col">股票回购</th></tr></thead><tbody id="fig2-rows"></tbody></table></div>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  <p class="pf-note">无税、无交易成本、股价不因公告本身变化、按每股价值回购</p>
  <details class="tbl"><summary>表格：六步对照</summary><div class="tblw"><table class="bs"><thead><tr><th>步</th><th>特别股息</th><th>股票回购</th></tr></thead><tbody>${f2rows}</tbody></table></div></details>
</figure>`,
    3: `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">蛋糕切得更细</span><span class="kind model">假设</span></figcaption>
  <p class="pf-desc">比例被稀释，价值不一定被稀释</p>
  <div class="pf-stage f3"><table class="bs f3-t">
    <caption class="sr">四种情形下的股数、每股价值与小林的持股（均为假设）</caption>
    <thead><tr><th scope="col">情形</th><th scope="col">新股数</th><th scope="col">公司收到</th><th scope="col">股数合计</th><th scope="col">每股价值</th><th scope="col">小林的比例</th><th scope="col">小林 ${D.XL} 股</th><th scope="col">标记</th></tr></thead>
    <tbody>
    ${f3rows}
    </tbody></table></div>
  <p class="pf-note">股权激励一行假设公司价值不因发股而变化，即员工服务的价值已包含在 ${yi(D.V0)}里</p>
</figure>`
  }
};
