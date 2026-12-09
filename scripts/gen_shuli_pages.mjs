/* gen_shuli_pages.mjs · 由 web/js/data.js 的 SHULI 数据生成 81 数理长尾静态页
   输出：web/shuli/<1-80>.html + web/shuli/index.html + web/sitemap.xml
   内容口径：数理名/断语/等级全部取自引擎既有数据，不新编断语；
   页面中的算法说明为后四位 mod 80 的算术事实。 */
import { SHULI, numLevel } from '../web/js/data.js';
import { COMMENTARY } from './shuli_commentary.mjs';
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

/* 吉凶分段（分段详解页 + 单数页回链） */
const SEGMENTS = [
  { slug: 'daji', name: '大吉数理段', ws: [1], tone: 'good',
    intro: '81 数理按吉凶权重分五档，大吉档权重为 1，是数理轴的满分段。本段共 25 数，传统解读清一色偏向开创、顺遂、福寿与名望：太极、三才、五行、六爻是格局之吉，旱苗逢雨、春日牡丹、旭日东升是势头之吉，福寿、厚重、掘藏得金是实利之吉，明月中天、升天、猛虎出林是威望之吉。大吉段的共同点是「吉法明确」——每数的吉都有具体落点（财、名、人缘、家宅），选号时可按用途对号入座，而不是笼统追「大吉」二字。',
    advice: '选号时落大吉灵数只是第一步：数理轴占总评 26%，大吉灵数贡献的是满分数理分，但收尾磁场若入凶星、五行若缺行严重，总评照样会被拖住。正确顺序是先在本段按用途挑灵数（经营看 24 掘藏得金、32 宝马金鞍，品牌看 21 明月中天、33 升天，家庭看 15 福寿、67 家道昌隆），再倒推后四位，最后核对收尾组星名与五行分布。大吉段内部也忌贪多：灵数大吉而全号数字种类过少，形态分会被拉低，结构均衡的大吉号才耐看。' },
  { slug: 'ji', name: '吉数理段', ws: [0.8], tone: 'good',
    intro: '吉档权重 0.8，共 9 数：刚毅、坚刚、刚强、铁镜重磨、荣俊、智谋、高楼望月、富贵荣华、寒雪青松。这一段的吉法与大吉段不同——大吉多靠格局与时势，吉段多靠「人」：刚毅与坚刚靠意志，荣俊与智谋靠才智，铁镜重磨与寒雪青松靠后劲，高楼望月靠文昌静气。传统解读里，吉段是「努力型吉数」：底子好，但吉气要靠持续投入才能兑现，不像大吉段那样顺势而为。',
    advice: '吉段灵数适合正在积累期、靠专业与坚持吃饭的人：数理分 86 分（30+0.8×70），与大吉只差 14 分，在总评里折算约 3.6 分——磁场收尾入吉星完全补得回来。选号时若大吉灵数的候选号磁场结构差，不如选吉段灵数但磁场、五行双优的号。吉段内部按路径挑：攻坚选 7、17，守业选 8，文职选 35，经营选 39，先难后荣的转型期选 57 或 18。' },
  { slug: 'banji', name: '半吉数理段', ws: [0.5], tone: 'neu',
    intro: '半吉档权重 0.5，共 13 数：非运、磨铁成针、退安、转变、小舟入海、盛衰交加、外祥内患、晚行遇月、石上藏玉、志高力微、退守、家庭有悦、晚苦。半吉段的传统解读有一个共同结构——「吉凶参半、成败在人」：小舟入海讲体量与野心的匹配，盛衰交加讲周期，转变讲顺境留后手，退守与退安讲以退为进。这一段不是「不好」，而是「不稳定」：同样的灵数，准备充分时是转机，麻痹大意时是险情。',
    advice: '灵数落半吉段的号码，数理分 65 分（30+0.5×70），在总评里比大吉少约 9 分，磁场与形态两轴完全可以补回。已有号码落半吉段不必换号：把该数的传统提醒当作行为纪律即可（转变防松懈、晚苦防口舌、退守保现金流）。选号阶段则建议同尾号优先大吉与吉段灵数，半吉段作备选——尤其是尾号可选灵数里有大吉时，没有理由先挑半吉。' },
  { slug: 'xiong', name: '凶数理段', ws: [0.2, 0], tone: 'bad',
    intro: '凶档权重 0.2 与大凶档权重 0 合为凶段，共 33 数。这一段的传统解读各有各的「凶法」：两仪、秋草逢霜是时运未至，掘井无泉、磨铁成针式使错力，散财、非业是财路漏损，罗网系身、进退失据是局势被困，阔水浮萍、骨肉分离是根基与连接问题。把凶段读成「判决」是误读：传统数理的凶段本质是一张问题清单，每条凶都对应一个具体的结构性提醒，读懂凶法，恰好知道该补什么。',
    advice: '号码灵数落凶段，先看整号：数理轴只占 26%，大凶灵数数理分 30 分，与大吉差约 18 分总评——磁场收尾入天医、延年等吉星，五行俱全，形态分扎实，整号完全可以是中上结构。本站引擎的评级分布里，灵数大凶但总评 B 级以上的号码并不少见。选号阶段则明确建议避开凶段灵数：每个尾号都有 8 个可选灵数，吉面选择足够多，没有理由在凶段里挑。已在用号码落凶段的，把对应提醒转成行为纪律，比换号划算得多——换号成本账见选号指南。' }
];

