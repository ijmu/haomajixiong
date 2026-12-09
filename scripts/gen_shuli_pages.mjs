/* gen_shuli_pages.mjs · 由 web/js/data.js 的 SHULI 数据生成 81 数理长尾静态页
   输出：web/shuli/<1-80>.html + web/shuli/index.html + web/sitemap.xml
   内容口径：数理名/断语/等级全部取自引擎既有数据，不新编断语；
   页面中的算法说明为后四位 mod 80 的算术事实。 */
import { SHULI, numLevel } from '../web/js/data.js';
import { writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const SITE = 'https://laicai.us.ci';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Consent Mode v2 默认拒绝 + AdSense 加载器（与 pngtoolbox / gen_content_pages 同款口径） */
const CONSENT = `<script>window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};window.gtag("consent","default",{ad_storage:"denied",analytics_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",functionality_storage:"granted",security_storage:"granted",wait_for_update:2000});window.gtag("set","ads_data_redaction",true);</script>`;
const ADS = `<!-- Google Funding Choices CMP: paste the AdSense Privacy & messaging tag here once the GDPR message is published. Consent Mode v2 defaults above already deny ad/analytics storage until consent. -->\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5633189368787002" crossorigin="anonymous"></script>`;
const tone = w => (w >= 0.8 ? 'good' : w <= 0.2 ? 'bad' : 'neu');
const TONE_TXT = { good: '吉', neu: '中平', bad: '凶' };

/* 后四位 mod 80 = idx 的示例尾号（算术事实）：idx 本身（idx=80 取 0080/8000 等整除情形） */
function examples(idx) {
  const base = idx === 80 ? [80, 160, 8000, 8080] : [idx, idx + 80, idx + 800, idx + 8000];
  return base.filter(v => v <= 9999).map(v => String(v).padStart(4, '0'));
}

function page(idx) {
  const s = SHULI[idx];
  const lv = numLevel(s.w);
  const t = tone(s.w);
  const prev = idx > 1 ? idx - 1 : 80;
  const next = idx < 80 ? idx + 1 : 1;
  const sameLv = SHULI.map((x, i) => ({ x, i })).filter(o => o.i >= 1 && o.i !== idx && o.x.w === s.w).slice(0, 8);
  const ex = examples(idx);
  const title = `${idx}数理吉凶详解「${s.n}」· 手机尾号数理查询`;
  const desc = `${idx}数理（${s.n}）属${lv}：${s.s}。号码后四位除以80余数得${idx}即属此数，附算法示例与同级数理对照。`;
  const ld = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'Article', headline: title, description: desc, inLanguage: 'zh-CN',
        author: { '@type': 'Organization', name: '号码玄机' },
        mainEntityOfPage: `${SITE}/shuli/${idx}` },
      { '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: '号码吉凶测算', item: `${SITE}/` },
        { '@type': 'ListItem', position: 2, name: '81数理总表', item: `${SITE}/shuli/` },
        { '@type': 'ListItem', position: 3, name: `${idx}数理`, item: `${SITE}/shuli/${idx}` } ] },
      { '@type': 'FAQPage', mainEntity: [
        { '@type': 'Question', name: `手机号码怎么算出${idx}数理？`,
          acceptedAnswer: { '@type': 'Answer', text: `取号码后四位除以80，余数即灵数；余数为${idx}时查81数理表得「${s.n}」。例如尾号${ex.join('、')}均为${idx}数理。` } },
        { '@type': 'Question', name: `${idx}数理是吉是凶？`,
          acceptedAnswer: { '@type': 'Answer', text: `按五格剖象法通行数理表，${idx}数理「${s.n}」属${lv}，断语为「${s.s}」。此为民俗参考，不构成人生决策建议。` } } ] }
    ]
  };
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
${CONSENT}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0b0a10">
<title>${esc(title)} | 号码玄机</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/shuli/${idx}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="号码玄机">
<meta property="og:locale" content="zh_CN">
<meta property="og:url" content="${SITE}/shuli/${idx}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/og.png">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="stylesheet" href="/style.css?v=20261210a">
${ADS}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<div class="bg" aria-hidden="true"><div class="bg-glow"></div></div>
<header class="top top-sub">
  <p class="crumb"><a href="/">号码吉凶测算</a> · <a href="/shuli/">81 数理总表</a></p>
</header>
<main>
  <section class="card sl-hero">
    <div class="sl-big ${t}">${idx}</div>
    <p class="sl-hero-lv ${t}">${esc(lv)}</p>
    <h1 class="sl-hero-name">${idx} 数理 · ${esc(s.n)}</h1>
    <p class="sl-hero-s">「${esc(s.s)}」</p>
    <p class="sl-hero-note">五格剖象法通行数理表 · 81 数理第 ${idx} 数</p>
  </section>

  <section class="card">
    <div class="card-h"><span class="ci">算</span><h2>怎么算出 ${idx} 数理</h2></div>
    <div class="about">
      <p>取手机号码<b>后四位</b>除以 80，余数即灵数；余数为 <b>${idx}</b> 时，对照 81 数理表得「${esc(s.n)}」，属<b>${esc(lv)}</b>。</p>
      <p>示例尾号（后四位）：${ex.map(e => `<b>${e}</b>`).join('、')} —— 这些尾号的灵数都是 ${idx}。</p>
      <p>数理只是四轴之一：本站总评还合参八星数字磁场（34%）、号码形态（22%）与河图五行（18%），同一数理、不同磁场，总评可以完全不同。</p>
    </div>
    <a class="btn-main btn-link" href="/#card-input">测我的号码总评</a>
    <p class="tip">免费测算 · 号码只在本机浏览器计算，不上传。</p>
  </section>

  <section class="card">
    <div class="card-h"><span class="ci">同</span><h2>同为「${esc(lv)}」的数理</h2></div>
    <div class="sl-grid">
      ${sameLv.map(o => `<a class="sl-cell ${tone(o.x.w)}" href="/shuli/${o.i}"><b>${o.i}</b><span>${esc(o.x.n)}</span></a>`).join('\n      ')}
    </div>
    <div class="sl-nav">
      <a href="/shuli/${prev}">← ${prev} 数理 · ${esc(SHULI[prev].n)}</a>
      <a href="/shuli/">全部 81 数理</a>
      <a href="/shuli/${next}">${next} 数理 · ${esc(SHULI[next].n)} →</a>
    </div>
  </section>

  <section class="card report-cta">
    <p class="report-price">¥9.9 <span>深度报告</span></p>
    <p class="report-txt">想看整号的四轴拆解？深度报告逐项解读五维画像、八星磁场、五行补强与选号对比。民俗参考，不保证任何结果。</p>
    <a class="btn-sub btn-link" href="/report">查看报告说明</a>
  </section>
