/* S09-03 内容一致性：
 *   1. 页面正文 = 课文（逐段核对，不允许改写）；图 1、图 6 的表格在页面上；
 *   2. 图 1、图 6 的每条史实都能在《S09-03 史实时间线》中唯一定位，来源代号出现在该行，并在页面来源区有锚点；
 *   3. 模型界面不含真实机构名与被禁止的措辞；
 *   4. 开场照片的出处与权利写法；页面没有开发痕迹。 */
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ROOT = path.resolve(__dirname, '..', '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8').replace(/\r/g, '');
const MS = rd('lessons/S09-03/S09-03 课文 v1 候选.md');
const TL = rd('lessons/S09-03/S09-03 史实时间线.md');
const HTML = rd('site/lessons/S09-03/index.html');
const H = require('../lessons/S09-03/history.js');

const dec = s => s.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&#39;/g, "'")
  .replace(/[「」“”]/g, '"').replace(/[‘’]/g, "'");
const article = dec(HTML.slice(HTML.indexOf('<article'), HTML.indexOf('</article>')));
const page = dec(HTML);
const flat = s => s.replace(/\s+/g, '');

test('正文与课文逐段一致（标题、段落、列表、参考来源）', () => {
  const body = MS.split('\n').slice(MS.split('\n').indexOf('---') + 1);
  let n = 0;
  for (const l of body) {
    if (!l.trim() || l.startsWith('>') || l === '---' || l.startsWith('### ')) continue; // 「本课要点」「参考来源」两个标题由构建统一排成「本课要点」「来源」
    const t = dec(l.replace(/^## /, '').replace(/^- /, '').replace(/^\d+\. /, '').replace(/\*\*/g, '').replace(/\*/g, ''));
    assert.ok(flat(page).includes(flat(t)), '页面缺少或改写了：' + t.slice(0, 40));
    n++;
  }
  assert.ok(n > 50, '核对的段落太少：' + n);
});

test('图 1 的三件事对照表、图 6 的五层表都在页面上', () => {
  const rows = MS.split('\n').filter(l => /^> \| /.test(l) && !/^> \|---/.test(l));
  assert.equal(rows.length, 4 + 6); // 图 1：表头 + 3 行；图 6：表头 + 5 层
  for (const r of rows) for (const c of r.replace(/^> \|/, '').replace(/\|\s*$/, '').split('|'))
    assert.ok(flat(article).includes(flat(dec(c.replace(/\*\*/g, '')))), '表格缺：' + c.trim().slice(0, 20));
  for (const s of ['存款人提款', '信托公司现金不足', '叫回通知贷款', '经纪商找不到新的贷款', '卖出作抵押的股票', '股价下跌', '其他贷款的抵押品价值也下降', '出借人更不敢借、更想叫回'])
    assert.ok(article.includes(s), '图 4 缺：' + s);
});

const tlRows = TL.split('\n').filter(l => /^\| /.test(l));
const findRow = (row, match) => tlRows.filter(l => l.startsWith('| ' + row + ' |') && l.includes(match));
test('图 6：每条记载都能在史实时间线中唯一定位，来源代号都在该行', () => {
  for (const e of [...H.T, ...H.RATES, H.DEPOSITS]) {
    const hits = findRow(e.row, e.match);
    assert.equal(hits.length, 1, '无法唯一定位：' + e.row + ' / ' + e.match);
    for (const c of e.src) assert.ok(hits[0].includes(c), e.row + ' 行中没有来源 ' + c);
    if (e.st === '✔') assert.ok(/\| ✔/.test(hits[0]), e.row + ' 在时间线中不是 ✔，不能标 ✔');
  }
});

test('图 6：没有 ☐ 条目；◐ 条目都写明差异', () => {
  for (const e of H.T) { assert.ok(['✔', '◐'].includes(e.st)); if (e.st === '◐') assert.ok(e.diff, e.date + ' 缺差异说明'); }
});

test('页面用到的每个来源代号都在来源区有锚点', () => {
  const codes = new Set();
  for (const e of [...H.T, ...H.RATES, H.DEPOSITS, ...H.EDGES]) (e.src || []).forEach(c => codes.add(c));
  for (const n of Object.values(H.NODES)) (n.src || []).forEach(c => codes.add(c));
  for (const c of codes) assert.ok(HTML.includes('id="src-' + c + '"'), '来源区缺锚点 src-' + c);
  for (const m of HTML.matchAll(/href="#src-([^"]+)"/g)) assert.ok(HTML.includes('id="src-' + m[1] + '"'), '断开的来源链接 #src-' + m[1]);
});

test('图 1：关系分类分开；未知关系不画线；援助线都有来源', () => {
  assert.equal(H.NODES.TCA.agent, '清算代理关系未确立');
  assert.equal(H.NODES.LIN.agent, '清算代理关系未确立');
  assert.equal(H.NODES.BRK.m, 'unk');
  assert.ok(!H.EDGES.some(e => e.type === 'agency' && ['TCA', 'LIN'].includes(e.from)));
  const ag = H.EDGES.find(e => e.id === 'ag1'); assert.equal(ag.ann, H.ANN); assert.equal(ag.end, H.END);
  assert.ok(H.EDGES.every(e => e.src && e.src.length));
  assert.ok(H.EDGES.every(e => ['person', 'agency', 'aid', 'aidi'].includes(e.type)));
  for (const id of ['MER', 'NBC', 'NCB', 'FNB', 'OMB']) assert.equal(H.NODES[id].m, 'member');
  for (const id of ['KNI', 'TCA', 'LIN', 'OTC']) assert.equal(H.NODES[id].m, 'non');
});

test('沙盘区域（.sim）不含真实名字、年份地点与被禁止的措辞', () => {
  const sims = [...HTML.matchAll(/<div class="sim"[\s\S]*?(?=<p class="sb-(?:hist|moral)")/g)].map(m => dec(m[0]));
  assert.equal(sims.length, 2, '应有图 2、图 3 两个沙盘');
  for (const sb of sims) for (const bad of ['尼克博克', '摩根', '斯特朗', '国民', '美国信托', '林肯', '纽约', '1907', '无清算安排', '出借人损失', '资不抵债'])
    assert.ok(!sb.includes(bad), '沙盘出现了"' + bad + '"');
  for (const f of ['liquidity.js', 'data.js']) {
    const js = rd('site/lessons/S09-03/' + f);
    for (const bad of ['尼克博克', '摩根', 'Knickerbocker', '资不抵债', '出借人损失']) assert.ok(!js.includes(bad), f + ' 出现了 ' + bad);
  }
});

test('页面没有开发痕迹，虚构银行不用旧名', () => {
  assert.ok(!/未公开发布|待审核|审核版本/.test(HTML));
  assert.ok(!/试写稿|候选|待核|TODO|核验记录|审阅|北岭银行/.test(page), '页面不应出现草稿或审阅字样');
  assert.ok(!/S09-03-R\d|\bPO\b/.test(page));
});

/* 开场照片：NYPL 馆藏「Manhattan: Wall Street / Wall Street during the money panic」，1907 年（馆藏推定），Image ID 723882F。
   页面上显示的是 Commons 上同一张照片的数字化版本（1907_Panic.png，去掉了卡纸边框）。
   照片只作氛围：说明文字不能把它说成 10 月 22 日尼克博克挤兑的现场，也不能声称版权已经清楚。 */
const NYPL = 'https://old-digitalcollections.nypl.org/items/510d47dd-5b2c-a3d9-e040-e00a18064a99';
const CAP = '华尔街金融恐慌时期的人群。纽约公共图书馆馆藏，1907 年（馆藏推定）。';
test('开场照片：只有一张，是 1907 年华尔街人群照；说明文字与链接正确；年份写明「馆藏推定」；不指认具体事件；不声称版权已清', () => {
  const imgs = [...HTML.matchAll(/<img\s[^>]*>/g)].map(m => m[0]);
  assert.equal(imgs.length, 1, '页面应只有开场这一张照片');
  const img = imgs[0];
  assert.match(img, /class="ph-img"/);
  assert.ok(img.includes('src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/18/1907_Panic.png/960px-1907_Panic.png"'), '开场照片地址不对');
  const alt = img.match(/alt="([^"]*)"/)[1];
  assert.ok(alt.length >= 8, '替代文字太短：' + alt);
  assert.ok(!/尼克博克|Knickerbocker|10 月 22|挤兑/.test(alt), '替代文字不应指认具体事件：' + alt);
  const fig = HTML.slice(HTML.indexOf('<figure class="ph has-photo"'), HTML.indexOf('</figure>', HTML.indexOf('<figure class="ph has-photo"')));
  assert.ok(fig.includes(img));
  assert.ok(fig.includes('<p class="ph-date">1907 · 10 · 22　星期二</p>'));
  assert.ok(fig.includes('<p class="ph-big">约<em>三个小时</em>，<br>约 800 万美元现金，<br>中午刚过，暂停营业。</p>'));
  assert.ok(fig.includes('尼克博克信托公司被挤兑的那个上午。数字据亚特兰大联储研究者整理的记录（TM90）。'));
  const cap = fig.match(/<figcaption class="ph-cap"><a href="([^"]+)" rel="noopener">([^<]+)<\/a><\/figcaption>/);
  assert.ok(cap, '缺少照片说明');
  assert.equal(cap[1], NYPL); assert.equal(cap[2], CAP);
  assert.ok(!/尼克博克|Knickerbocker|10 月 22|挤兑|现场/.test(cap[2]), '照片说明不应指认具体事件');
  const credits = HTML.match(/<p class="credits">([\s\S]*?)<\/p>/)[1];
  assert.ok(credits.includes('723882F') && credits.includes(NYPL) && credits.includes('1907 年（馆藏推定）'));
  assert.ok(!/Public domain|公有领域|无版权|版权已清|已获授权|rights[- ]cleared/i.test(fig + credits), '不应声称版权已清');
  for (const x of ['档案照片待核实', 'review-only', '内部审阅', '预留给一张档案照片', 'ph-tag', '版权未定', '待核实']) assert.ok(!HTML.includes(x), '页面仍有：' + x);
  assert.ok(!/review/.test(rd('site/lessons/S09-03/lesson.js')), 'lesson.js 仍有 review 开关');
});
