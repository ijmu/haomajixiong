/* audit_wordcount.mjs · 统计各内容页正文中文字符数（去标签/脚本/样式） */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');

function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, '');
}
function hanCount(s) {
  const m = s.match(/[\u4e00-\u9fff]/g);
  return m ? m.length : 0;
}
function walk(dir, rel = '') {
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const r = rel ? `${rel}/${name}` : name;
    if (statSync(p).isDirectory()) out.push(...walk(p, r));
    else if (name.endsWith('.html')) out.push(r);
  }
  return out;
}

const rows = [];
for (const rel of walk(WEB)) {
  const han = hanCount(textOf(readFileSync(join(WEB, rel), 'utf8')));
  rows.push({ rel, han });
}
rows.sort((a, b) => a.han - b.han);
for (const r of rows) console.log(`${String(r.han).padStart(6)}  ${r.rel}`);
const ge800 = rows.filter(r => r.han >= 800);
console.log(`\nTOTAL pages=${rows.length}  >=800字=${ge800.length}`);
console.log('>=800:', ge800.map(r => r.rel).join(', '));