/* 等级口径长文（误读与边界节，按权重取文；每数另有专属句拼入，避免全站同文） */
const LEVEL_NOTES = {
  '1': '大吉档最常见的误读是把「大吉」当成免检标签：数理轴满分只贡献总评的 26%，收尾组若入绝命、五鬼等凶星，整号照样可能落在中下。传统解读对大吉数的表述其实克制——每数的大吉都绑定具体落点（财、名、人缘、家宅），落点对不上用途时，大吉的实际参考价值会打折。选号时先按用途在本段挑数，再核对磁场与五行，比笼统追大吉二字可靠。',
  '0.8': '吉档常被低估：它与大吉只差 14 分数理分，折算到总评约 3.6 分，一组吉星收尾完全补得回来。吉档的传统意象多与「人」的投入绑定——意志、才智、后劲、静气，这类数更像提醒而不是许诺：底子好，但吉气要靠持续投入兑现。读吉档数理时，重点看它的意象路径与你的职业节奏是否同向，同向才是加分项。',
  '0.5': '半吉档最常见的误读是当成「不好」：半吉的传统结构是「吉凶参半、成败在人」，它给的是不稳定信号，不是坏结果。同样的半吉灵数，准备充分时是转机，麻痹大意时是险情。数理分 65 分与大吉差约 9 分总评，磁场与形态两轴可以补回。已有号码落半吉段，不必换号，把该数的提醒转成行为纪律即可；选号阶段则同尾号优先吉面灵数。',
  '0.2': '凶档最常见的误读是当成判决：传统数理的凶本质是一张问题清单，每条凶都对应一个具体的结构性提醒，读懂凶法恰好知道该补什么。数理轴只占总评 26%，凶档灵数配上吉星收尾与五行俱全，整号完全可以是中上结构。选号阶段建议避开凶档灵数（每个尾号都有 8 个可选灵数，吉面选择足够多）；已在用号码落凶档，把提醒转成纪律比换号划算。',
  '0': '大凶档最容易被读成恐吓式结论，这恰好是传统数理最忌讳的读法：大凶数的断语大多在描述一种「结构失衡」（使错力、根基松、局势困），描述的是状态而不是命运。数理分 30 分与大吉差约 18 分总评，磁场收尾入天医、延年，五行俱全，形态扎实，整号仍可中上。选号阶段明确避开大凶灵数；已在用号码落大凶，先看整号四轴再决定，不要只凭一个灵数换号。'
};

