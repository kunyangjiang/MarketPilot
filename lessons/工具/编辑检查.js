// 编辑质量检查（提示，不是门槛）：node "lessons/工具/编辑检查.js" <课号> [...]
// 在事实与数值检查之后运行。只列出值得人看一眼的地方，没有合格线，永远以 0 退出。
// 机器看不出来的几项（叙事是否连贯、故事与数字与图是否说同一件事、结论是否重复）由人按末尾清单判断。
'use strict';
const fs = require('fs');
const path = require('path');

const LESSONS = path.join(__dirname, '..');
const han = s => (s.match(/[一-鿿]/g) || []).length;

function check(id) {
  const dir = path.join(LESSONS, id);
  const file = fs.existsSync(path.join(dir, `${id} 课文 v1 候选.md`)) ? `${id} 课文 v1 候选.md` : fs.readdirSync(dir).find(n => /课文/.test(n) && /.md$/.test(n) && !/变更/.test(n));
  const md = fs.readFileSync(path.join(dir, file), 'utf8').replace(/\r/g, '');
  const body = md.split(/^---\s*$/m).slice(1).join('\n').split(/^### 参考来源/m)[0];
  const blocks = body.split(/\n\n+/).map(b => b.trim()).filter(Boolean);
  const paras = blocks.filter(b => !/^[#>|\-]/.test(b));
  const lens = paras.map(han);
  const main = paras.join('\n');

  const refs = main.match(/第 ?[\d一二三四五六七八九十]+ ?阶段第 ?[\d一二三四五六七八九十]+ ?课|本阶段第 ?[\d一二三四五六七八九十]+ ?课|第 ?[\d一二三四五六七八九十]+ ?阶段(?:讲|说|里|中)|第 ?[\d一二三四五六七八九十]+ ?课|S\d\d-\d\d/g) || [];
  const terms = main.match(/\*\*[^*]{1,20}\*\*（[A-Za-z][^）]*）/g) || [];
  const names = main.match(/（[A-Z][a-z]+(?: [A-Z][A-Za-z.]*)+）/g) || [];

  const seen = new Map();
  for (const s of body.replace(/\*\*/g, '').split(/[。！？\n]/).map(x => x.trim()).filter(x => han(x) >= 14)) seen.set(s, (seen.get(s) || 0) + 1);
  const dup = [...seen].filter(([, n]) => n > 1).map(([s]) => s.slice(0, 30));

  // 连续几段又长又没有图、题、小标题打断的地方
  let run = 0, longest = 0, where = '', head = '';
  for (const b of blocks) {
    if (/^##/.test(b)) head = b.replace(/^#+ /, '');
    if (/^[#>|]/.test(b)) { run = 0; continue; }
    run += han(b); if (run > longest) { longest = run; where = head; }
  }
  const tables = blocks.filter(b => /^(> )?\|/.test(b)).length;

  console.log(`== ${id}`);
  console.log(`  正文段落 ${paras.length}，字数中位 ${lens.sort((a, b) => a - b)[lens.length >> 1] || 0}，最长 ${Math.max(0, ...lens)}`);
  console.log(`  最长的无图无题连续文字 ${longest} 字（「${where}」一节）`);
  console.log(`  课号式回指 ${refs.length} 处${refs.length ? '：' + [...new Set(refs)].slice(0, 6).join('、') : ''}`);
  console.log(`  带英文的新术语 ${terms.length} 个${terms.length ? '：' + terms.map(t => t.replace(/\*\*|（.*）/g, '')).join('、') : ''}`);
  console.log(`  正文里的外文人名 ${names.length} 处；表格 ${tables} 张`);
  console.log(`  逐字重复的句子 ${dup.length}${dup.length ? '：' + dup.slice(0, 4).join(' / ') : ''}`);
}

for (const id of process.argv.slice(2)) check(id);
console.log(`
人工判断（逐项看，写进核验记录）：
  1. 开场是处境、问题或发现，还是先摆框架
  2. 术语是否在读者需要时才出现；日常词有没有被当术语定义
  3. 相邻几节是否同一个模子
  4. 研究细节是否打断主线（可移到来源或「展开」）
  5. 开场、图、正文、对照表、要点有没有把同一件事说三遍
  6. 故事、人物、时间尺度、算式、图、小题说的是不是同一个场景`);
