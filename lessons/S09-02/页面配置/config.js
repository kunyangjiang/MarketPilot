// S09-02 课程页配置：课文之外的部分（开场、图、读图说明）。由 site/tools/lesson-build/assemble.js 读取
// 数字只有一份：site/lessons/S09-02/data.js（浏览器里由 lesson.js 使用）；这里用 vm 读同一个文件，生成开场与各图的文字和表格视图
const fs = require('fs'), path = require('path'), vm = require('vm');
const box = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', '..', '..', 'site', 'lessons', 'S09-02', 'data.js'), 'utf8'), box);
const D = box.window.S0902Data, usd = D.usd;

/* ---------- 开场：1912 年纽约一家小银行门前的挤兑（权利记录见 docs/照片来源与权利记录.md）；照片上叠的是本课的同一本账 ---------- */
const PHOTO = 'https://upload.wikimedia.org/wikipedia/commons/thumb/1/1e/Run_on_East_Side_Bank%2C_N.Y._2-16-12_LCCN2014690119.jpg/1280px-Run_on_East_Side_Bank%2C_N.Y._2-16-12_LCCN2014690119.jpg';
const PAGE = 'https://commons.wikimedia.org/wiki/File:Run_on_East_Side_Bank,_N.Y._2-16-12_LCCN2014690119.jpg';
const hero = `    <figure class="ph has-photo" aria-labelledby="ph-sub">
      <span class="hkind">历史照片</span>
      <img class="ph-img" src="${PHOTO}" width="1280" height="945" alt="1912 年纽约一家小银行门前挤满了等着取钱的人，警察在门口维持秩序">
      <span class="ph-shade" aria-hidden="true"></span>
      <p class="ph-date">同一本账，两种结局</p>
      <p class="ph-big">大家都等：一年后分出 <em>${usd(D.calmTotal)}</em><br>大家今天都来取：只付得出 <em>${usd(D.runTotal)}</em></p>
      <p class="ph-sub" id="ph-sub">账一点没变，变的只是大家对彼此的预期。本课的桥头银行是虚构的，数字都是教学假设</p>
      <figcaption class="ph-cap"><a href="${PAGE}" rel="noopener">纽约东区银行门前的挤兑，1912 年 2 月 16 日 · Bain News Service · 美国国会图书馆</a></figcaption>
    </figure>`;

/* ---------- 共用：双线图的骨架 ---------- */
const stepBtns = k => `<span class="nbtn"><button type="button" data-d="-1" aria-controls="${k}-r">上一档</button><button type="button" data-d="1" aria-controls="${k}-r">下一档</button></span>`;
const range = (k, ns, i0) => `<div class="nsl"><label class="rng" for="${k}-r">这一周一共取走 <span class="val" id="${k}-rv">${ns[i0]} 人</span><input type="range" id="${k}-r" min="0" max="${ns.length - 1}" step="1" value="${i0}" aria-valuetext="${ns[i0]} 人"></label>
    <span class="nticks" aria-hidden="true">${ns.map(n => `<span>${n}</span>`).join('')}</span></div>`;
const chart = k => `<svg class="chw" id="${k}-cw" viewBox="0 0 720 300" aria-hidden="true"></svg>
    <svg class="chn" id="${k}-cn" viewBox="0 0 320 300" aria-hidden="true"></svg>`;
const tbl = (sum, inner) => `<details class="tbl"><summary>${sum}</summary><div class="tblw">${inner}</div></details>`;

