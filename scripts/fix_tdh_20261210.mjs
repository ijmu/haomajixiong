/* fix_tdh_20261210.mjs · TDH 机检修复（幂等）：H1 主词 / canonical 自指 / 薄页加厚
   依据 tool-sites/checks/reports-20261210.md laicai 四项发现。 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const edit = (file, fn) => {
  const p = join(WEB, file);
  const before = readFileSync(p, 'utf8');
  const after = fn(before);
  if (after !== before) { writeFileSync(p, after); console.log('fixed', file); }
  else console.log('unchanged', file);
};
const addOnce = (h, marker, anchor, html) => h.includes(marker) ? h : h.replace(anchor, html + anchor);

/* 1. 首页 H1 含主词「手机号码吉凶测算」，创意句保留为第二行 */
edit('index.html', h => h.replace(
  '<h1 class="hero-h">你的号码，<br>吉还是凶？</h1>',
  '<h1 class="hero-h">手机号码吉凶测算<br>你的号码，吉还是凶？</h1>'));

/* 2. report-gen 补 canonical 自指 */
edit('report-gen.html', h => h.includes('rel="canonical"') ? h : h.replace(
  '<meta name="description"',
  '<link rel="canonical" href="https://laicai.us.ci/report-gen">\n<meta name="description"'));

/* 3. haoma-single canonical 改指向自己 */
edit('haoma-single.html', h => h.replace(
  '<link rel="canonical" href="https://laicai.us.ci/">',
  '<link rel="canonical" href="https://laicai.us.ci/haoma-single">'));

/* 4. report 页加厚：预览结构示例 + 与免费测算关系 + FAQ */
edit('report.html', h => addOnce(h, 'id="report-faq"', '  <div class="ad-slot" data-ad-pos="report-bottom"', `
  <section class="card" id="report-structure">
    <div class="card-h"><span class="ci">构</span><h2>预览目录长什么样</h2></div>
    <div class="about">
      <p>免费深度预览的目录不是固定模板，而是按你的测算结果现生成：引擎先算出四轴分与五维画像，再挑出<b>最弱的一维</b>作首节全文展开，<b>主导磁场</b>（全盘权重贡献最大的一组）与<b>五行缺口</b>（缺失或最弱的一行）作后续节的标题与首句，最后给候选号对比的结论首句。同一套引擎、同一套分数：预览里看到的每一分，都能在首页测算结果页逐项复算，预览不产生第二套口径。</p>
      <p>举例说明结构（数字为示意）：某号码五维中人际维最弱，首节即全文展开「人际维为什么弱」——牵引它的磁场星、对应的行为习惯调整要点（如重要沟通落文字、担保类请求过夜再答）；主导磁场节先给一句结论「收尾组天医 68 是全盘落点，财维由它牵引」，逐组拆解随深度报告展开；五行节先给方向「全号缺金，传统补强取数可参考 9」，完整补强方案随深度报告展开。目录因号而异，这正是「专属目录」的含义。</p>
      <p>免费预览与首页免费测算的关系是递进而非重复：测算给结论（综合分、评级、五维画像、四轴拆解），预览给解读（弱项展开、主导磁场与缺口的来龙去脉）。先测算、后预览，顺序不要反——没有测算结果，预览目录无从生成。</p>
    </div>
  </section>

  <section class="card" id="report-faq">
    <div class="card-h"><span class="ci">问</span><h2>免费预览常见问题</h2></div>
    <div class="about">
      <p><b>问：免费预览要付费或注册吗？</b><br>都不需要。测算后在结果页直接生成，号码只在你的浏览器本地计算，不上传、不注册、不留联系方式。</p>
      <p><b>问：深度报告开通后，免费预览还保留吗？</b><br>保留。免费预览是本站的常设功能，深度报告展开的是更深的篇幅（五维逐项、磁场逐组、五行补强、候选号对比），两者分数一致，预览不会因为报告开通而缩水。</p>
      <p><b>问：预览和报告的分数会和首页测算不一样吗？</b><br>不会。三者共用同一套四轴引擎与同一套数据表，同一号码在任何入口测算，综合分、五维分与评级完全一致，区别只在解读展开的深度。</p>
      <p><b>问：预览内容能当人生决策依据吗？</b><br>不能。本站全部内容为传统民俗数理与数字能量学说法，属文化娱乐参考，不构成医学、投资、法律或人生决策建议，不保证任何结果。预览里的行为建议只作生活习惯层面的参考。</p>
    </div>
  </section>

`));

