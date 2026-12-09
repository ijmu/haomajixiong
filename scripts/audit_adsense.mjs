/* audit_adsense.mjs · AdSense 提交前全站审计
   ① 内链完整性（href 目标文件存在）② sitemap↔文件双向对账
   ③ ads.txt 精确值 ④ AdSense 加载器+Consent 全站覆盖（404 除外）
   ⑤ 合规页互链（about/privacy/contact/disclaimer 在每页页脚）
   ⑥ 违禁承诺词扫描 ⑦ 全内容页两两相似度中位 */
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const SITE = 'https://laicai.us.ci';
let fail = 0;
const bad = m => { console.log('FAIL', m); fail++; };
const ok = m => console.log(' ok ', m);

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
const pages = walk(WEB);
const html = {};
for (const r of pages) html[r] = readFileSync(join(WEB, r), 'utf8');

/* URL → 文件映射（与 Cloudflare Pages clean-url 口径一致） */
function urlToFile(u) {
  let p = u.replace(SITE, '').split('#')[0].split('?')[0];
  if (p === '/' || p === '') return 'index.html';
  p = p.replace(/^\//, '');
  if (p.endsWith('/')) return `${p}index.html`;
  if (/\.[a-z0-9]+$/i.test(p)) return p;
  return `${p}.html`;
}

/* ① 内链完整性 */
let linkBad = 0, linkTotal = 0;
for (const r of pages) {
  for (const m of html[r].matchAll(/href="(\/[^"]*)"/g)) {
    const u = m[1];
    if (u.startsWith('//')) continue;
    linkTotal++;
    const f = urlToFile(u);
    if (!existsSync(join(WEB, f))) { bad(`内链死链 ${r} → ${u} (期望 ${f})`); linkBad++; }
  }
}
if (!linkBad) ok(`内链 ${linkTotal} 条全通`);

/* ② sitemap 对账 */
const sm = readFileSync(join(WEB, 'sitemap.xml'), 'utf8');
const smUrls = [...sm.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
let smBad = 0;
for (const u of smUrls) if (!existsSync(join(WEB, urlToFile(u)))) { bad(`sitemap 死链 ${u}`); smBad++; }
const smFiles = new Set(smUrls.map(urlToFile));
const NOT_IN_SM = new Set(['404.html', 'haoma-single.html', 'report-gen.html']);
for (const r of pages) if (!NOT_IN_SM.has(r) && !smFiles.has(r)) { bad(`页面未入 sitemap: ${r}`); smBad++; }
if (!smBad) ok(`sitemap ${smUrls.length} 条与文件双向对账一致`);

/* ③ ads.txt */
const ads = readFileSync(join(WEB, 'ads.txt'), 'utf8').trim();
if (ads === 'google.com, pub-5633189368787002, DIRECT, f08c47fec0942fa0') ok('ads.txt 精确值正确');
else bad(`ads.txt 内容异常: ${ads}`);

/* ④ 加载器与 Consent 覆盖 */
let covBad = 0;
for (const r of pages) {
  if (NOT_IN_SM.has(r)) continue;
  if (!html[r].includes('adsbygoogle.js?client=ca-pub-5633189368787002')) { bad(`缺 AdSense 加载器: ${r}`); covBad++; }
  if (!html[r].includes('gtag("consent"')) { bad(`缺 Consent Mode: ${r}`); covBad++; }
  if (!html[r].includes('name="viewport"')) { bad(`缺 viewport: ${r}`); covBad++; }
}
if (!covBad) ok('AdSense 加载器/Consent/viewport 全站覆盖');

/* ⑤ 合规页互链 */
let footBad = 0;
for (const r of pages) {
  if (NOT_IN_SM.has(r)) continue;
  for (const need of ['/about', '/privacy', '/disclaimer', '/terms', '/contact']) {
    if (!html[r].includes(`href="${need}"`)) { bad(`${r} 页脚缺 ${need}`); footBad++; }
  }
  if (!html[r].includes('https://useai.us.ci/')) { bad(`${r} 缺姊妹站互链 useai.us.ci`); footBad++; }
}
if (!footBad) ok('合规五页全站互链 + 姊妹站互链');

/* ⑥ 违禁承诺词（承诺式表述；「不保证/不承诺」等否定式放行） */
const FORBIDDEN = ['改运', '转运', '保证发财', '保证赚钱', '必发财', '稳赚', '包过', '化解灾难', '消灾', '旺财改命'];
let wordBad = 0;
for (const r of pages) {
  const text = html[r].replace(/<[^>]+>/g, '');
  for (const w of FORBIDDEN) {
    let idx = text.indexOf(w);
    while (idx >= 0) {
      const before = text.slice(Math.max(0, idx - 6), idx);
      /* 「知命改运」为 51 数理的传统断语原文（引擎数据表），属民俗文本引用，非承诺表述 */
      if (w === '改运' && text.slice(idx - 2, idx + 2) === '知命改运') continue;
      if (!/(不|勿|没|无|非|别)/.test(before)) { bad(`违禁词「${w}」@${r}: …${text.slice(idx - 12, idx + 12)}…`); wordBad++; }
      idx = text.indexOf(w, idx + 1);
    }
  }
}
if (!wordBad) ok('违禁承诺词扫描干净');

/* ⑦ 相似度中位（内容页：shuli 单数+分段/cichang/tail/guide/about/disclaimer） */
function textOf(h) {
  return h.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, '').replace(/\s+/g, '');
}
function grams(t) { const s = new Set(); for (let i = 0; i + 5 <= t.length; i++) s.add(t.slice(i, i + 5)); return [...s].sort(); }
const contentPages = pages.filter(r => !NOT_IN_SM.has(r) && !['index.html', '404.html', 'report.html', 'privacy.html', 'contact.html'].includes(r));
const gs = contentPages.map(r => ({ r, g: grams(textOf(html[r])) }));
function interCount(a, b) {
  let i = 0, j = 0, n = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { n++; i++; j++; }
    else if (a[i] < b[j]) i++;
    else j++;
  }
  return n;
}
const sims = [];
for (let i = 0; i < gs.length; i++) for (let j = i + 1; j < gs.length; j++) {
  const inter = interCount(gs[i].g, gs[j].g);
  sims.push(inter / (gs[i].g.length + gs[j].g.length - inter));
}
sims.sort((a, b) => a - b);
const median = sims[Math.floor(sims.length / 2)];
const p95 = sims[Math.floor(sims.length * 0.95)];
console.log(`相似度: 内容页 ${gs.length} 页 / ${sims.length} 对，中位 ${median.toFixed(4)}，p95 ${p95.toFixed(4)}，最高 ${sims[sims.length - 1].toFixed(4)}`);
if (median <= 0.15) ok('相似度中位 ≤0.15'); else bad('相似度中位超门');

console.log(fail ? `\n===== 失败 ${fail} 项 =====` : '\n===== AdSense 审计全过 =====');
process.exit(fail ? 1 : 0);
