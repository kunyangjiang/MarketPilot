/* Pilot 母站桥接：把同目录 bridge.js 内联进每一页的 <head>，并在页头最左放「回 Pilot」入口。
 *
 *   课程页（lesson-build/assemble.js）和故事页（story-build/build.js）生成时从这里取 HEAD、ENTRY；
 *   手写的页面（首页、404、S02-02、泡沫实验室）用下面的命令同步：
 *     node site/tools/pilot-bridge/inline.js
 *   已有的桥接脚本和入口会整段换成最新的，没有就补上。同样的输入总是得到同样的输出。
 *
 * bridge.js 六个站完全相同，只有 NAME 不同；改动只在 bridge.js 里做，再重新生成全部页面。
 * 脚本内联、同步执行，紧跟在 <meta name="robots"> 之后、样式表之前：从母站进来时第一帧就是幕布，不会先闪出本站页面。 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const SRC = fs.readFileSync(path.join(__dirname, 'bridge.js'), 'utf8').replace(/\r/g, '').trim();
const hub = SRC.match(/HUB = '([^']+)'/)[1], name = SRC.match(/NAME = '([^']+)'/)[1];
const HREF = hub + '?from=' + name;

const HEAD = '<script id="pilot-bridge">\n' + SRC + '\n</script>';
const ENTRY = '<a class="pilot" href="' + HREF + '" onclick="PilotBridge.back(event)" aria-label="返回 Pilot">' +
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg>' +
  '<span>Pilot</span></a>';

/* 手写页面：桥接脚本放在 <meta name="robots"> 之后，入口放在页头的标志之前 */
const PAGES = ['index.html', '404.html', 'lessons/S02-02/index.html', 'lab/bubble/index.html'];
function apply(html) {
  const eol = html.includes('\r\n') ? '\r\n' : '\n'; // 工作区里有的文件是 CRLF：按 LF 处理，写回时保持原样
  html = html.replace(/\r\n/g, '\n');
  html = html.replace(/<script id="pilot-bridge">[\s\S]*?<\/script>\n/, '');
  html = html.replace(/(<meta name="robots"[^>]*>\n)/, (m, a) => a + HEAD + '\n');
  if (!html.includes(HEAD)) throw new Error('没找到 <meta name="robots">，桥接脚本没放上');
  html = html.replace(/<a class="pilot" [^>]*>[\s\S]*?<\/a>\s*/, '');
  html = html.replace(/(<header class="top"><div class="w">\s*)(<a class="logo")/, (m, a, b) => a + ENTRY + (/\n\s*$/.test(a) ? a.slice(a.lastIndexOf('\n')) : '') + b);
  if (!html.includes(ENTRY)) throw new Error('页头里没找到标志，入口没放上');
  return eol === '\n' ? html : html.replace(/\n/g, eol);
}

module.exports = { HEAD, ENTRY, HREF, PAGES, apply };
if (require.main === module) {
  const SITE = path.resolve(__dirname, '..', '..');
  for (const p of PAGES) {
    const f = path.join(SITE, p), before = fs.readFileSync(f, 'utf8'), after = apply(before);
    if (after !== before) fs.writeFileSync(f, after);
    console.log((after !== before ? '已更新 ' : '无变化 ') + p);
  }
}