/* 5. privacy 页加厚：Cookie 明细 / 本地存储 / 你的权利 */
edit('privacy.html', h => addOnce(h, 'id="privacy-cookie"', '</main>', `
  <section class="card" id="privacy-cookie">
    <div class="card-h"><span class="ci">干</span><h2>Cookie 与本地存储明细</h2></div>
    <div class="about">
      <p>本站自身不设置用于追踪访客的 Cookie。测算功能使用的浏览器本地存储（localStorage）只保存两类数据：界面偏好（如深浅色）与最近测算记录（仅存于你的设备，用于回看上次结果）。这些数据不会发送到本站服务器——本站是纯前端静态站，没有接收号码的后端接口，你可以在浏览器开发者工具的网络面板中自行验证：测算时不产生携带号码的请求。</p>
      <p>第三方广告服务 Google AdSense 可能设置 Cookie 与类似技术，用于投放个性化广告、广告频次控制、衡量与防欺诈；相关 Cookie 由 Google 及其合作伙伴管理，名称与保留期以 Google 的政策为准。本站已启用 Consent Mode v2：在你作出同意选择前，ad_storage、analytics_storage、ad_user_data、ad_personalization 默认拒绝（denied），广告数据做脱敏处理（ads_data_redaction=true）。你可以随时在 <a href="https://adssettings.google.com" target="_blank" rel="noopener">Google 广告设置</a> 关闭个性化广告，或用浏览器设置阻止、清除 Cookie；关闭个性化广告不影响测算功能。</p>
    </div>
  </section>
  <section class="card" id="privacy-rights">
    <div class="card-h"><span class="ci">权</span><h2>你的权利与联系</h2></div>
    <div class="about">
      <p>由于本站不收集个人身份信息、不保存访客号码，服务器端不存在可供查询、更正或删除的个人数据记录。存储在你设备上的本地数据，你可通过浏览器设置随时清除（清除站点数据即清除本站的本地存储）。广告相关的个人数据由 Google 处理，其访问、删除与退出方式见 Google 隐私政策与广告设置页。</p>
      <p>本站不向未成年人定向投放个性化广告；广告投放遵循 Google 的广告政策与所在地区的同意要求。若你对本政策有疑问，或发现本站页面存在与本政策不符的数据处理行为，请通过邮箱 <a href="mailto:support@laicai.us.ci">support@laicai.us.ci</a> 联系号码玄机编辑部，我们会在合理时间内回复并核实处理。本政策如有更新，将在本页公示并更新日期；重大变更（例如新增数据收集项）会在更新前于本站页面显著位置提示。</p>
    </div>
  </section>
`));

/* 6. contact 页加厚：来信须知 / 回复时效 / 常见问题 */
edit('contact.html', h => addOnce(h, 'id="contact-faq"', '</main>', `
  <section class="card" id="contact-howto">
    <div class="card-h"><span class="ci">信</span><h2>来信须知</h2></div>
    <div class="about">
      <p>为了让编辑部能快速定位问题，来信请尽量包含：你访问的页面链接、遇到的问题描述（如测算无结果、页面显示异常、分数与预期不符）、你使用的设备与浏览器（如 iPhone Safari、安卓 Chrome）。涉及测算口径的疑问，请附上你测算的号码后四位与看到的分数——口径类问题编辑部会用同一号码复算后回复，复算结果与页面一致时，会说明口径依据；确属数据或算法错误时，会修正并在页面更新日期。</p>
      <p>请勿在邮件中发送身份证件、银行卡、验证码等敏感信息，本站任何情况下都不会向你索取这类信息，也不会以「客服」名义要求转账或付费解锁。若收到冒充本站的收费信息，请勿理会并来信举报。</p>
    </div>
  </section>
  <section class="card" id="contact-sla">
    <div class="card-h"><span class="ci">时</span><h2>回复时效与处理流程</h2></div>
    <div class="about">
      <p>本站由独立开发者运营，编辑部在工作日处理来信，一般在 3 个工作日内回复；口径争议类问题需要复算与查数据表，处理时间可能稍长，编辑部会先回复确认收到。页面故障类反馈按影响程度排序处理：测算不可用、页面打不开类问题优先，文案与显示细节类问题随下一次内容更新一并修正。</p>
      <p>本站不提供电话客服与在线即时客服，邮箱是唯一官方联系渠道。涉及深度报告（即将开通）的支付与交付问题，开通后同样通过本邮箱处理：请附支付平台的订单号（不要发送支付密码或银行卡信息），编辑部核实后处理未交付或重复扣款。</p>
    </div>
  </section>
  <section class="card" id="contact-faq">
    <div class="card-h"><span class="ci">问</span><h2>联系前先看：常见问题</h2></div>
    <div class="about">
      <p><b>问：测算结果和别家不一样，是本站算错了吗？</b><br>多半是口径不同而非算错：本站四轴权重与标定方法全部公开在<a href="/about">关于本站</a>，分数只在本站内部可比。差异的完整说明见<a href="/guide/weishenme-buyiyang">口径说明指南</a>，看完仍有疑问再来信附号码后四位复算。</p>
      <p><b>问：我的号码会被上传或保存吗？</b><br>不会。本站是纯前端静态站，测算在你的浏览器本地完成，服务器端没有接收号码的接口；最近测算记录只存在你设备的浏览器本地存储里，清除浏览器数据即可删除。细节见<a href="/privacy">隐私政策</a>。</p>
      <p><b>问：可以帮我挑一个「保证好运」的号码吗？</b><br>本站不提供保证结果的选号服务，也不承诺任何改运效果。选号指南提供的是民俗口径下的结构比较方法与成本决策框架，结论只作文化娱乐参考。</p>
      <p><b>问：本站内容可以转载吗？</b><br>分享链接不受限制；转载全文或用于商业用途，请先来信取得授权并注明出处。传统数理断语为民俗通行文本，不在限制之列，详见<a href="/terms">服务条款</a>。</p>
    </div>
  </section>
`));

