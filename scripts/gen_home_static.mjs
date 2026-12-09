/* gen_home_static.mjs · 首页静态预渲染（P0-1 示例盘 + P0-3 对比示例排名）
   单源：所有分数/数理名/磁场名由 web/js/engine.js analyze() 实算，
   写入 web/index.html 的 EXAMPLE / COMPARE 标记区。改引擎后重跑本脚本。
   无 JS 抓取首页 HTML 即可见示例分数/数理名/磁场名（SEO 与审核友好）。 */
import { analyze, fmtFull } from '../web/js/engine.js';
import { CIGROUP, numLevel } from '../web/js/data.js';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const WEB = join(dirname(fileURLToPath(import.meta.url)), '..', 'web');
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

export const EXAMPLE_NUM = '13866863131';
export const COMPARE_NUMS = ['13866863131', '15012345678', '13800138000'];

function ring(v, tone) {
  const C = 2 * Math.PI * 52;
  const off = C * (1 - clamp(v, 0, 100) / 100);
  return `<div class="ring ${tone}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="rbg" cx="60" cy="60" r="52"/><circle class="rfg" cx="60" cy="60" r="52" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${off.toFixed(1)}" style="transform:rotate(-90deg);transform-origin:60px 60px"/></svg><div class="rv">${Math.round(v)}<small>综合</small></div></div>`;
}

function exampleHtml() {
  const r = analyze(EXAMPLE_NUM);
  if (!r.ok) throw new Error('example invalid');
  const tone = r.total >= 69 ? 'good' : (r.total < 49 ? 'bad' : 'neu');
  const lv = numLevel(r.shuli.w);
  const axes = [
    ['数字磁场', r.magnet.score, '34%'],
    ['81 数理', r.shuli.point, '26%'],
    ['号码形态', r.pattern.score, '22%'],
    ['河图五行', r.five.score, '18%'],
  ];
  const pairs = r.magnet.groups.map(g => {
    const gi = g.info.g;
    const lucky = gi === 'zero' ? 0 : CIGROUP[gi].lucky;
    const cls = lucky > 0 ? 'good' : lucky < 0 ? 'bad' : 'neu';
    return `<div class="pc ${cls}"><span class="pc-p">${esc(g.pair)}</span><span class="pc-n">${esc(g.info.n)}</span><span class="pc-w">权重 ${g.weight}</span></div>`;
  }).join('');
  const dims = r.dims.map(d => `<div class="dim"><div class="dim-h"><span class="dn">${esc(d.n)}</span><span class="dv ${d.v >= 70 ? 'good' : d.v < 50 ? 'bad' : ''}">${Math.round(d.v)}</span></div><div class="bar"><i class="${d.v >= 70 ? 'good' : d.v < 50 ? 'bad' : ''}" style="width:${clamp(d.v, 0, 100).toFixed(1)}%"></i></div></div>`).join('');
  return `
  <section class="card example-banner" data-example-num="${r.num}" data-example-total="${Math.round(r.total)}">
    <p class="example-tag">示例盘</p>
    <p class="example-txt">这是示例盘（示例号 ${esc(r.fmt)}）→ <button class="link-btn example-cta" id="example-cta" type="button">换成我的号码测</button></p>
    <p class="tip">下方为示例号的完整测算结果，输入你的号码后将替换为你的结果。</p>
  </section>
  <section class="card verdict-card">
    <p class="verdict-big ${tone}">${esc(r.grade.luck)}</p>
    <p class="verdict-sub">${esc(r.grade.grade)} 级 · ${esc(r.grade.qian)} · 综合 ${Math.round(r.total)} 分</p>
    <p class="verdict-lead">${esc(r.verdict[0])}</p>
  </section>
  <div class="ad-slot" data-ad-pos="result-verdict" aria-hidden="true"></div>
  <section class="card">
    <div class="sum">${ring(r.total, tone)}
      <div class="sum-r">
        <div class="badges"><span class="badge ${tone}">${esc(r.grade.grade)} · ${esc(r.grade.qian)}</span><span class="badge">数理${esc(lv)}</span><span class="badge">${esc(r.carrier)}</span></div>
        <p class="phone-big">${esc(r.fmt)}</p>
        <p class="verdict">${esc(r.verdict[0])}</p>
        <p class="verdict sub2">${esc(r.verdict[1])}</p>
      </div>
    </div>
    <div class="axes">${axes.map(([n, v, w]) => `<div class="ax"><div class="ax-h"><span>${n}</span><b>${Math.round(v)}</b><i>权重 ${w}</i></div><div class="bar"><i style="width:${clamp(v, 0, 100).toFixed(1)}%"></i></div></div>`).join('')}</div>
  </section>
  <section class="card">
    <div class="card-h"><span class="ci">貳</span><h2>五维画像（示例）</h2><span class="hint">财 / 事 / 情 / 健 / 人</span></div>
    ${dims}
  </section>
  <section class="card">
    <div class="card-h"><span class="ci">叁</span><h2>81 数理灵数（示例）</h2><span class="hint">后 ${esc(String(r.shuli.last4).padStart(4, '0'))} ÷ 80</span></div>
    <div class="shuli"><div class="sl-n ${tone}">${r.shuli.idx}</div><div class="sl-r">
      <p class="sl-name">${esc(r.shuli.n)}<span class="lv ${tone}">${esc(lv)}</span></p>
      <p class="sl-s">${esc(r.shuli.s)}</p>
      <p class="sl-calc">算法：后四位 <b>${esc(String(r.shuli.last4).padStart(4, '0'))}</b> ÷ 80，余数 <b>${r.shuli.idx}</b> → 查 81 数理表得「${esc(r.shuli.n)}」，数理分 <b>${Math.round(r.shuli.point)}</b> / 100。</p>
    </div></div>
  </section>
  <section class="card">
    <div class="card-h"><span class="ci">肆</span><h2>八星数字磁场（示例）</h2><span class="hint">磁场分 ${Math.round(r.magnet.score)}</span></div>
    <p class="lead">去号段「${esc(r.num.slice(0, 3))}」后取 8 位两两分组，得 4 组磁场：${r.magnet.groups.map(g => `${esc(g.pair)} ${esc(g.info.n)}`).join('、')}。越靠尾权重越大（1 / 1.2 / 1.5 / 2）。</p>
    <div class="pairs">${pairs}</div>
    <p class="tip">示例盘到此为完整结论形态；测你的号码后还会展开五行、形态、化解建议与免费深度预览。</p>
  </section>
  `;
}

