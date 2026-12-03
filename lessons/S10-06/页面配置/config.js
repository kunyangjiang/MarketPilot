// S10-06 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S10-06/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成图 1 的两条路、图 2 的控件与图 3 的时间线和各图的表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S10-06', 'data.js'), 'utf8'), box);
const D = box.window.S1006Data, P = D.PATH, comma = D.comma, minus = D.minus;
const f1 = v => comma(v, 1), f2 = v => comma(v, 2), int = v => comma(Math.round(v), 0);

const ctrl = '<div class="pf-ctrl"><button type="button" data-a="prev">上一步</button><button type="button" class="pri" data-a="next">下一步</button><button type="button" data-a="again">重来</button><span class="cnt"></span></div>';
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;

/* ---------- 开场：形式 A，1944 年布雷顿森林会议开幕（权利记录见 docs/照片来源与权利记录.md） ---------- */
const PHOTO = 'https://upload.wikimedia.org/wikipedia/commons/9/9d/Morgenthau_Bretton_Woods_opening_1944.jpg';
const PAGE = 'https://commons.wikimedia.org/wiki/File:Morgenthau_Bretton_Woods_opening_1944.jpg';
const hero = `    <figure class="ph has-photo" aria-labelledby="ph-sub">
      <span class="hkind">历史照片</span>
      <img class="ph-img" src="${PHOTO}" width="706" height="572" alt="会场里坐满了代表，一个人站在台前讲话">
      <span class="ph-shade" aria-hidden="true"></span>
      <p class="ph-date">1944　布雷顿森林</p>
      <p class="ph-big">汇率有时由各国<em>坐下来谈定</em>，<br>更多时候由市场<em>每天报出</em></p>
      <p class="ph-sub" id="ph-sub">它和利率、物价是什么关系，又能预测多少？这一课从一张一年后付款的日元发票讲起</p>
      <figcaption class="ph-cap"><a href="${PAGE}" rel="noopener">布雷顿森林会议开幕，美国财政部长摩根索向各国代表致辞，1944 年 · 美国国家档案馆</a></figcaption>
    </figure>`;

/* ---------- 图 1：两条路，同一笔日元（分步，6 步） ---------- */
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">两条路，同一笔日元</span><span class="kind model">简化例子</span></figcaption>
  <p class="pf-desc">点「下一步」，先签远期，再一步步搭出第二条路，看一年后两边是不是一样</p>
  <div class="pf-stage f1">
    <div class="f1-hd" aria-hidden="true"><span></span><span>今天</span><span>这一年</span><span>一年后</span></div>
    <div class="f1-path p1" data-s="1">
      <p class="f1-name"><b>第一条路</b>签远期</p>
      <div class="f1-c now"><p class="f1-it" data-s="2">签约：1 美元换 <b>${P.F0}</b> 日元<small>今天不付钱</small></p></div>
      <div class="f1-c mid"><p class="f1-it dim" data-s="2">什么都不用做</p></div>
      <div class="f1-c end"><p class="f1-it usd" data-s="2">付 <b>${int(P.usd)} 万</b>美元</p><p class="f1-it yen" data-s="2">收 <b>${P.yen1} 亿</b>日元</p></div>
    </div>
    <div class="f1-path p2" data-s="1">
      <p class="f1-name"><b>第二条路</b>借美元、换日元、存一年</p>
      <div class="f1-c now"><p class="f1-it" data-s="3">借入 <b>${f1(P.borrow)} 万</b>美元</p><p class="f1-it" data-s="4">按 ${D.S} 换成 <b>${P.yen0} 亿</b>日元<small>借来的钱全部换掉，今天不掏钱</small></p></div>
      <div class="f1-c mid"><p class="f1-it" data-s="5">日元存一年<small>${P.yen0} 亿 × ${1 + D.IJ}</small></p></div>
      <div class="f1-c end"><p class="f1-it usd" data-s="3">还借款 <b>${int(P.repay)} 万</b>美元<small>${f1(P.borrow)} 万 × ${1 + D.IU}</small></p><p class="f1-it yen" data-s="5">取出 <b>${P.yen1} 亿</b>日元</p></div>
    </div>
    <p class="f1-eq" data-s="6">结果相同，所以远期必须是 ${D.S} × ${1 + D.IJ} ÷ ${1 + D.IU} = <b>${P.F0}</b></p>
  </div>
  <div class="pf-now" aria-live="polite"></div>
  ${ctrl}
  <ol class="pf-steps"></ol>
  ${tbl('表格：一年后两条路的结果', `<table class="bs"><thead><tr><th>一年后</th><th>第一条路：签远期</th><th>第二条路：借美元、换日元、存一年</th></tr></thead><tbody>
    <tr><td>收到的日元</td><td class="n">${P.yen1} 亿</td><td class="n">${P.yen1} 亿</td></tr>
    <tr><td>付出的美元</td><td class="n">${int(P.usd)} 万</td><td>${int(P.repay)} 万（还借款）</td></tr>
    <tr><td>今天要动用的钱</td><td class="n">0</td><td>0（借来的钱全部换成了日元）</td></tr>
  </tbody></table>`)}
  <p class="pf-note">本课假设：即期 1 美元换 ${D.S} 日元，一年期美元利率 ${D.IU * 100}%、日元利率 ${D.IJ * 100}%，借和存同一利率，不计买卖价差</p>
