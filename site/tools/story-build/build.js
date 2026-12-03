/* 故事页生成（无依赖，Node 18+）。
 *
 *   node site/tools/story-build/build.js            → 生成全部故事页
 *   node site/tools/story-build/build.js N15 F03    → 只生成这几篇
 *
 * 输入：
 *   - stories/<编号>/<编号> 正文.md：定稿正文（只读，不改动）；
 *   - assets/stories.js：栏目目录（标题、导语、类型、地址、顺序）；
 *   - site/stories/<slug>/figures.json：插画与图解清单（插画用 <img> 引用 svg 文件，图解把 svg 内联进页面，好让页面字体生效）；
 *   - 本目录 config.js：资料图片（只放权利已核实的）、正文里要排成「文件」样式的段落。
 * 输出：site/stories/<slug>/index.html。
 * 正文只做排版：段落、小标题、引文块原样进入页面，不增删字句。 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const SITE = path.resolve(__dirname, '..', '..');
const REPO = path.resolve(SITE, '..');
const CONFIG = require('./config.js');
const PB = require('../pilot-bridge/inline.js'); // 母站桥接脚本与「回 Pilot」入口，六个站共用一份写法

function loadGlobal(file, key) {
  global.window = {};
  delete require.cache[require.resolve(file)];
  require(file);
  const v = global.window[key]; delete global.window;
  return v;
}
const MP = loadGlobal(path.join(SITE, 'assets', 'catalog.js'), 'MP');
const ST = loadGlobal(path.join(SITE, 'assets', 'stories.js'), 'MP_STORIES');

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const inline = s => esc(s).replace(/\*([^*\n]+)\*/g, '<i>$1</i>');
const han = s => (s.match(/\p{Script=Han}/gu) || []).length;