function compareHtml() {
  const rows = COMPARE_NUMS.map(n => analyze(n)).filter(r => r.ok)
    .sort((a, b) => b.total - a.total);
  const body = rows.map((r, i) => {
    const weak = [...r.dims].sort((a, b) => a.v - b.v)[0];
    const strong = [...r.dims].sort((a, b) => b.v - a.v)[0];
    return `<tr data-num="${r.num}" data-total="${Math.round(r.total)}">
      <td class="cmp-rank">${i + 1}</td>
      <td class="cmp-num">${esc(fmtFull(r.num))}</td>
      <td class="cmp-score">${Math.round(r.total)} 分 · ${esc(r.grade.grade)} 级</td>
      <td>${esc(r.shuli.idx)}「${esc(r.shuli.n)}」</td>
      <td>${esc(strong.n)} ${Math.round(strong.v)} / ${esc(weak.n)} ${Math.round(weak.v)}</td>
      <td class="cmp-acts"><button class="btn-mini" data-cmp-use="${r.num}" type="button">测这个</button><button class="btn-mini ghost" data-cmp-add="${r.num}" type="button">加入对比</button></td>
    </tr>`;
  }).join('\n');
  return `
    <div class="cmp-front-scroll"><table class="cmp-front-table">
      <thead><tr><th>排名</th><th>示例候选号</th><th>综合</th><th>81 数理</th><th>最强 / 最弱维</th><th>操作</th></tr></thead>
      <tbody>
${body}
      </tbody>
    </table></div>
    <p class="tip">上表为 3 个示例候选号的本站口径排名（引擎实算）。选号时把你的候选号逐个测算后加入对比，即可并排看相对差异。</p>
  `;
}

function patch(html, marker, content) {
  const start = `<!--${marker}:START-->`;
  const end = `<!--${marker}:END-->`;
  const i = html.indexOf(start), j = html.indexOf(end);
  if (i < 0 || j < 0 || j < i) throw new Error(`marker ${marker} not found in index.html`);
  return html.slice(0, i + start.length) + content + html.slice(j);
}

const idxPath = join(WEB, 'index.html');
let html = readFileSync(idxPath, 'utf8');
html = patch(html, 'EXAMPLE', exampleHtml());
html = patch(html, 'COMPARE', compareHtml());
writeFileSync(idxPath, html);
console.log('home static rendered: example', EXAMPLE_NUM, 'compare', COMPARE_NUMS.join(','));