/* ---------- 图 1：队伍里有多少人（交互） ---------- */
const i1 = D.NS1.indexOf(D.N1);
const fig1 = `<figure class="pf" id="fig1" aria-labelledby="fig1-t">
  <figcaption class="pf-hd"><span class="flab">图 1</span><span id="fig1-t">队伍里有多少人</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">拖动滑块，或点「上一档」「下一档」，选这一周一共有多少位储户取走了钱</p>
  <div class="ctl nctl">
    ${range('fig1', D.NS1, i1)}
    ${stepBtns('fig1')}
  </div>
  <div class="pf-stage ch">
    ${chart('fig1')}
  </div>
  <dl class="outs big">
    <div class="ow"><dt>等的人最后拿到</dt><dd id="fig1-w">—</dd></div>
    <div class="ot"><dt>取的人拿到</dt><dd id="fig1-t2">—</dd></div>
    <div class="ob"><dt>哪边更好</dt><dd id="fig1-b">—</dd></div>
  </dl>
  <p class="verdict" id="fig1-say" aria-live="polite"></p>
  ${tbl('表格：九档人数下两边各拿多少', `<table class="bs"><thead><tr><th>取走总人数</th><th>等的人拿到</th><th>取的人拿到</th><th>哪边更好</th></tr></thead><tbody>
    ${D.rows1.map(r => `<tr><td class="n">${r.n}</td><td class="n">${usd(r.w)}</td><td class="n">${usd(r.t)}${r.exp ? '（期望）' : ''}</td><td>${r.better}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">取走总人数包括那 ${D.FORCED} 位本来就要用钱的储户。超过 80 人时，银行付完 80 个人就没钱了，取的人拿到多少看排第几，这里写的是位置随机时的期望</p>
</figure>`;

/* ---------- 图 2：同一家银行，三种账面（交互） ---------- */
const seg = (k, lab, vals, v0, f) => `<span class="sg"><span class="sgl" id="${k}-l">${lab}</span><span class="seg" role="group" aria-labelledby="${k}-l">${vals.map(v => `<button type="button" data-v="${v}" aria-pressed="${v === v0}">${f(v)}</button>`).join('')}</span></span>`;
const fig2 = `<figure class="pf" id="fig2" aria-labelledby="fig2-t">
  <figcaption class="pf-hd"><span class="flab">图 2</span><span id="fig2-t">同一家银行，三种账面</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">选「贷款到期时每 $1 能收回多少」，看银行还够不够还，以及要有多少人先去取，剩下的人才该跟着取</p>
  <div class="ctl">
    ${seg('fig2-g', '贷款到期时每 $1 收回', D.GS, D.G_DEF, D.gLab)}
  </div>
  <div class="pf-stage f2">
    <div class="f2-sol">
      <p class="f2-h">到期时银行一共有多少，够不够还欠储户的 ${usd(D.DEP * D.P)}</p>
      <div class="f2-trk" aria-hidden="true"><i id="fig2-bar"></i><span class="f2-owe" style="left:${(D.DEP * D.P / 120000 * 100).toFixed(2)}%"><em>欠储户 ${usd(D.DEP * D.P)}</em></span></div>
    </div>
    <div class="f2-q">
      <p class="f2-h">100 位储户：要有多少位不急的先去取</p>
      <div class="f2-grid" id="fig2-grid" aria-hidden="true">${Array.from({ length: D.DEP }, () => '<i></i>').join('')}</div>
      <ul class="f2-lg" aria-hidden="true"><li><i class="nd"></i>本来就要用钱的 ${D.FORCED} 位</li><li><i class="fs"></i>先行者：超过这么多人先取，其余的人就该跟着取</li><li><i class="all"></i>每个人单独算都该取</li><li><i></i>其余不急的储户</li></ul>
    </div>
  </div>
  <dl class="outs q4">
    <div><dt>到期总额</dt><dd id="fig2-tot">—</dd></div>
    <div><dt>偿付能力</dt><dd id="fig2-sol">—</dd></div>
    <div><dt>触发门槛（取走总人数）</dt><dd id="fig2-thr">—</dd></div>
    <div><dt>不急的储户中先行者</dt><dd id="fig2-first">—</dd></div>
  </dl>
  <p class="verdict" id="fig2-say" aria-live="polite"></p>
  ${tbl('表格：五种账面', `<table class="bs"><thead><tr><th>到期收回（每 $1 面值）</th><th>到期总额</th><th>偿付能力</th><th>触发门槛（取走总人数）</th><th>不急的储户中先行者</th><th>结果</th></tr></thead><tbody>
    ${D.rows2.map(r => `<tr><td class="n">${D.gLab(r.g)}</td><td class="n">${usd(r.total)}</td><td>${r.solv}</td><td${r.insolvent ? '' : ' class="n"'}>${r.thrLab}</td><td>${r.firstLab}</td><td>${r.res}</td></tr>`).join('\n    ')}
  </tbody></table>`)}
  <p class="pf-note">这是教学玩具，不是对真实银行的估计；真实的储户看不到准确的到期收回率。其余条件与图 1 相同：现金 ${usd(D.CASH)}，贷款面值 ${usd(D.LOAN)}，提前卖按七五折</p>
</figure>`;

/* ---------- 图 3：保险开关（交互） ---------- */
const i3 = D.NS3.indexOf(D.N3);
const t3 = D.COVERS.map((c, k) => `<div class="t3"><p class="t3h">${D.coverLab(c)}</p><table class="bs"><thead><tr><th>取走</th><th>等的人最少拿到</th><th>更好</th><th>保险机构赔</th></tr></thead><tbody>
    ${D.rows3[k].map(r => `<tr><td class="n">${r.n}</td><td class="n">${usd(r.floor)}</td><td>${r.better}</td><td class="n">${c === 0 ? '—' : usd(r.pay)}</td></tr>`).join('')}
  </tbody></table></div>`).join('\n  ');
const fig3 = `<figure class="pf" id="fig3" aria-labelledby="fig3-t">
  <figcaption class="pf-hd"><span class="flab">图 3</span><span id="fig3-t">保险开关</span><span class="kind model">教学模型</span></figcaption>
  <p class="pf-desc">这里假设挤兑仍然发生，保险只对没取的人兜底；真正有了保险，没人去挤，也就不用赔</p>
  <div class="ctl">
    ${seg('fig3-c', '保险', D.COVERS, D.COVER_DEF, D.coverLab)}
  </div>
  <div class="ctl nctl">
    ${range('fig3', D.NS3, i3)}
    ${stepBtns('fig3')}
  </div>
  <div class="pf-stage ch">
    ${chart('fig3')}
  </div>
  <dl class="outs big q4">
    <div class="ow"><dt>等的人最少拿到</dt><dd id="fig3-w">—</dd></div>
    <div class="ot"><dt>取的人</dt><dd id="fig3-t2">—</dd></div>
    <div class="ob"><dt>哪边更好</dt><dd id="fig3-b">—</dd></div>
    <div class="op"><dt>保险机构要赔</dt><dd id="fig3-p">—</dd></div>
  </dl>
  <p class="verdict" id="fig3-say" aria-live="polite"></p>
  ${tbl('表格：三种保险下的七档人数', `<div class="t3s">
  ${t3}
  </div>`)}
  <p class="pf-note">取走 80 人以内，取的人每人都拿 ${usd(D.P)}。保险机构赔 = 保证额减去等的人本来能拿到的数，再乘以留下的人数。超过 80 人时，早到的人也要靠先到先得，保险的覆盖范围另说，图中不画</p>
</figure>`;

module.exports = {
  md: path.join(__dirname, '..', 'S09-02 课文 v1 候选.md'),
  n: 2,
  q: '储户的决定为什么取决于其他储户？存款保险改变了什么？',
  goal: '能用收益表说明挤兑可以是一种自我实现的结果，并介绍认为挤兑主要由基本面驱动的对立观点',
  desc: 'MarketPilot S09-02：一家只有 100 位储户的桥头银行，账没有问题，为什么门口的队伍会让人人都想去排队。先到先得与贷款贱卖、40 人的门槛、平静与挤兑两个都稳的局面；挤兑来自恐慌还是坏消息；把两者合在一起的模型；存款保险与暂停兑付改变了什么。',
  scripts: ['data.js'],
  hero,
  credits: `  <p class="credits"><b>图片来源</b> 开场：纽约东区银行（Adolf Mandel 开设）门前的挤兑，1912 年 2 月 16 日 · Bain News Service · 美国国会图书馆，LCCN 2014690119 · 公有领域 · <a href="${PAGE}">Wikimedia Commons</a>。照片只作缩放、裁切和去色，只作开场氛围。课内各图为原创示意；桥头银行的账面、七五折、到期收回率、取钱人数与保险保证额都是本课的教学假设。</p>`,
  notes: `      <div><b>读图</b><span class="sw" style="border-top:3px solid var(--ink)"></span>实线：取的人<br><span class="sw" style="border-top:3px dashed var(--vio2)"></span>虚线：等到贷款到期的人<br><span class="sw" style="border-top:8px solid var(--lime)"></span>荧光：选中的这一档<br><span class="sw" style="border-top:8px solid var(--pale)"></span>浅紫：保险补上的部分</div>
      <div><b>史实与模型</b>开场和三张图都是同一家虚构的桥头银行，账面、七五折、到期收回率和保险保证额都是假设。结构参照戴蒙德与迪布维格 1983 年的模型改编，数字不是原文的，也不是对真实银行的估计</div>`,
  figs: { 1: fig1, 2: fig2, 3: fig3 }
};