function page(idx) {
  const s = SHULI[idx];
  const lv = numLevel(s.w);
  const t = tone(s.w);
  const cm = COMMENTARY[idx];
  const seg = SEGMENTS.find(g => g.ws.includes(s.w));
  /* 同尾号可命中的全部灵数（后四位个位固定为 idx%10 时，余数只能是这 8 个值） */
  const tailDigit = idx % 10;
  const siblings = [0, 1, 2, 3, 4, 5, 6, 7].map(k => { const v = tailDigit + k * 10; return v % 80 === 0 ? 80 : v % 80; });
  const sibGood = siblings.filter(i => SHULI[i].w >= 0.8);
  const sibBad = siblings.filter(i => SHULI[i].w <= 0.2);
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
<meta name="google-site-verification" content="0TBhpUE-L2VQR8fAB-SYRrNEBP-UvGDUBbsM5ufddM4">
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
<link rel="stylesheet" href="/style.css?v=20261210c">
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
    <a class="btn-main btn-link" href="/?shuli=${idx}&src=shuli-${idx}">用这个数理测我的尾号</a>
    <p class="tip">免费测算 · 号码只在本机浏览器计算，不上传。点开将预填一个 ${idx} 数理示例号并自动测算，可换成你的号码。</p>
  </section>

  <div class="ad-slot" data-ad-pos="content-mid" aria-hidden="true"></div>

  <section class="card">
    <div class="card-h"><span class="ci">解</span><h2>${idx} 数理详解：${esc(s.n)}</h2></div>
    <div class="about">
      <p><b>提要：</b>${esc(cm.s)}</p>
${cm.p.map(p => `      <p>${esc(p)}</p>`).join('\n')}
      <p>以上为传统数理的意象解读，属民俗文化参考；${idx} 数理所属的<a href="/shuli/${seg.slug}">${esc(seg.name)}</a>有全段对照与选号建议。数理分 = 30 + 权重 × 70，本数权重 ${s.w}，数理分 ${30 + s.w * 70} 分。</p>
    </div>
  </section>

  <section class="card">
    <div class="card-h"><span class="ci">配</span><h2>${idx} 数理与尾号 ${tailDigit} 的配合</h2></div>
    <div class="about">
      <p>${idx} 数理的号码有一个算术上的硬约束：后四位除以 80 余 ${idx}，个位必然是 <b>${tailDigit}</b>，也就是说 ${idx} 数理的号码尾号只能是 ${tailDigit}。反过来，尾号 ${tailDigit} 的号码灵数只能落在 8 个值里：${siblings.map(i => `<a href="/shuli/${i}">${i} ${esc(SHULI[i].n)}</a>（${esc(numLevel(SHULI[i].w))}）`).join('、')}。这 8 个灵数里吉面（大吉与吉）有 ${sibGood.length} 个${sibGood.length ? `（${sibGood.join('、')}）` : ''}，凶面（凶与大凶）有 ${sibBad.length} 个${sibBad.length ? `（${sibBad.join('、')}）` : ''}，${idx} 在其中属${esc(lv)}。</p>
      <p>这条约束的实用价值在选号顺序：先定尾号等于先把灵数候选从 80 个压缩到 8 个。想要尾号 ${tailDigit} 又想要吉面灵数，就在上面 ${sibGood.length} 个吉面灵数里挑，再倒推后四位（灵数加 80 的倍数、补足四位），最后核对收尾两位的磁场星名。尾号 ${tailDigit} 本身的寓意与收尾组合见<a href="/tail/${tailDigit}">尾号 ${tailDigit} 吉凶详解</a>；${idx} 数理配上不同收尾星时整号差异有多大，用<a href="/?shuli=${idx}&src=shuli-${idx}">首页测算</a>换几个后四位即可对比，引擎会给出四轴拆解。</p>
    </div>
  </section>

  <section class="card">
    <div class="card-h"><span class="ci">界</span><h2>读 ${idx} 数理的误读与边界</h2></div>
    <div class="about">
      <p>${esc(LEVEL_NOTES[String(s.w)])}</p>
      <p>具体到 ${idx}「${esc(s.n)}」：断语「${esc(s.s)}」描述的是意象方向，不是结果保证。${esc(cm.s)}把这段意象当作自查清单使用——哪一条与你的现状对得上，就在哪一条上做行为调整；对不上的部分不必硬套。号码不改变现实因果，本站全部解读为民俗文化参考，换号、消费等实际决策请以现实成本与需求为准，编辑部在<a href="/guide/huanhau-qian">换号前先算这笔账</a>里列过换号的真实成本构成。</p>
    </div>
  </section>

  <section class="card">
    <div class="card-h"><span class="ci">问</span><h2>${idx} 数理常见问题</h2></div>
    <div class="about">
      <p><b>问：手机号码怎么算出 ${idx} 数理？</b><br>取号码后四位除以 80，余数即灵数；余数为 ${idx} 时查 81 数理表得「${esc(s.n)}」。例如尾号 ${ex.join('、')} 均为 ${idx} 数理。注意整除时余数取 80，不取 0。</p>
      <p><b>问：${idx} 数理是吉是凶？</b><br>按五格剖象法通行数理表，${idx} 数理「${esc(s.n)}」属${esc(lv)}，断语为「${esc(s.s)}」，数理分 ${30 + s.w * 70} 分（30 + 权重 ${s.w} × 70）。数理只占本站总评 26%，整号吉凶还要看八星磁场、号码形态与河图五行。</p>
      <p><b>问：号码灵数是 ${idx}，要不要换号？</b><br>先看整号四轴再决定：${idx} 属${esc(lv)}，${s.w >= 0.8 ? '数理面已占优，换号的边际收益主要来自磁场与形态两轴，多数情况下不值得为数理换号' : s.w === 0.5 ? '数理面中平，磁场收尾入吉星、五行俱全时整号可以中上，先测整号再谈换号' : '数理面偏弱，但磁场与形态两轴可补回大半，先用首页测算看整号评级，评级在 C 级以上不必因灵数换号'}。换号要付出绑定迁移、联系人通知等真实成本，决策方法见<a href="/guide/">选号指南</a>。</p>
    </div>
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
    <p class="report-price">免费 <span>深度预览</span></p>
    <p class="report-txt">想看整号的四轴拆解？测算后生成你的专属预览：弱项首节免费全文，主导磁场与五行缺口先看标题与首句。深度报告即将开通。民俗参考，不保证任何结果。</p>
    <a class="btn-sub btn-link" href="/report">查看报告说明</a>
  </section>

  <div class="ad-slot" data-ad-pos="content-footer" aria-hidden="true"></div>
</main>
<footer>
  <p>本站内容为传统民俗数理与数字能量学说法，属<b>文化娱乐参考</b>，不构成任何医学、投资、法律或人生决策建议。号码吉凶不改变现实因果，请勿据此消费或换号。</p>
  <p class="cr"><a href="/">号码吉凶测算</a> · <a href="/shuli/">81 数理总表</a> · <a href="/cichang/">八星磁场</a> · <a href="/tail/">尾号吉凶</a> · <a href="/guide/">选号指南</a> · <a href="/about">关于本站</a> · <a href="/privacy">隐私政策</a> · <a href="/disclaimer">免责声明</a> · <a href="/terms">服务条款</a> · <a href="/contact">联系我们</a> · <a href="https://useai.us.ci/" target="_blank" rel="noopener">周公解梦</a></p>
</footer>
</body>
</html>
`;
}

function segmentPage(seg) {
  const items = SHULI.map((x, i) => ({ x, i })).filter(o => o.i >= 1 && seg.ws.includes(o.x.w));
  const lvNames = seg.ws.map(w => numLevel(w)).join(' / ');
  const title = `81数理${seg.name}详解 · ${items.length}个${lvNames}数理吉凶与选号建议`;
  const desc = `81数理${seg.name}（${lvNames}）共${items.length}数：逐数断语、意象解读与选号建议，号码后四位除以80余数落本段时查此页。`;
  const entries = items.map(o => `    <section class="card">
    <div class="card-h"><span class="ci">${o.i}</span><h2><a href="/shuli/${o.i}">${o.i} 数理 · ${esc(o.x.n)}</a></h2></div>
    <div class="about">
      <p>「${esc(o.x.s)}」——${esc(COMMENTARY[o.i].s)}</p>
      <p>${esc(COMMENTARY[o.i].p[0])}<a href="/shuli/${o.i}">读 ${o.i} 数理详解 →</a></p>
    </div>
  </section>`).join('\n');
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'Article', headline: title, description: desc, inLanguage: 'zh-CN',
      author: { '@type': 'Organization', name: '号码玄机编辑部', url: `${SITE}/about` },
      mainEntityOfPage: `${SITE}/shuli/${seg.slug}` },
    { '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: '号码吉凶测算', item: `${SITE}/` },
      { '@type': 'ListItem', position: 2, name: '81数理总表', item: `${SITE}/shuli/` },
      { '@type': 'ListItem', position: 3, name: seg.name, item: `${SITE}/shuli/${seg.slug}` } ] },
    { '@type': 'FAQPage', mainEntity: [
      { '@type': 'Question', name: `号码灵数落${seg.name}是什么意思？`,
        acceptedAnswer: { '@type': 'Answer', text: `取号码后四位除以80，余数为灵数；余数落在本段${items.length}个数理之一时，即属${seg.name}（${lvNames}）。数理只占本站总评26%，还要与八星磁场、号码形态、河图五行合参。` } },
      { '@type': 'Question', name: `${seg.name}选号要注意什么？`,
        acceptedAnswer: { '@type': 'Answer', text: seg.advice } } ] } ] };
  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
${CONSENT}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="google-site-verification" content="0TBhpUE-L2VQR8fAB-SYRrNEBP-UvGDUBbsM5ufddM4">
<meta name="theme-color" content="#0b0a10">
<title>${esc(title)} | 号码玄机</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${SITE}/shuli/${seg.slug}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="号码玄机">
<meta property="og:locale" content="zh_CN">
<meta property="og:url" content="${SITE}/shuli/${seg.slug}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:image" content="${SITE}/og.png">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="stylesheet" href="/style.css?v=20261210c">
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
    <p class="sl-hero-lv ${seg.tone}">${esc(lvNames)}</p>
    <h1 class="sl-hero-name">81数理${esc(seg.name)}详解 · ${items.length} 数</h1>
    <p class="sl-hero-s">后四位 ÷ 80 · 余数落本段查此页</p>
  </section>

  <section class="card">
    <div class="card-h"><span class="ci">段</span><h2>本段总览</h2></div>
    <div class="about">
      <p>${esc(seg.intro)}</p>
      <p>本段数理：${items.map(o => `<a href="/shuli/${o.i}">${o.i} ${esc(o.x.n)}</a>`).join(' · ')}</p>
    </div>
  </section>

${entries}

  <section class="card">
    <div class="card-h"><span class="ci">选</span><h2>本段选号建议</h2></div>
    <div class="about"><p>${esc(seg.advice)}</p></div>
    <a class="btn-main btn-link" href="/?shuli=${items[0].i}&src=shuli-${seg.slug}">测一个本段数理的号码</a>
    <p class="tip">免费测算 · 号码只在本机浏览器计算，不上传。</p>
  </section>

  <div class="ad-slot" data-ad-pos="content-mid" aria-hidden="true"></div>

  <section class="card">
    <div class="card-h"><span class="ci">段</span><h2>其他分段</h2></div>
    <div class="sl-grid">
      ${SEGMENTS.filter(g => g.slug !== seg.slug).map(g => `<a class="sl-cell ${g.tone}" href="/shuli/${g.slug}"><b>${esc(g.name.replace('数理段', ''))}</b><span>${SHULI.filter((x, i) => i >= 1 && g.ws.includes(x.w)).length} 数</span></a>`).join('\n      ')}
    </div>
    <div class="sl-nav"><a href="/shuli/">全部 81 数理</a><a href="/guide/wuge-pouxiang-yuanli">五格剖象法原理</a><a href="/guide/">选号指南</a></div>
  </section>

  <div class="ad-slot" data-ad-pos="content-footer" aria-hidden="true"></div>
</main>
<footer>
  <p>本站内容为传统民俗数理与数字能量学说法，属<b>文化娱乐参考</b>，不构成任何医学、投资、法律或人生决策建议。号码吉凶不改变现实因果，请勿据此消费或换号。</p>
  <p class="cr"><a href="/">号码吉凶测算</a> · <a href="/shuli/">81 数理总表</a> · <a href="/cichang/">八星磁场</a> · <a href="/tail/">尾号吉凶</a> · <a href="/guide/">选号指南</a> · <a href="/about">关于本站</a> · <a href="/privacy">隐私政策</a> · <a href="/disclaimer">免责声明</a> · <a href="/terms">服务条款</a> · <a href="/contact">联系我们</a> · <a href="https://useai.us.ci/" target="_blank" rel="noopener">周公解梦</a></p>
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
<link rel="stylesheet" href="/style.css?v=20261210c">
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
      <p>按吉凶分段读：<a href="/shuli/daji">大吉数理段</a>（25 数）· <a href="/shuli/ji">吉数理段</a>（9 数）· <a href="/shuli/banji">半吉数理段</a>（13 数）· <a href="/shuli/xiong">凶数理段</a>（33 数），每段有逐数解读与选号建议。五格剖象法的来历与算法见<a href="/guide/wuge-pouxiang-yuanli">原理详解</a>。</p>
      <p>数理占本站总评权重 26%，与八星磁场、号码形态、河图五行合参。<a href="/?src=shuli-index">直接测我的号码 →</a></p>
    </div>
  </section>

  <section class="card">
    <div class="card-h"><span class="ci">法</span><h2>81 数理的算法与读法</h2></div>
    <div class="about">
      <p>81 数理出自五格剖象法（熊崎式姓名学）对笔画数的吉凶归纳，移植到号码测算时取<b>后四位除以 80 的余数</b>为灵数：余数 1–80 对照下表，整除取 80。之所以除以 80 而不是 81，是因为通行数理表实际列 1–80 共八十个灵数（「81」是含总格在内的传统称呼），后四位的取值空间 0000–9999 用模 80 折叠后每个灵数出现的机会均等，不会系统性偏向某些数。</p>
      <p>读表时有三条纪律。其一，<b>先看等级再看断语</b>：大吉（25 数）、吉（9 数）、半吉（13 数）、凶（20 数）、大凶（13 数）五档先定性，断语再给意象方向，顺序反了容易被个别好听的数名带偏。其二，<b>灵数与尾号绑定</b>：后四位个位决定灵数个位，尾号为 d 的号码灵数只能是 d、d+10、…、d+70 八个值（80 归入尾号 0 组），选号时先定尾号等于把候选压缩到 8 个。其三，<b>数理不单独定吉凶</b>：本站总评中数理占 26%，八星磁场 34%、号码形态 22%、河图五行 18%，灵数大吉而收尾入凶星的号码，总评照样可能中下。</p>
      <p>本站数理分的换算口径：数理分 = 30 + 权重 × 70，大吉 100 分、吉 86 分、半吉 65 分、凶 44 分、大凶 30 分。权重表取通行五格剖象数理的吉凶归类，逐数意象解读为编辑部按传统断语展开的民俗参考，不新编断语、不承诺结果。五格剖象法的来历、五行配数与移植到号码的取舍，见<a href="/guide/wuge-pouxiang-yuanli">五格剖象法原理详解</a>；按吉凶分段的逐数解读与选号建议见上方四个分段页。</p>
      <p>查表时的常见疑问：其一，余数为 0 时取 80「遁世之数」，不要取 0 查表（表中无 0 号灵数）。其二，数理只看后四位，与前三位号段、中间四位无关，换号段不改变灵数。其三，同一灵数在不同号码里数理分相同，整号差异来自磁场、形态与五行三轴——这正是本站坚持四轴合参、不单凭灵数下结论的原因。把本页当作词典使用即可：先算灵数，再点进对应数理页读意象与边界，最后用首页测算看整号。</p>
    </div>
  </section>

  <div class="ad-slot" data-ad-pos="content-mid" aria-hidden="true"></div>
  ${cells}

  <div class="ad-slot" data-ad-pos="content-footer" aria-hidden="true"></div>
</main>
<footer>
  <p>本站内容为传统民俗数理说法，属<b>文化娱乐参考</b>，不构成任何决策建议。</p>
  <p class="cr"><a href="/">号码吉凶测算</a> · <a href="/cichang/">八星磁场</a> · <a href="/tail/">尾号吉凶</a> · <a href="/guide/">选号指南</a> · <a href="/report">深度报告</a> · <a href="/about">关于本站</a> · <a href="/privacy">隐私政策</a> · <a href="/disclaimer">免责声明</a> · <a href="/terms">服务条款</a> · <a href="/contact">联系我们</a> · <a href="https://useai.us.ci/" target="_blank" rel="noopener">周公解梦</a></p>
</footer>
</body>
</html>
`;
}

mkdirSync(join(WEB, 'shuli'), { recursive: true });
for (let i = 1; i <= 80; i++) writeFileSync(join(WEB, 'shuli', `${i}.html`), page(i));
for (const seg of SEGMENTS) writeFileSync(join(WEB, 'shuli', `${seg.slug}.html`), segmentPage(seg));
writeFileSync(join(WEB, 'shuli', 'index.html'), indexPage());

/* sitemap 单源在 gen_content_pages.mjs（覆盖全站），此处不再写，避免双源漂移 */
console.log('generated 80 shuli pages + index (sitemap: run gen_content_pages.mjs)');
