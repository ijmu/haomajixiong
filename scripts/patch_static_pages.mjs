/* patch_static_pages.mjs · 存量静态页补 Consent/AdSense/CSS版本/内链（幂等，可重跑） */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const CONSENT = `<script>window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments)};window.gtag("consent","default",{ad_storage:"denied",analytics_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",functionality_storage:"granted",security_storage:"granted",wait_for_update:2000});window.gtag("set","ads_data_redaction",true);</script>`;
const ADS = `<!-- Google Funding Choices CMP: paste the AdSense Privacy & messaging tag here once the GDPR message is published. Consent Mode v2 defaults above already deny ad/analytics storage until consent. -->\n<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5633189368787002" crossorigin="anonymous"></script>`;

function patch(file, { ads = true, extra } = {}) {
  const p = join(WEB, file);
  let h = readFileSync(p, 'utf8');
  if (!h.includes('gtag("consent"')) h = h.replace('<head>', `<head>\n${CONSENT}`);
  if (ads && !h.includes('adsbygoogle.js')) h = h.replace('</head>', `${ADS}\n</head>`);
  h = h.replace(/style\.css\?v=[0-9a-z]+/g, 'style.css?v=20261210c');
  /* 免责声明内链（幂等）：隐私政策链接后补 /disclaimer */
  if (h.includes('href="/privacy"') && !h.includes('href="/disclaimer"')) {
    h = h.replace('<a href="/privacy">隐私政策</a>', '<a href="/privacy">隐私政策</a> · <a href="/disclaimer">免责声明</a>');
  }
  /* 服务条款内链（幂等）：免责声明链接后补 /terms，页脚五链 */
  if (h.includes('href="/disclaimer"') && !h.includes('href="/terms"')) {
    h = h.replace('<a href="/disclaimer">免责声明</a>', '<a href="/disclaimer">免责声明</a> · <a href="/terms">服务条款</a>');
  }
  /* 姊妹站互链（幂等）：页脚联系我们后补周公解梦 */
  if (h.includes('href="/contact">联系我们</a></p>') && !h.includes('useai.us.ci')) {
    h = h.replace('<a href="/contact">联系我们</a></p>', '<a href="/contact">联系我们</a> · <a href="https://useai.us.ci/" target="_blank" rel="noopener">周公解梦</a></p>');
  }
  if (extra) h = extra(h);
  writeFileSync(p, h);
  console.log('patched', file);
}

patch('index.html', { extra: h => {
  h = h.replace('<p class="cr">号码玄机 · 纯前端本地计算 · 无后端 · 无追踪</p>',
    '<p class="cr">号码玄机 · 纯前端本地计算 · 号码不上传</p>');
  h = h.replace('<p class="cr"><a href="/shuli/">81 数理总表</a> · <a href="/report">深度报告</a> · <a href="/privacy">隐私政策</a> · <a href="/contact">联系我们</a></p>',
    '<p class="cr"><a href="/shuli/">81 数理总表</a> · <a href="/cichang/">八星磁场</a> · <a href="/tail/">尾号吉凶</a> · <a href="/guide/">选号指南</a> · <a href="/report">深度报告</a> · <a href="/about">关于本站</a> · <a href="/privacy">隐私政策</a> · <a href="/contact">联系我们</a></p>');
  if (!h.includes('id="card-content"')) {
    const section = `
  <section class="card" id="card-content">
    <div class="card-h"><span class="ci">读</span><h2>磁场 · 尾号 · 选号指南</h2></div>
    <div class="sl-grid">
      <a class="sl-cell good" href="/cichang/tianyi"><b>天医</b><span>正财之库</span></a>
      <a class="sl-cell good" href="/cichang/yannian"><b>延年</b><span>事业掌权</span></a>
      <a class="sl-cell good" href="/cichang/shengqi"><b>生气</b><span>贵人人缘</span></a>
      <a class="sl-cell good" href="/tail/8"><b>尾号 8</b><span>发达财富</span></a>
      <a class="sl-cell good" href="/tail/6"><b>尾号 6</b><span>顺遂财禄</span></a>
      <a class="sl-cell" href="/guide/shouji-weihao-jixiong"><b>指南</b><span>尾号四步法</span></a>
    </div>
    <a class="btn-sub btn-link" href="/cichang/">八星磁场总览 →</a>
    <a class="btn-sub btn-link" href="/tail/">尾号 0–9 吉凶 →</a>
    <a class="btn-sub btn-link" href="/guide/">选号指南 →</a>
  </section>
`;
    h = h.replace('  <section class="card report-cta">', section + '\n  <section class="card report-cta">');
  }
  if (!h.includes('/guide/chepai-hao-jixiong')) {
    h = h.replace('<a class="btn-sub btn-link" href="/guide/">选号指南 →</a>',
      '<a class="btn-sub btn-link" href="/guide/">选号指南 →</a>\n    <a class="btn-sub btn-link" href="/guide/chepai-hao-jixiong">车牌号码寓意 →</a>\n    <a class="btn-sub btn-link" href="/guide/wuge-pouxiang-yuanli">五格剖象法原理 →</a>');
  }
  if (!h.includes('id="card-latest"')) {
    const latest = `
  <section class="card" id="card-latest">
    <div class="card-h"><span class="ci">新</span><h2>最新页面</h2></div>
    <div class="sl-grid">
      <a class="sl-cell" href="/guide/chepai-hao-jixiong"><b>车牌吉凶</b><span>车牌号码寓意与选号</span></a>
      <a class="sl-cell" href="/guide/wuge-pouxiang-yuanli"><b>五格剖象</b><span>81数理原理与来历</span></a>
      <a class="sl-cell" href="/guide/shouji-xuanhao-zhinan"><b>选号指南</b><span>手机号四维决策</span></a>
      <a class="sl-cell good" href="/shuli/daji"><b>大吉数理</b><span>25个大吉数理详解</span></a>
      <a class="sl-cell bad" href="/shuli/xiong"><b>凶数理</b><span>33个凶数理详解</span></a>
      <a class="sl-cell good" href="/tail/8"><b>尾号8</b><span>寓意与吉凶详解</span></a>
      <a class="sl-cell good" href="/cichang/tianyi"><b>天医磁场</b><span>正财之库详解</span></a>
      <a class="sl-cell" href="/guide/shouji-hao-jixiong-zenme-suan"><b>算法全解</b><span>手机号码吉凶怎么算</span></a>
    </div>
    <p class="tip">相关民俗工具：<a href="https://useai.us.ci/" target="_blank" rel="noopener">周公解梦 · 梦境解析</a>（姊妹站，文化娱乐参考）</p>
  </section>
`;
    h = h.replace('  <section class="card report-cta">', latest + '\n  <section class="card report-cta">');
  }
  return h;
} });