</figure>`;

/* ---------- 图 2：一条缝值不值得补（交互） ---------- */
const seg = (k, lab, items, v0) => `<span class="sg"><span class="sgl" id="${k}-l">${lab}</span><span class="seg" role="radiogroup" aria-labelledby="${k}-l">${items.map(([v, t]) => `<button type="button" role="radio" data-v="${v}" aria-checked="${v === v0}" tabindex="${v === v0 ? 0 : -1}">${t}</button>`).join('')}</span></span>`;
const xt = x => x === 0 ? '0' : minus(String(+(x * 100).toFixed(1)));
const pc1 = r => (r * 100).toFixed(1) + '%';
const say2 = c => c.none ? '无缝可补' : c.worth ? '值得做' : '不值得做';
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">一条缝值不值得补</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">数字为本课假设；10% 目标与 3% 的粗算来自杜文欣等人的论文</p>
  <div class="ctl f2-ctl">
    ${seg('fig2-x', '日元基差（个百分点）', D.XS.map(x => [String(x), xt(x)]), '-0.002')}
    ${seg('fig2-l', '杠杆率要求', D.LS.map(L => [String(L), Math.round(L * 100) + '%']), '0.03')}
  </div>
  <div class="pf-stage f2">
    <p class="f2-h">北岭电池：一年期远期，1 美元换多少日元</p>
    <div class="f2-ru" aria-hidden="true">
      <div class="f2-row"><span class="f2-rl">平价远期</span><div class="f2-trk"><i class="f2-pt par" id="fig2-par"><b>${D.F(0).toFixed(2)}</b></i></div></div>
      <div class="f2-row"><span class="f2-rl">带基差的远期</span><div class="f2-trk"><i class="f2-gap" id="fig2-gap"></i><i class="f2-pt" id="fig2-fx"><b id="fig2-fxv"></b></i></div></div>
      <div class="f2-ax" id="fig2-ax"></div>
    </div>
    <p class="f2-pay" id="fig2-pay"></p>
    <p class="f2-h">银行：借美元、换日元存一年、按这个远期卖出日元</p>
    <dl class="outs f2-outs">
      <div><dt>借款</dt><dd>${f1(D.wan(D.BORROW))} 万美元</dd></div>
      <div><dt>套利利润</dt><dd id="fig2-pr">—</dd></div>
      <div><dt>占用资本</dt><dd id="fig2-cap">—</dd></div>
      <div class="hi"><dt>资本回报率</dt><dd id="fig2-ret">—</dd></div>
    </dl>
    <div class="f2-bar" aria-hidden="true">
      <div class="f2-btrk"><i id="fig2-rbar"></i><span class="f2-tg" style="left:${(D.TARGET / 0.2 * 100).toFixed(2)}%"><b>目标 10%</b></span></div>
      <div class="f2-bax"><span style="left:0">0</span><span style="left:50%">10%</span><span style="left:100%">20%</span></div>
    </div>
  </div>
  <p class="verdict" id="fig2-say" aria-live="polite"></p>
  ${tbl('表格：五档基差、两档杠杆率要求', `<table class="bs"><thead><tr><th>日元基差</th><th>带基差的远期</th><th>北岭电池成本（万美元）</th><th>银行利润（万美元）</th><th>资本回报（3%）</th><th>资本回报（5%）</th><th>3% 时值得做吗</th></tr></thead><tbody>
    ${D.rows2.map(r => `<tr><td class="n">${xt(r.x)}</td><td class="n">${r.a.f.toFixed(2)}</td><td class="n">${f2(r.a.cost)}</td><td class="n">${r.a.profit.toFixed(2)}</td><td class="n">${pc1(r.a.ret)}</td><td class="n">${pc1(r.b.ret)}</td><td>${r.a.none ? '无缝可补' : r.a.worth ? (r.a.ret < 0.11 ? '刚过线' : '值得') : '不值得'}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">带基差的远期 = ${D.S} × (${1 + D.IJ} + 基差) ÷ ${1 + D.IU}；占用资本 = 借款 × 杠杆率要求。3% 是巴塞尔协议 III 的杠杆率下限；5% 是那些年美国对最大几家银行控股公司的要求，2026 年 4 月起已经放宽，这里只作要求更严时的对比。不计交易成本、资本本身的融资成本与税</p>
</figure>`;

/* ---------- 图 3：1992 年 9 月 16 日到 18 日（静态时间线） ---------- */
const days = [...new Set(D.EVENTS.map(e => e.d))];
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">1992 年 9 月 16 日到 18 日</span><span class="kind">史实</span></figcaption>
  <p class="pf-desc">只标季报里的单个数字，不画汇率走势。汇率机制给英镑的下限：1 英镑不低于 ${D.FLOOR.toFixed(4)} 马克</p>
  <div class="pf-stage f3">
    ${days.map(d => `<div class="f3-day"><p class="f3-d">9 月 ${d}</p><ol class="f3-tl">
      ${D.EVENTS.filter(e => e.d === d).map(e => `<li class="${e.k}"><span class="f3-t">${e.t}</span><span class="f3-v">${e.v}</span><span class="f3-s">${e.s}</span></li>`).join('\n      ')}
    </ol></div>`).join('\n    ')}
    <ul class="f3-lg" aria-hidden="true"><li><i class="fx"></i>英镑兑马克</li><li><i class="rate"></i>利率</li><li><i class="stop"></i>退出</li></ul>
  </div>
  <p class="pf-note">数据取自英格兰银行《季报》1992 年第 4 期《货币政策的操作》。最低贷款利率是当时的政策利率</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S10-06 课文 v1 候选.md'),
  n: 6,
  q: '即期汇率、远期汇率与各国利率、物价之间有什么关系？这些关系能在多大程度上预测汇率？',
  goal: '能用两种利率从即期汇率算出远期汇率，并分清抛补利率平价、非抛补利率平价和购买力平价各自说了什么、能预测多少',
  desc: 'MarketPilot S10-06：北岭电池一张一年后付款的日元发票。远期汇率怎样由即期和两种利率钉住，2008 年以后抛补利率平价为什么留下一条缝，非抛补利率平价与远期溢价之谜，购买力平价回归得多慢，汇率模型为什么难胜过随机游走，以及 1992 年英镑退出欧洲汇率机制的那一天。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场：布雷顿森林会议开幕，美国财政部长亨利·摩根索（Henry Morgenthau Jr.）向各国代表致辞，1944 年 · 美国国家档案馆（National Archives and Records Administration），RG 208 Roll 211 · 公有领域 · <a href="${PAGE}">Wikimedia Commons</a>。照片原样呈现，只作缩放和裁切。课内各图为原创示意；北岭电池和它的日元发票、汇率、利率与基差都是本课的教学假设，图 3 的数字取自英格兰银行《季报》1992 年第 4 期。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>墨黑：美元、汇率<br><span class="sw" style="border-top:8px solid var(--vio)"></span>紫色：日元、利率、多付的钱<br><span class="sw" style="border-top:3px dashed var(--ink)"></span>虚线：目标线、平价<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：当前这一步</div>
      <div><b>史实与模型</b>开场是 1944 年布雷顿森林会议开幕时的真实照片。图 1、图 2 的发票、即期 ${D.S}、利率 ${D.IU * 100}% 与 ${D.IJ * 100}%、基差各档都是本课假设，不是哪一天的报价；图 2 的 10% 目标与 3% 的粗算来自杜文欣等人的论文。图 3 是英格兰银行季报记下的真实时刻与数字</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