/* 7. report-gen 加厚：使用说明 / 订单校验说明 / 隐私 */
edit('report-gen.html', h => addOnce(h, 'id="rg-howto"', '</main>', `
  <section class="card" id="rg-howto">
    <div class="card-h"><span class="ci">用</span><h2>深度报告生成页使用说明</h2></div>
    <div class="about">
      <p>本页是深度报告的生成入口（深度报告即将开通，开通后凭订单号在本页生成）。生成流程分三步：第一步，输入购买深度报告后获得的订单号，页面在本机校验订单号格式（27 位）并确认该订单尚未绑定其他号码；第二步，输入要生成报告的手机号码，页面用与首页完全相同的四轴引擎在本机测算；第三步，生成专属报告页，包含五维逐项解读、八星磁场逐组拆解、81 数理与五行补强、候选号码对比结论，可收藏与转发。</p>
      <p>订单实行「一单一份」绑定：一个订单号只能绑定一个手机号码生成报告，绑定后不可更换号码。输入订单号前请先确认要测算的号码无误；若订单号格式校验不通过，请核对订单号是否完整复制（不要带空格），仍无法通过时通过<a href="/contact">联系页</a>邮箱附订单号反馈，编辑部核实处理。</p>
    </div>
  </section>
  <section class="card" id="rg-privacy">
    <div class="card-h"><span class="ci">私</span><h2>隐私与内容边界</h2></div>
    <div class="about">
      <p>本页与本站其他页面一致，为纯前端实现：订单号格式校验与报告生成均在你的浏览器本地完成，手机号码不上传服务器；订单绑定记录保存在你设备的浏览器本地存储中，清除浏览器数据将清除绑定记录（不影响订单本身的有效性，可重新输入订单号生成）。支付环节（如有）由第三方支付平台处理，本站不接触、不存储银行卡等支付凭据。</p>
      <p>深度报告与免费测算、免费深度预览使用同一套四轴引擎与同一套分数，报告展开的是解读篇幅与结构化呈现，不是更高的分数。报告全部内容为传统民俗数理与数字能量学说法，属文化娱乐参考：不承诺改运、转运或任何结果保证，不提供投资、医疗、法律建议。号码不改变现实因果，请勿据此作重大决定。完整边界见<a href="/disclaimer">免责声明</a>与<a href="/terms">服务条款</a>。</p>
    </div>
  </section>
`));

