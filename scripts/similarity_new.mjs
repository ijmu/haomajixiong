/* similarity_new.mjs · 新长尾页两两 5-gram Jaccard 相似度自查
   口径：剥脚本/样式/标签后取可见文本，字符 5-gram 集合 Jaccard；
   范围：cichang 8 + tail 10 + guide 6 = 24 页，276 对，报中位与最高 5 对 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const files = [
  ...['tianyi', 'yannian', 'shengqi', 'fuwei', 'jueming', 'wugui', 'liusha', 'huohai'].map(s => `cichang/${s}.html`),
  ...Array.from({ length: 10 }, (_, d) => `tail/${d}.html`),
  ...['shouji-weihao-jixiong', 'baozi-shunzi-duizi', 'wuxing-buji', 'weishenme-buyiyang', 'huanhau-qian', 'shouji-hao-jixiong-zenme-suan'].map(s => `guide/${s}.html`)
];
function text(f) {
  return readFileSync(join(WEB, f), 'utf8')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/<style[\s\S]*?<\/style>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, '');
}
function grams(t) {
  const s = new Set();
  for (let i = 0; i + 5 <= t.length; i++) s.add(t.slice(i, i + 5));
  return s;
}
const pages = files.map(f => ({ f, g: grams(text(f)), len: text(f).length }));
const pairs = [];
for (let i = 0; i < pages.length; i++) for (let j = i + 1; j < pages.length; j++) {
  const a = pages[i].g, b = pages[j].g;
  let inter = 0;
  for (const x of a) if (b.has(x)) inter++;
  pairs.push({ a: pages[i].f, b: pages[j].f, j: inter / (a.size + b.size - inter) });
}
pairs.sort((x, y) => x.j - y.j);
const median = pairs[Math.floor(pairs.length / 2)].j;
console.log(`pages=${pages.length} pairs=${pairs.length}`);
console.log(`text lengths: min=${Math.min(...pages.map(p => p.len))} max=${Math.max(...pages.map(p => p.len))}`);
console.log(`median 5-gram Jaccard = ${median.toFixed(4)} (gate <= 0.15: ${median <= 0.15 ? 'PASS' : 'FAIL'})`);
console.log('top 5 most similar:');
for (const p of pairs.slice(-5).reverse()) console.log(`  ${p.j.toFixed(4)}  ${p.a} ~ ${p.b}`);