patch('report.html', { extra: h => h.replace(
  '<p class="cr"><a href="/">号码吉凶测算</a> · <a href="/shuli/">81 数理总表</a> · <a href="/privacy">隐私政策</a> · <a href="/contact">联系我们</a></p>',
  '<p class="cr"><a href="/">号码吉凶测算</a> · <a href="/shuli/">81 数理总表</a> · <a href="/cichang/">八星磁场</a> · <a href="/tail/">尾号吉凶</a> · <a href="/guide/">选号指南</a> · <a href="/about">关于本站</a> · <a href="/privacy">隐私政策</a> · <a href="/contact">联系我们</a></p>') });

/* privacy/contact 无页脚导航：补全站页脚（幂等） */
const FOOTER_NAV = `<footer>
  <p>本站内容为传统民俗数理与数字能量学说法，属<b>文化娱乐参考</b>，不构成任何医学、投资、法律或人生决策建议。号码吉凶不改变现实因果，请勿据此消费或换号。</p>
  <p class="cr"><a href="/">号码吉凶测算</a> · <a href="/shuli/">81 数理总表</a> · <a href="/cichang/">八星磁场</a> · <a href="/tail/">尾号吉凶</a> · <a href="/guide/">选号指南</a> · <a href="/about">关于本站</a> · <a href="/privacy">隐私政策</a> · <a href="/disclaimer">免责声明</a> · <a href="/terms">服务条款</a> · <a href="/contact">联系我们</a> · <a href="https://useai.us.ci/" target="_blank" rel="noopener">周公解梦</a></p>
</footer>
`;
function addFooter(h) {
  return h.includes('<footer>') ? h : h.replace('</main>', `</main>\n${FOOTER_NAV}`);
}

patch('privacy.html', { extra: h => {
  h = addFooter(h);
  h = h.replace('<p class="upd">最后更新：2026-12-09</p>', '<p class="upd">最后更新：2026-12-10</p>');
  h = h.replace('<p>本站当前不投放广告、不使用第三方统计与追踪脚本。浏览器本地存储（localStorage）仅用于保存你的界面偏好与最近测算记录，数据只留在你的设备上，可通过浏览器设置随时清除。</p>\n<p>如本站将来接入 Google AdSense 等第三方广告服务，Google 及其合作伙伴可能使用 Cookie 投放个性化广告；届时本页将同步更新说明，你也可以在 <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google 广告设置</a> 中关闭个性化广告。站内指向第三方站点的链接在新窗口打开，目标站点遵循其各自隐私政策。</p>',
    '<p>本站使用 Google AdSense 投放广告。Google 及其合作伙伴（包括 DoubleClick）可能使用 Cookie 与类似技术，根据你对本站及其他网站的访问记录投放个性化广告，并用于广告衡量与防欺诈。本站已启用 Consent Mode v2：在获得同意前，广告与分析存储默认拒绝（denied），广告数据做脱敏处理（ads_data_redaction）。你可以在 <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google 广告设置</a> 中关闭个性化广告，也可通过浏览器设置清除或阻止 Cookie（不影响测算功能）。</p>\n<p>浏览器本地存储（localStorage）仅用于保存你的界面偏好与最近测算记录，数据只留在你的设备上，可通过浏览器设置随时清除。站内指向第三方站点的链接在新窗口打开，目标站点遵循其各自隐私政策。</p>');
  return h;
} });

patch('contact.html', { extra: h => addFooter(h).replace(
  '<p>号码玄机（laicai.us.ci）是独立开发者运营的号码吉凶测算工具站。以下事项欢迎来信：</p>',
  '<p>号码玄机（laicai.us.ci）是独立开发者运营的号码吉凶测算工具站，站内内容由号码玄机编辑部维护（见<a href="/about">关于本站</a>）。以下事项欢迎来信：</p>') });

/* 404：只加 Consent，不加载广告（Google 政策禁止错误页投放广告，与 pngtoolbox 同款） */
patch('404.html', { ads: false });