/* 8. haoma-single 加厚：单文件版说明 */
edit('haoma-single.html', h => addOnce(h, 'id="hs-note"', '</body>', `
<section class="card" id="hs-note">
  <div class="card-h"><span class="ci">注</span><h2>单文件版说明</h2></div>
  <div class="about">
    <p>本页是号码玄机的单文件离线版：测算引擎、81 数理数据表、八星磁场组合表与样式全部内嵌在一个 HTML 文件里，保存到本地后断网也能测算。单文件版与在线版共用同一套四轴口径——81 数理占 26%、八星磁场占 34%、号码形态占 22%、河图五行占 18%，同一号码在两版中的分数与评级完全一致。</p>
    <p>使用方式：输入 11 位手机号码，点击测算即可得到综合分、评级、五维画像与四轴拆解。全部计算在本地完成，号码不上传、不联网。单文件版不包含在线版的内容页（数理长尾页、磁场详解、选号指南），需要逐数解读与选号方法时请访问在线版 laicai.us.ci。本站内容为传统民俗数理与数字能量学说法，属文化娱乐参考，不构成任何决策建议，不保证任何结果。</p>
  </div>
</section>
`));
/* 9. 二轮加厚：contact / report-gen / haoma-single 补至 650 词以上 */
edit('contact.html', h => addOnce(h, 'id="contact-privacy"', '</main>', `
  <section class="card" id="contact-privacy">
    <div class="card-h"><span class="ci">私</span><h2>邮件隐私说明</h2></div>
    <div class="about">
      <p>你发送到 support@laicai.us.ci 的邮件仅用于处理你提出的问题：编辑部不会把你的邮箱地址用于营销推送，不会出售或共享给第三方。邮件中附带的号码后四位只用于复算核对口径，处理完毕后不做归档留存。若你希望删除往来邮件记录，来信说明即可，编辑部会删除对应邮件线程。本站不通过邮件发送验证码、支付链接或附件形式的「报告」，收到此类邮件请勿点击，并来信举报冒充行为。</p>
    </div>
  </section>
`));

edit('report-gen.html', h => addOnce(h, 'id="rg-faq"', '</main>', `
  <section class="card" id="rg-faq">
    <div class="card-h"><span class="ci">问</span><h2>报告生成常见问题</h2></div>
    <div class="about">
      <p><b>问：深度报告什么时候开通？</b><br>深度报告即将开通，开通通知见本站公告。本页为生成入口的预备页面，开通后凭订单号在此生成；开通前可先用首页测算与免费深度预览看弱项全文。</p>
      <p><b>问：订单号校验不通过怎么办？</b><br>先核对订单号是否为完整的 27 位、是否带空格或多余字符；确认无误仍不通过时，通过联系页邮箱附订单号反馈，编辑部核实订单状态后处理。不要把订单号发给本站之外的任何人。</p>
      <p><b>问：一个订单可以生成多个号码的报告吗？</b><br>不可以。订单实行一单一份绑定，一个订单号只绑定一个手机号码。需要为多个号码生成报告时，每个号码对应一个订单；绑定前请确认号码无误，绑定后不可更换。</p>
      <p><b>问：报告和免费测算的分数一样吗？</b><br>一样。报告与免费测算、免费深度预览共用同一套四轴引擎，分数与评级完全一致，报告展开的是五维逐项、磁场逐组、五行补强与候选号对比的解读深度。</p>
    </div>
  </section>
`));

edit('haoma-single.html', h => addOnce(h, 'id="hs-faq"', '</body>', `
<section class="card" id="hs-faq">
  <div class="card-h"><span class="ci">问</span><h2>单文件版常见问题</h2></div>
  <div class="about">
    <p><b>问：单文件版和在线版结果一样吗？</b><br>一样。两版共用同一套四轴引擎与数据表，同一号码的综合分、五维分与评级完全一致；区别只在单文件版没有内容页与深度预览，在线版有数理长尾页、磁场详解与选号指南。</p>
    <p><b>问：单文件版会联网或上传号码吗？</b><br>不会。单文件版全部资源内嵌，测算在本地完成，不产生任何网络请求；你可以断网使用，也可以用浏览器网络面板自行验证。</p>
    <p><b>问：分数低是不是说明号码不好？</b><br>分数只表示本站民俗口径下该号码的结构相对位置，不代表现实吉凶。评级中上的号码不必因单项弱项换号；确需选号时，用在线版指南的四步法比较候选号的相对排序，并把换号的真实成本算进去。</p>
  </div>
</section>
`));
edit('haoma-single.html', h => addOnce(h, 'id="hs-ver"', '</body>', `
<section class="card" id="hs-ver">
  <div class="card-h"><span class="ci">版</span><h2>版本与更新</h2></div>
  <div class="about">
    <p>单文件版随在线版口径同步更新：数据表或引擎权重调整时，在线版与单文件版同批发布，版本号写在页面底部。旧版单文件仍可离线使用，但口径以最新版为准；若旧版与在线版结果不一致，请下载最新版单文件重新测算。单文件版不自动更新、不联网检查版本，更新靠手动替换文件。</p>
  </div>
</section>
`));
console.log('done');
