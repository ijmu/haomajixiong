/* report-gen.js · 深度报告生成（付费解锁页）
 *
 * 流程：爱发电下单 → 本页输入订单号+手机号 → 订单格式校验 →
 * 订单↔号码绑定（localStorage，一单一份）→ 本地引擎生成深度报告。
 * 报告内容与免费测算同一引擎同一分数，深度在逐项展开与对比结论。
 */
import { analyze, validate, fmtFull, DIGITS_OF } from './engine.js?v=20261209u';
import { CIGROUP } from './data.js?v=20261209u';
import { PAY, channelOpen } from './pay-config.js?v=20261210b';
import { validateOrderNo, bindCheck, BIND_KEY } from './order-check.js?v=20261210b';

const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const mask = n => `${n.slice(0, 3)}****${n.slice(7)}`;
const POS = ['第 1 组（号段后起盘）', '第 2 组（中段）', '第 3 组（后段）', '第 4 组（收尾定盘）'];

/* 强项用法：维度 ≥62 时给「用足」建议；弱项行动建议由 engine.advice 给出 */
const USE = {
  cai: '财运是强项：正财路清晰，把收入结构做「可复利」——技能溢价、长期合约、自动划转储蓄，强项的价值在持续兑现而非一次爆发。',
  shi: '事业是强项：适合往「负责人」位置走，主动要结果导向的活；用作品与数据说话，晋升与议价都有底气。',
  qing: '感情是强项：正缘质量高，关系里宜主动经营而非等待；伴侣同时是贵人，重大决定可共同商议。',
  jian: '健康是强项：底盘稳、恢复力好，适合把运动做成长期习惯；强项不等于免疫，体检与作息锚点照常保留。',
  ren: '人际是强项：贵人缘是真实资产，跨圈层协作与公开表达都能放大机会；注意筛人，强缘也要配边界。',
};

function loadBinds() {
  try { return JSON.parse(localStorage.getItem(BIND_KEY) || '{}'); } catch { return {}; }
}
function saveBind(orderNo, phone) {
  const binds = loadBinds();
  binds[orderNo] = phone;
  try { localStorage.setItem(BIND_KEY, JSON.stringify(binds)); } catch { /* 隐私模式下静默 */ }
}

function dimSection(r) {
  const rows = r.dims.map(d => {
    const band = d.v >= 78 ? '强项' : d.v >= 62 ? '中上' : d.v >= 46 ? '平平' : '弱项';
    const extra = d.v >= 62 ? `<p class="rep-use">${esc(USE[d.k])}</p>` : '';
    return `<div class="rep-dim"><div class="rep-dim-h"><b>${esc(d.n)}</b><span class="rep-score">${Math.round(d.v)} 分 · ${band}</span></div><p>${esc(d.d)}</p>${extra}</div>`;
  }).join('');
  return `<section class="card"><div class="card-h"><span class="ci">维</span><h2>五维逐项解读</h2></div>${rows}</section>`;
}

function magnetSection(r) {
  const rows = r.magnet.groups.map((g, i) => {
    const info = g.info;
    const grp = CIGROUP[info.g];
    const mods = [
      g.strong ? '含 5 强化（能量放大）' : '',
      g.zero.length ? `含 0 空亡（能量削弱${g.zero.length > 1 ? '至三成半' : '至六成'}）` : '',
    ].filter(Boolean).join('；');
    const desc = grp ? grp.d : '隐数组合，能量以单数字寓意为主，影响弱于成星组合。';
    const tail = i === 3 ? '<p class="rep-use">收尾组权重最高（定盘位），对总评影响最大：全盘能量最终落在此星的倾向之上。</p>' : '';
    return `<div class="rep-dim"><div class="rep-dim-h"><b>${esc(g.pair)} · ${esc(info.n)}</b><span class="rep-score">${esc(POS[i])}</span></div><p>${esc(desc)}${mods ? ` 本组${esc(mods)}。` : ''}</p>${tail}</div>`;
  }).join('');
  return `<section class="card"><div class="card-h"><span class="ci">磁</span><h2>八星磁场逐组拆解</h2></div><p class="rep-lead">磁场总分 ${Math.round(r.magnet.score)} 分（四轴权重 34%）。四组按位置权重 1 / 1.2 / 1.5 / 2 计入，越靠后影响越大。</p>${rows}</section>`;
}

function fiveSection(r) {
  const fe = r.five, sl = r.shuli;
  const cnt = Object.entries(fe.cnt).map(([k, v]) => `${k} ${v}`).join(' · ');
  const fill = fe.missing.length
    ? `<p>五行缺 <b>${esc(fe.missing.join('、'))}</b>。传统补强取数：${fe.missing.map(m => `${m} 取 ${DIGITS_OF[m].join(' / ')}`).join('；')}——可在车牌、门牌、常用账号尾数中补入对应数字。缺不等于凶，只表示该项能量需外部补足。</p>`
    : '<p>五行俱全，无缺项；均衡度与流通度决定这一轴的得分高低。</p>';
  const flow = fe.flowNote.length ? `<p>相克点：${esc(fe.flowNote.join('、'))}（相邻位相克，流通打折）。</p>` : '<p>相邻位无明显相克，流通顺畅。</p>';
  return `<section class="card"><div class="card-h"><span class="ci">行</span><h2>81 数理与五行补强</h2></div>
    <div class="about">
    <p><b>81 数理</b>　尾四位 ${sl.last4} → 灵数 ${sl.idx}「${esc(sl.n)}」：${esc(sl.s)}（数理分 ${Math.round(sl.point)}，四轴权重 26%）。</p>
    <p><b>五行分布</b>　${esc(cnt)}；主导 ${esc(fe.dominant)}、最弱 ${esc(fe.weakest)}；均衡度 ${Math.round(fe.evenness)}、流通 ${fe.flow >= 0 ? '+' : ''}${fe.flow.toFixed(1)}，五行总分 ${Math.round(fe.score)}（权重 18%）。</p>
    ${flow}${fill}
    </div></section>`;
}