/* ---------- 读正文 ---------- */
function parse(id) {
  const file = path.join(REPO, 'stories', id, id + ' 正文.md');
  const md = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
  const lines = md.split('\n');
  const title = (lines[0].match(/^# (.+)$/) || [])[1];
  const type = ((md.match(/^> 类型：(.+)$/m) || [])[1] || '').trim();
  if (!title || !type) throw new Error(id + '：正文开头缺少标题或类型行');
  const start = lines.indexOf('---');
  let end = lines.findIndex((l, i) => i > start && /^### /.test(l));
  if (end < 0) end = lines.length;
  let bodyLines = lines.slice(start + 1, end);
  while (bodyLines.length && /^(---|\s*)$/.test(bodyLines[bodyLines.length - 1])) bodyLines.pop();
  /* 正文分块：小标题、段落、引文块 */
  const blocks = [];
  let para = [];
  const flush = () => { if (para.length) { blocks.push({ k: 'p', t: para.join('') }); para = []; } };
  for (const l of bodyLines) {
    if (/^## /.test(l)) { flush(); blocks.push({ k: 'h', t: l.slice(3).trim() }); }
    else if (/^> /.test(l)) { flush(); const last = blocks[blocks.length - 1]; if (last && last.k === 'q' && last.open) last.t += '\n' + l.slice(2); else blocks.push({ k: 'q', t: l.slice(2), open: true }); }
    else if (!l.trim()) { flush(); const last = blocks[blocks.length - 1]; if (last && last.k === 'q') last.open = false; }
    else if (l.trim() === '---') { flush(); }
    else para.push(l.trim());
  }
  flush();
  /* 文末：机制、资料来源、虚构声明 */
  const tail = lines.slice(end);
  const sections = {}; let cur = null; const loose = [];
  for (const l of tail) {
    const h = l.match(/^### (.+)$/);
    if (h) { cur = h[1].trim(); sections[cur] = []; continue; }
    if (!l.trim() || l.trim() === '---') continue;
    if (/^- /.test(l) && cur) sections[cur].push(l.slice(2).trim());
    else loose.push(l.trim());
  }
  return { id, title, type, blocks, mech: sections['这个故事背后的机制'] || [], sources: sections['资料来源'] || [], loose };
}

/* ---------- 图 ---------- */
function prefixIds(svg, p) {
  const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
  for (const id of ids) {
    const re = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    svg = svg.replace(new RegExp('\\bid="' + re + '"', 'g'), 'id="' + p + id + '"')
      .replace(new RegExp('url\\(#' + re + '\\)', 'g'), 'url(#' + p + id + ')')
      .replace(new RegExp('href="#' + re + '"', 'g'), 'href="#' + p + id + '"');
  }
  return svg;
}
function inlineSvg(dir, file, pfx, label) {
  let s = fs.readFileSync(path.join(dir, file), 'utf8').replace(/^﻿/, '').replace(/<\?xml[^>]*\?>\s*/, '').replace(/<!--[\s\S]*?-->/g, '').trim();
  if (!/^<svg\b/.test(s)) throw new Error(file + '：不是以 <svg 开头');
  if (/<script\b|<image\b|\shref="https?:/i.test(s)) throw new Error(file + '：图里不能有脚本、外部图片或外链');
  s = prefixIds(s, pfx);
  s = s.replace(/^<svg\b([^>]*)>/, (m, a) => '<svg' + a.replace(/\s(width|height)="[^"]*"/g, '').replace(/\srole="[^"]*"|\saria-[a-z]+="[^"]*"/g, '') + ' role="img" aria-label="' + esc(label) + '" focusable="false">');
  return s;
}
function figureHtml(f, slug, dir, n) {
  const cap = (lab, body, extra) => '<figcaption><span class="s-fl">' + lab + '</span>' + inline(body) + (extra || '') + '</figcaption>';
  if (f.kind === 'illustration') {
    const note = f.note || (CONFIG.illusNote[f.nf ? 'nf' : 'fic']);
    return '<figure class="s-fig s-ill' + (f.wide ? ' wide' : '') + '"><img src="' + esc(f.file) + '" alt="' + esc(f.alt) + '" loading="lazy" decoding="async" width="1600" height="' + (f.h || 900) + '">' +
      cap('插画', f.caption, note ? '<span class="s-fn">' + esc(note) + '</span>' : '') + '</figure>';
  }
  if (f.kind === 'diagram') {
    const d = inlineSvg(dir, f.file, 'g' + n + 'd-', f.alt);
    const m = f.mobile ? inlineSvg(dir, f.mobile, 'g' + n + 'm-', f.alt) : '';
    return '<figure class="s-fig s-dia">' + (f.title ? '<p class="s-dt">' + inline(f.title) + '</p>' : '') +
      '<div class="s-dv' + (m ? ' has-m' : '') + '"><div class="v-d">' + d + '</div>' + (m ? '<div class="v-m">' + m + '</div>' : '') + '</div>' +
      cap('图解', f.caption, f.source ? '<span class="s-fn">' + inline(f.source) + '</span>' : '') + '</figure>';
  }
  if (f.kind === 'photo') {
    const credit = '<span class="s-fn">' + esc(f.who) + ' · ' + esc(f.lic) + ' · <a href="' + esc(f.page) + '" rel="noopener">' + esc(f.via || 'Wikimedia Commons') + '</a></span>';
    return '<figure class="s-fig s-photo' + (f.crop ? ' crop' : '') + '"' + (f.crop ? ' style="--ratio:' + esc(f.crop.ratio) + ';--pos:' + esc(f.crop.pos) + '"' : '') + '><div class="s-pf"><img src="' + esc(f.src) + '" alt="' + esc(f.alt) + '" loading="lazy" decoding="async"' + (f.w ? ' width="' + f.w + '" height="' + f.h + '"' : '') + '></div>' +
      cap(f.label || '资料图', f.caption, credit + (f.crop ? '<a class="s-full" href="' + esc(f.src) + '" rel="noopener">看整页</a>' : '')) + '</figure>';
  }
  throw new Error('未知的图类型：' + f.kind);
}

/* ---------- 页面 ---------- */
const FONT = 'https://fonts.googleapis.com/css2?family=Schibsted+Grotesk:wght@400;600;700;900&family=Noto+Sans+SC:wght@400;500;700;900&family=Noto+Serif+SC:wght@400;600;900&family=JetBrains+Mono:wght@400;500&display=swap';

function build(s) {
  const doc = parse(s.id);
  if (doc.title !== s.t) throw new Error(s.id + '：正文标题与 stories.js 不一致：' + doc.title);
  const cfg = CONFIG.stories[s.id] || {};
  const dir = path.join(SITE, 'stories', s.slug);
  const figs = fs.existsSync(path.join(dir, 'figures.json')) ? JSON.parse(fs.readFileSync(path.join(dir, 'figures.json'), 'utf8')) : [];
  const all = figs.concat(cfg.photos || []);
  const nf = s.type === 'nf';
  all.forEach(f => { f.nf = nf; });
  const cover = all.find(f => f.role === 'cover');
  const placed = all.filter(f => f.role !== 'cover');
  const paras = doc.blocks.filter(b => b.k === 'p' || b.k === 'q');
  for (const f of placed) {
    const hits = paras.filter(b => b.t.includes(f.after));
    if (hits.length !== 1) throw new Error(s.id + '：图「' + (f.file || f.src) + '」的位置「' + f.after + '」在正文里出现 ' + hits.length + ' 次');
    (hits[0].figs = hits[0].figs || []).push(f);
  }
  /* 正文 HTML：每个小标题开一个 section；小标题之前的段落放进开头的 section */
  let html = '', sec = 0, open = false, n = 0;
  const toc = [];
  const docParas = cfg.docs || [];
  for (let i = 0; i < doc.blocks.length; i++) {
    const b = doc.blocks[i];
    if (b.k === 'h') {
      if (open) html += '</section>\n';
      sec++; toc.push({ id: 's' + sec, t: b.t });
      html += '<section id="s' + sec + '" aria-labelledby="s' + sec + '-h"><h2 id="s' + sec + '-h">' + inline(b.t) + '</h2>\n'; open = true; continue;
    }
    if (!open) { html += '<section id="s0" aria-label="开篇">\n'; open = true; }
    if (b.k === 'q') html += '<blockquote class="s-doc">' + b.t.split('\n').map(x => '<p>' + inline(x) + '</p>').join('') + '</blockquote>\n';
    else {
      const d = docParas.find(x => b.t.startsWith(x.start));
      if (d) {
        /* 连续几段排成一份「文件」（例如邮件里的两栏表格），字句不变 */
        const grp = [b];
        while (doc.blocks[i + 1] && doc.blocks[i + 1].k === 'p' && docParas.some(x => x.group === d.group && doc.blocks[i + 1].t.startsWith(x.start))) grp.push(doc.blocks[++i]);
        html += '<div class="s-doc s-cols" role="group" aria-label="' + esc(d.label) + '">' + grp.map(g => '<p>' + inline(g.t) + '</p>').join('') + '</div>\n';
        for (const g of grp) for (const f of g.figs || []) html += figureHtml(f, s.slug, dir, ++n) + '\n';
        continue;
      }
      html += '<p>' + inline(b.t) + '</p>\n';
    }
    for (const f of b.figs || []) html += figureHtml(f, s.slug, dir, ++n) + '\n';
  }
  if (open) html += '</section>\n';

  /* 文末 */
  const mech = doc.mech.map(t => {
    const l = MP.lessons.find(x => x.t === t);
    if (!l || !MP.readable[l.id]) throw new Error(s.id + '：机制栏的课名在目录里找不到或未上线：' + t);
    return '<li><a href="../../' + MP.readable[l.id].href + '">' + esc(t) + '</a></li>';
  }).join('');
  const fictionLine = doc.loose.find(x => /虚构/.test(x));
  if (!nf && !fictionLine) throw new Error(s.id + '：虚构作品缺少文末声明');
  const idx = ST.list.findIndex(x => x.id === s.id), next = ST.list[(idx + 1) % ST.list.length];
  const words = han(doc.blocks.map(b => b.t).join(''));
  const minutes = Math.max(1, Math.round(words / 420));
  const photoCredits = all.filter(f => f.kind === 'photo');

  const page = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.t)} · 故事 · MarketPilot</title>
<meta name="description" content="${esc(s.label + '：' + s.deck)}">
<meta name="robots" content="noindex">
${PB.HEAD}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONT}" rel="stylesheet">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 32 32%22%3E%3Ccircle cx=%2216%22 cy=%2216%22 r=%2212%22 fill=%22%23D4FF3A%22 stroke=%22%23111827%22 stroke-width=%227%22/%3E%3C/svg%3E">
<link rel="stylesheet" href="../../assets/site.css">
<link rel="stylesheet" href="../../assets/story.css">
</head>
<body class="story-page" data-type="${s.type}">
<a class="skip" href="#story-text">跳到正文</a>

<header class="top"><div class="w">
  ${PB.ENTRY}
  <a class="logo" href="../../"><i></i>MarketPilot</a>
  <nav class="mainnav" aria-label="主导航">
    <a href="../../">首页</a>
    <a href="../../#courses">课程</a>
    <a href="../../#stories" aria-current="page">故事</a>
  </nav>
  <a class="sbtn" href="../../?search=" aria-label="搜索"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>搜索</span></a>
</div><div class="s-prog" aria-hidden="true"><i></i></div></header>

<main id="main">
<article class="story" id="story-text" tabindex="-1" aria-labelledby="s-title">
<header class="s-open">
${cover ? '<figure class="s-cover"><img src="' + esc(cover.file) + '" alt="' + esc(cover.alt) + '" width="1600" height="900" fetchpriority="high">' + '<figcaption><span class="s-fl">插画</span>' + inline(cover.caption) + ((cover.note || CONFIG.illusNote[nf ? 'nf' : 'fic']) ? '<span class="s-fn">' + esc(cover.note || CONFIG.illusNote[nf ? 'nf' : 'fic']) + '</span>' : '') + '</figcaption></figure>' : ''}
<div class="s-head">
<nav class="s-crumb" aria-label="位置"><a href="../../#stories">故事</a><span aria-hidden="true">/</span>${esc(s.label)}</nav>
<h1 id="s-title">${esc(s.t)}</h1>
<p class="s-deck">${esc(s.deck)}</p>
<p class="s-meta"><span class="s-type t-${s.type}">${esc(s.label)}</span><span>${esc(s.when)}</span><span>约 ${minutes} 分钟</span></p>
${nf ? '' : '<p class="s-fic">' + esc(fictionLine.replace(/。$/, '')) + '</p>'}
</div>
</header>

<div class="s-body">
${html}</div>

<footer class="s-end">
${mech ? '<section class="s-mech" aria-labelledby="s-mech-h"><h2 id="s-mech-h">这个故事背后的机制</h2><ul>' + mech + '</ul></section>' : ''}
<section class="s-notes" aria-labelledby="s-notes-h">
<h2 id="s-notes-h">${nf ? '关于这篇' : '关于这篇小说'}</h2>
${nf ? '<p>' + esc(CONFIG.nfNote) + '</p>' : '<p>' + esc(fictionLine) + '</p>'}
${doc.sources.length ? '<details class="s-srcd"><summary><h3>资料来源</h3><span class="s-srcn">' + doc.sources.length + ' 种，点开查看</span></summary><ol class="s-src">' + doc.sources.map(x => '<li>' + inline(x) + '</li>').join('') + '</ol></details>' : ''}
${photoCredits.length ? '<h3>图片</h3><ul class="s-src">' + photoCredits.map(f => '<li>' + esc(f.caption.replace(/。$/, '')) + '。' + esc(f.who) + '，' + esc(f.lic) + '，<a href="' + esc(f.page) + '" rel="noopener">' + esc(f.via || 'Wikimedia Commons') + '</a></li>').join('') + '<li>' + esc(CONFIG.illusCredit) + '</li></ul>' : '<h3>图片</h3><ul class="s-src"><li>' + esc(CONFIG.illusCredit) + '</li></ul>'}
</section>
<nav class="s-next" aria-label="下一篇故事">
<a class="s-nx" href="../${next.slug}/"><span class="s-nl">下一篇 · ${esc(next.label)}</span><b>${esc(next.t)}</b><span class="s-nd">${esc(next.deck)}</span></a>
<a class="s-all" href="../../#stories">全部故事</a>
</nav>
</footer>
</article>
</main>

<footer class="site"><div class="w"><div class="row"><b style="color:var(--ink)">MarketPilot</b><span>把金融市场当作复杂系统来理解</span></div></div></footer>

<button class="totop" id="totop" type="button" aria-label="回到顶部" title="回到顶部（长按可拖动，双击复位）">
  <svg class="ring" viewBox="0 0 62 62" aria-hidden="true"><circle cx="31" cy="31" r="28"/></svg>
  <svg class="ico-up" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>
  <svg class="ico-move" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>
</button>
<div class="totop-tip" id="totop-tip" role="status" aria-live="polite"></div>
<script src="../../assets/totop.js"></script>
<script src="../../assets/story.js"></script>
</body>
</html>
`;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), page);
  return { id: s.id, slug: s.slug, words, minutes, figures: all.length, sections: toc.length };
}

module.exports = { build, parse, SITE };
if (require.main === module) {
  const ids = process.argv.slice(2);
  for (const s of ST.list.filter(x => !ids.length || ids.includes(x.id))) {
    const r = build(s);
    console.log(r.id, '→ stories/' + r.slug + '/', r.words + ' 字', '约 ' + r.minutes + ' 分钟', r.sections + ' 节', r.figures + ' 张图');
  }
}