</main>
<footer>
  <p>本站内容为传统民俗数理与数字能量学说法，属<b>文化娱乐参考</b>，不构成任何医学、投资、法律或人生决策建议。号码吉凶不改变现实因果，请勿据此消费或换号。</p>
  <p class="cr"><a href="/">号码吉凶测算</a> · <a href="/shuli/">81 数理总表</a> · <a href="/cichang/">八星磁场</a> · <a href="/tail/">尾号吉凶</a> · <a href="/guide/">选号指南</a> · <a href="/about">关于本站</a> · <a href="/privacy">隐私政策</a> · <a href="/contact">联系我们</a></p>
</footer>
</body>
</html>
`;
}

function indexPage() {
  const groups = [
    ['大吉', 1], ['吉', 0.8], ['半吉', 0.5], ['凶', 0.2], ['大凶', 0]
  ];
  const cells = groups.map(([lv, w]) => {
    const items = SHULI.map((x, i) => ({ x, i })).filter(o => o.i >= 1 && o.x.w === w);
    return `<section class="card">
    <div class="card-h"><span class="ci">${lv[0]}</span><h2>${lv} · ${items.length} 数</h2></div>
    <div class="sl-grid">
      ${items.map(o => `<a class="sl-cell ${tone(w)}" href="/shuli/${o.i}"><b>${o.i}</b><span>${esc(o.x.n)}</span></a>`).join('\n      ')}
    </div>
  </section>`;
  }).join('\n  ');
  const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage',
    name: '81数理吉凶总表', description: '五格剖象法81数理全表：1-80数理吉凶等级、断语与逐数详解入口。',
    url: `${SITE}/shuli/`, inLanguage: 'zh-CN' };
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
${CONSENT}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0b0a10">
<title>81数理吉凶总表 · 1-80数理详解 | 号码玄机</title>
<meta name="description" content="五格剖象法81数理全表：1-80数理按大吉/吉/半吉/凶/大凶分组，每数附断语与独立详解页。手机号码后四位除以80余数查表。">
<link rel="canonical" href="${SITE}/shuli/">
<meta property="og:type" content="website">
<meta property="og:site_name" content="号码玄机">
<meta property="og:locale" content="zh_CN">
<meta property="og:url" content="${SITE}/shuli/">
<meta property="og:title" content="81数理吉凶总表 · 1-80数理详解">
<meta property="og:description" content="1-80数理吉凶分组全表，每数附断语与详解。">
<meta property="og:image" content="${SITE}/og.png">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="stylesheet" href="/style.css?v=20261210a">
${ADS}
<script type="application/ld+json">${JSON.stringify(ld)}</script>
</head>
<body>
<div class="bg" aria-hidden="true"><div class="bg-glow"></div></div>
<header class="top">
  <div class="mark">☯︎</div>
  <h1>81 数理总表</h1>
  <p class="tag">后四位 ÷ 80 · 余数查表</p>
</header>
<main>
  <section class="card">
    <div class="about">
      <p>81 数理源于五格剖象法：取号码后四位除以 80，余数为灵数（整除取 80），对照下表得吉凶等级。点任意数理进入详解页。</p>
      <p>数理占本站总评权重 26%，与八星磁场、号码形态、河图五行合参。<a href="/#card-input">直接测我的号码 →</a></p>
    </div>
  </section>
  ${cells}
</main>
<footer>
  <p>本站内容为传统民俗数理说法，属<b>文化娱乐参考</b>，不构成任何决策建议。</p>
  <p class="cr"><a href="/">号码吉凶测算</a> · <a href="/cichang/">八星磁场</a> · <a href="/tail/">尾号吉凶</a> · <a href="/guide/">选号指南</a> · <a href="/report">深度报告</a> · <a href="/about">关于本站</a> · <a href="/privacy">隐私政策</a> · <a href="/contact">联系我们</a></p>
</footer>
</body>
</html>
`;
}

mkdirSync(join(WEB, 'shuli'), { recursive: true });
for (let i = 1; i <= 80; i++) writeFileSync(join(WEB, 'shuli', `${i}.html`), page(i));
writeFileSync(join(WEB, 'shuli', 'index.html'), indexPage());

/* sitemap 单源在 gen_content_pages.mjs（覆盖全站），此处不再写，避免双源漂移 */
console.log('generated 80 shuli pages + index (sitemap: run gen_content_pages.mjs)');