function compareSection(main, cands) {
  if (!cands.length) return '';
  const all = [main, ...cands].sort((a, b) => b.total - a.total);
  const rows = all.map((r, i) => {
    const strong = [...r.dims].sort((a, b) => b.v - a.v)[0];
    const weak = [...r.dims].sort((a, b) => a.v - b.v)[0];
    const tag = r.num === main.num ? '（本报告主号）' : '';
    return `<tr><td>${i + 1}</td><td>${esc(mask(r.num))}${tag}</td><td>${r.total} · ${esc(r.grade.grade)}</td><td>${esc(strong.n)} ${Math.round(strong.v)}</td><td>${esc(weak.n)} ${Math.round(weak.v)}</td></tr>`;
  }).join('');
  const top = all[0];
  const verdict = top.num === main.num
    ? `本站口径下主号居首：不必为这几分差异换号，把弱项对应的行为习惯补上即可（见下方化解建议）。`
    : `本站口径下 ${mask(top.num)} 相对占优（总分差 ${(top.total - main.total).toFixed(1)}）。选号看相对差异不看绝对分数：若差在 3 分以内，属同一档，优先选自己顺眼、好记的；差在 5 分以上再认真考虑取舍。`;
  return `<section class="card"><div class="card-h"><span class="ci">比</span><h2>候选号码对比结论</h2></div>
    <table class="tbl"><tr><th>序</th><th>号码</th><th>总分</th><th>最强维</th><th>最弱维</th></tr>${rows}</table>
    <div class="about"><p>${esc(verdict)}</p></div></section>`;
}

function renderReport(r, cands, orderNo) {
  const now = new Date();
  const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const feats = r.pattern.feats.map(f => `<div class="rep-dim"><div class="rep-dim-h"><b>${esc(f.t)}</b></div><p>${esc(f.d)}</p></div>`).join('');
  const adv = r.advice.map(a => `<div class="rep-dim"><div class="rep-dim-h"><b>${esc(a.t)}</b></div><p>${esc(a.d)}</p></div>`).join('');
  return `
  <section class="card rep-head">
    <p class="rep-num">${esc(mask(r.num))}</p>
    <p class="rep-total">${r.total} 分 · ${esc(r.grade.grade)} 档「${esc(r.grade.qian)}」</p>
    <p class="rep-lead">${esc(r.verdict[0])}${esc(r.verdict[1])}</p>
    <p class="tip">深度报告 · 订单尾号 ${esc(orderNo.slice(-4))} · 生成于 ${stamp} · 可收藏本页或截图保存</p>
  </section>
  ${dimSection(r)}
  ${magnetSection(r)}
  ${fiveSection(r)}
  <section class="card"><div class="card-h"><span class="ci">型</span><h2>号码形态</h2></div>${feats}</section>
  ${compareSection(r, cands)}
  <section class="card"><div class="card-h"><span class="ci">化</span><h2>化解与行动建议</h2></div>${adv}
    <p class="tip">以上为民俗口径下的行为建议，不构成投资、医疗或人生决策建议；不承诺任何结果。</p></section>`;
}

function showErr(msg) {
  const e = $('err');
  e.textContent = msg;
  e.classList.toggle('on', !!msg);
}

function generate() {
  showErr('');
  const ov = validateOrderNo($('order-no').value);
  if (!ov.ok) return showErr(ov.err);
  const pv = validate($('phone').value);
  if (!pv.ok) return showErr(pv.err);
  const bc = bindCheck(loadBinds(), ov.no, pv.num);
  if (!bc.ok) return showErr(bc.err);

  const candRaw = $('cands').value.split(/[\n,，\s]+/).filter(Boolean).slice(0, 4);
  const cands = [];
  for (const c of candRaw) {
    const cv = validate(c);
    if (!cv.ok) return showErr(`候选号码「${c}」不合法：${cv.err}`);
    if (cv.num !== pv.num) cands.push(analyze(cv.num));
  }

  const r = analyze(pv.num);
  if (!r.ok) return showErr(r.err);
  saveBind(ov.no, pv.num);
  $('report-out').innerHTML = renderReport(r, cands, ov.no);
  $('report-out').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function initBuyTip() {
  const tip = $('buy-tip');
  if (channelOpen()) {
    tip.innerHTML = `还没有订单号？<a href="${esc(PAY.orderUrl)}" target="_blank" rel="noopener">去爱发电购买深度报告 ¥${esc(PAY.price)}</a>，付款后回本页输入订单号即可生成。`;
  } else {
    tip.textContent = '报告购买通道开通中；已通过其它方式获得订单号的用户可直接在上方生成。';
  }
}

$('gen-btn').addEventListener('click', generate);
initBuyTip();
