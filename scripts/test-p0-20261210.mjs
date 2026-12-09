/* test-p0-20261210.mjs · P0 七项验收（脚本文件验证，禁 inline python）
   覆盖：引擎不变性 / 口径对照手算对账 / 示例盘与对比静态对账 /
   输入清洗属性测试 / 深链白名单 / 报告预览契约 / 爱发电零残留 /
   广告位在位 / 敏感词扫描（肯定式承诺零命中，否定式合规表述除外）。 */
import { analyze, validate, normalizeInput, caliberCompare, parseDeepLink,
         exampleForShuli, exampleForCichang, exampleForTail, reportPreview } from '../web/js/engine.js';
import { SHULI, CIGROUP } from '../web/js/data.js';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const WEB = join(ROOT, 'web');
let pass = 0, fail = 0;
const bad = [];
const ok = (c, m) => { if (c) pass++; else { fail++; bad.push(m); } };
const near = (a, b) => Math.abs(a - b) < 1e-9;

/* ---------- ① 引擎不变性：改版前后 ≥20 样本四轴逐值一致 ---------- */
console.log('=== ① 引擎不变性（baseline-20261210.json 对账）===');
const baseline = JSON.parse(readFileSync(join(ROOT, 'scripts/baseline-20261210.json'), 'utf8'));
ok(baseline.samples.length >= 20, `基线样本数 ${baseline.samples.length} < 20`);
let invBad = 0;
for (const b of baseline.samples) {
  const r = analyze(b.num);
  if (!r.ok) { invBad++; bad.push(`不变性 ${b.num} analyze 失败`); continue; }
  const checks = [
    ['total', r.total, b.total], ['magnet', Math.round(r.magnet.score * 1000) / 1000, b.magnet],
    ['shuliPoint', Math.round(r.shuli.point * 1000) / 1000, b.shuliPoint],
    ['pattern', Math.round(r.pattern.score * 1000) / 1000, b.pattern],
    ['five', Math.round(r.five.score * 1000) / 1000, b.five],
  ];
  for (const [k, got, want] of checks) if (!near(got, want)) { invBad++; bad.push(`不变性 ${b.num} ${k}: 改版后 ${got} ≠ 基线 ${want}`); }
  if (r.shuli.idx !== b.shuliIdx) { invBad++; bad.push(`不变性 ${b.num} shuliIdx ${r.shuli.idx} ≠ ${b.shuliIdx}`); }
  r.dims.forEach((d, i) => {
    const got = Math.round(d.v * 1000) / 1000;
    if (!near(got, b.dims[i])) { invBad++; bad.push(`不变性 ${b.num} dims[${i}] ${got} ≠ ${b.dims[i]}`); }
  });
}
ok(invBad === 0, `引擎不变性差异 ${invBad} 处`);
console.log(`  ${baseline.samples.length} 样本四轴+五维逐值一致（差异 ${invBad}）`);

/* ---------- ② 口径对照：5 样本独立手算对账全号求和口径 ---------- */
console.log('=== ② 口径对照手算对账（5 样本，全号求和口径独立复算）===');
const CAL_SAMPLES = ['13866863131', '15012345678', '18888888888', '13844444444', '13805050505'];
for (const n of CAL_SAMPLES) {
  /* 独立手算：逐位相加 → mod 80（整除取 80）→ 查 SHULI 表 → 30 + w×70 */
  let sum = 0;
  for (const ch of n) sum += ch.charCodeAt(0) - 48;
  const idx = sum % 80 === 0 ? 80 : sum % 80;
  const wantPoint = 30 + SHULI[idx].w * 70;
  const c = caliberCompare(n);
  ok(c.ok, `口径 ${n} caliberCompare 失败`);
  ok(c.full.sum === sum, `口径 ${n} 全号和 ${c.full.sum} ≠ 手算 ${sum}`);
  ok(c.full.idx === idx, `口径 ${n} 全号灵数 ${c.full.idx} ≠ 手算 ${idx}`);
  ok(c.full.n === SHULI[idx].n, `口径 ${n} 全号数理名 ${c.full.n} ≠ ${SHULI[idx].n}`);
  ok(near(c.full.point, wantPoint), `口径 ${n} 全号数理分 ${c.full.point} ≠ 手算 ${wantPoint}`);
  const r = analyze(n);
  ok(near(c.site.total, r.total), `口径 ${n} 本站总分与 analyze 不一致`);
  ok(c.tail.idx === r.shuli.idx && near(c.tail.point, r.shuli.point), `口径 ${n} 后四位口径与引擎不一致`);
  console.log(`  ${n}: 全号和 ${sum} → 灵数 ${idx}「${SHULI[idx].n}」${wantPoint} 分 · 本站 ${c.site.total} · 后四位 ${c.tail.idx}「${c.tail.n}」${c.tail.point} 分`);
}

/* ---------- ③ 示例盘 + 对比静态对账 ---------- */
console.log('=== ③ 首页静态预渲染对账（示例盘 / 对比排名）===');
const indexHtml = readFileSync(join(WEB, 'index.html'), 'utf8');
const exNum = (indexHtml.match(/data-example-num="(\d{11})"/) || [])[1];
const exTotal = (indexHtml.match(/data-example-total="(\d+)"/) || [])[1];
ok(!!exNum, '首页缺示例盘 data-example-num');
if (exNum) {
  const r = analyze(exNum);
  ok(Math.round(r.total) === +exTotal, `示例盘分数 ${exTotal} ≠ 引擎 ${Math.round(r.total)}`);
  ok(indexHtml.includes(r.shuli.n), `示例盘缺数理名 ${r.shuli.n}`);
  ok(indexHtml.includes(r.magnet.groups[3].info.n), `示例盘缺收尾磁场名 ${r.magnet.groups[3].info.n}`);
  ok(indexHtml.includes('示例盘') && indexHtml.includes('换成我的号码测'), '示例盘缺标注或换号入口');
  ok(indexHtml.includes(`综合 ${Math.round(r.total)} 分`), '示例盘缺综合分数文本');
  console.log(`  示例号 ${exNum} 综合 ${Math.round(r.total)} · 数理 ${r.shuli.idx}「${r.shuli.n}」· 收尾磁场 ${r.magnet.groups[3].info.n}`);
}
const cmpRows = [...indexHtml.matchAll(/<tr data-num="(\d{11})" data-total="(\d+)">/g)];
ok(cmpRows.length === 3, `对比示例排名应 3 行，实得 ${cmpRows.length}`);
let prev = Infinity, orderOk = true;
for (const [, n, t] of cmpRows) {
  const r = analyze(n);
  ok(Math.round(r.total) === +t, `对比行 ${n} 分数 ${t} ≠ 引擎 ${Math.round(r.total)}`);
  if (+t > prev) orderOk = false;
  prev = +t;
}
ok(orderOk, '对比示例排名未按分数降序');
ok(indexHtml.includes('把我的候选号放进来比'), '对比区缺入口文案');

/* ---------- ④ 输入清洗属性测试：任意分隔格式 → 同一 11 位输出 ---------- */
console.log('=== ④ 输入清洗属性测试 ===');
const BASES = ['13800138000', '13919736868', '15012345678'];
const SEPS = [' ', '-', '(', ')', '.', '/', '　'];
let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
function scramble(base, prefix) {
  let out = prefix;
  for (const ch of base) {
    if (rnd() < 0.4) out += SEPS[Math.floor(rnd() * SEPS.length)];
    out += ch;
  }
  if (rnd() < 0.5) out = ' ' + out + ' ';
  return out;
}
let propBad = 0, propN = 0;
for (const base of BASES) {
  for (const prefix of ['', '+86', '0086', '086', '86', '+86 ', '0086-']) {
    for (let k = 0; k < 12; k++) {
      const v = scramble(base, prefix);
      propN++;
      if (normalizeInput(v) !== base) { propBad++; if (propBad < 4) bad.push(`清洗 ${JSON.stringify(v)} → ${normalizeInput(v)} ≠ ${base}`); }
      const val = validate(v);
      if (!val.ok || val.num !== base) { propBad++; if (propBad < 4) bad.push(`校验 ${JSON.stringify(v)} 未归一到 ${base}`); }
    }
  }
}
ok(propBad === 0, `清洗属性失败 ${propBad} 次`);
console.log(`  ${propN} 组分隔/区号变体全部归一到同一 11 位`);
ok(normalizeInput('08613800138000') === '13800138000', '086 前缀未剥离');
ok(indexHtml.includes('data-sample="13800138888"') && indexHtml.includes('data-sample="15012345678"') && indexHtml.includes('data-sample="13800138000"'), '样例胶囊缺失');

/* ---------- ⑤ 深链白名单 ---------- */
console.log('=== ⑤ 内容页预填深链白名单 ===');
for (const idx of [1, 11, 24, 33, 80]) {
  const d = parseDeepLink(`?shuli=${idx}&src=shuli-${idx}`);
  ok(d && d.num === exampleForShuli(idx), `shuli=${idx} 深链构造错误`);
  const r = analyze(d.num);
  ok(r.shuli.idx === idx, `shuli=${idx} 示例号灵数实为 ${r.shuli.idx}`);
}
for (const slug of ['tianyi', 'yannian', 'jueming', 'huohai']) {
  const d = parseDeepLink(`?cichang=${slug}`);
  ok(d && d.num === exampleForCichang(slug), `cichang=${slug} 深链构造错误`);
  const r = analyze(d.num);
  const tailG = r.magnet.groups[3].info.g;
  ok(CIGROUP[tailG] && d.num.slice(-2) === CIGROUP[tailG].t[0], `cichang=${slug} 收尾组不是目标星`);
}
for (const t of [0, 4, 8, 9]) {
  const d = parseDeepLink(`?tail=${t}`);
  ok(d && d.num === exampleForTail(t) && d.num.endsWith(String(t)), `tail=${t} 深链错误`);
}
ok(parseDeepLink('?guide=shouji-weihao-jixiong').num === '13866866868', 'guide 深链错误');
ok(parseDeepLink('?n=13800138000').num === '13800138000', 'n 深链错误');
for (const badQ of ['?shuli=99', '?shuli=abc', '?shuli=0', '?cichang=foo', '?tail=12', '?tail=x', '?guide=foo', '?n=123', '?n=23800138000']) {
  ok(parseDeepLink(badQ) === null, `非法深链 ${badQ} 应回落 null`);
}
ok(parseDeepLink('') === null, '空参数应回落 null');
/* 内容页链接在位抽查 */
const shuli33 = readFileSync(join(WEB, 'shuli/33.html'), 'utf8');
ok(shuli33.includes('/?shuli=33&src=shuli-33'), 'shuli 页缺预填深链');
const cichangTy = readFileSync(join(WEB, 'cichang/tianyi.html'), 'utf8');
ok(cichangTy.includes('/?cichang=tianyi&src=cichang-tianyi'), 'cichang 页缺预填深链');
const tail8 = readFileSync(join(WEB, 'tail/8.html'), 'utf8');
ok(tail8.includes('/?tail=8&src=tail-8'), 'tail 页缺预填深链');
const guide1 = readFileSync(join(WEB, 'guide/shouji-weihao-jixiong.html'), 'utf8');
ok(guide1.includes('/?guide=shouji-weihao-jixiong&src=guide-shouji-weihao-jixiong'), 'guide 页缺预填深链');

/* ---------- ⑥ 免费深度预览契约 ---------- */
console.log('=== ⑥ 免费深度预览契约 ===');
for (const n of ['13866863131', '13800138000', '13844444444']) {
  const r = analyze(n);
  const secs = reportPreview(r);
  ok(Array.isArray(secs) && secs.length === 4, `预览 ${n} 章节数应为 4`);
  const weak = [...r.dims].sort((a, b) => a.v - b.v)[0];
  ok(secs[0].free && secs[0].title.includes(weak.n), `预览 ${n} 首节应为弱项 ${weak.n}`);
  ok(secs[0].body.includes(weak.d.slice(0, 12)), `预览 ${n} 首节未含弱项全文`);
  ok(secs.slice(1).every(s => !s.free && s.first && s.body.startsWith(s.first)), `预览 ${n} 折叠节首句契约不符`);
  ok(secs[1].title.includes('主导磁场') && secs[2].title.includes('五行'), `预览 ${n} 目录缺主导磁场/五行节`);
}
const appJs = readFileSync(join(WEB, 'js/app.js'), 'utf8');
ok(appJs.includes('深度报告即将开通 · 先看免费预览'), '结果页缺预览 CTA 文案');
ok(appJs.includes("track('report_preview_view'"), '缺 report_preview_view 埋点');
for (const ev of ['input_start', 'cast_done', 'compare_add', 'share_click']) {
  ok(appJs.includes(`'${ev}'`), `缺 GA 事件 ${ev}`);
}

/* ---------- ⑦ 爱发电零残留 + 旧价格入口清除 ---------- */
console.log('=== ⑦ 爱发电零残留 ===');
function walk(dir) {
  return readdirSync(dir).flatMap(f => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}
const webFiles = walk(WEB).filter(p => /\.(html|js|css|txt|xml)$/.test(p));
let afdianHits = 0;
for (const p of webFiles) {
  const t = readFileSync(p, 'utf8');
  if (t.includes('爱发电')) { afdianHits++; bad.push(`爱发电残留: ${p}`); }
}
ok(afdianHits === 0, `爱发电残留 ${afdianHits} 文件`);
for (const p of ['index.html', 'report.html', 'shuli/33.html']) {
  ok(!readFileSync(join(WEB, p), 'utf8').includes('¥9.9'), `${p} 仍有 ¥9.9 入口文案`);
}
ok(readFileSync(join(WEB, 'report.html'), 'utf8').includes('免费深度预览'), 'report 页未同步免费预览口径');
console.log(`  扫描 ${webFiles.length} 个 web 文件，爱发电命中 ${afdianHits}`);

/* ---------- ⑧ 广告位在位 ---------- */
console.log('=== ⑧ 广告位预留 ===');
for (const pos of ['result-verdict', 'result-dims', 'result-advice']) {
  ok(appJs.includes(`adSlot('${pos}')`), `结果页缺广告位 ${pos}`);
}
for (const p of ['shuli/33.html', 'cichang/tianyi.html', 'tail/8.html', 'guide/shouji-weihao-jixiong.html']) {
  const t = readFileSync(join(WEB, p), 'utf8');
  ok(t.includes('data-ad-pos="content-mid"') && t.includes('data-ad-pos="content-footer"'), `${p} 缺内容页广告位`);
}
const css = readFileSync(join(WEB, 'style.css'), 'utf8');
ok(/\.ad-slot\{height:0/.test(css), '广告位空容器未定版为不占高');

/* ---------- ⑨ 敏感扫描：肯定式承诺零命中 ---------- */
console.log('=== ⑨ 敏感扫描（保证/改运/转运/必发：肯定式承诺）===');
/* 扫描口径：只拦「肯定式结果承诺」——改运/转运/必发本身即承诺词；
   保证 须与结果类名词（结果/运势/发财/赚钱/成功/收益）连用才算承诺，
   「保证收尾入吉星」类普通动词用法与「不保证/不承诺…保证」否定式合规表述不计。 */
const SENS = ['改运', '转运', '必发'];
const OUTCOME = ['结果', '运势', '发财', '赚钱', '成功', '收益', '改运', '转运'];
let sensBad = 0, sensNeg = 0;
const negatedBefore = (t, i) => /不|无|未|非|禁|没有/.test(t.slice(Math.max(0, i - 24), i));
for (const p of webFiles) {
  const t = readFileSync(p, 'utf8');
  for (const w of SENS) {
    let i = 0;
    while ((i = t.indexOf(w, i)) >= 0) {
      if (negatedBefore(t, i)) sensNeg++;
      else { sensBad++; if (sensBad < 6) bad.push(`敏感词肯定式命中 ${w} @ ${p}: …${t.slice(Math.max(0, i - 12), i + 12)}…`); }
      i += w.length;
    }
  }
  let i = 0;
  while ((i = t.indexOf('保证', i)) >= 0) {
    const around = t.slice(i, i + 14);
    const isPromise = OUTCOME.some(o => around.includes(o)) || /结果保证|保证任何/.test(t.slice(Math.max(0, i - 6), i + 8));
    if (isPromise && !negatedBefore(t, i)) {
      sensBad++; if (sensBad < 6) bad.push(`敏感词肯定式命中 保证 @ ${p}: …${t.slice(Math.max(0, i - 12), i + 12)}…`);
    } else if (isPromise) sensNeg++;
    i += 2;
  }
}
ok(sensBad === 0, `敏感词肯定式命中 ${sensBad} 处`);
console.log(`  肯定式命中 ${sensBad} · 否定式合规表述 ${sensNeg} 处（不保证/不承诺改运等）`);

console.log(`\n===== P0 通过 ${pass} / 失败 ${fail} =====`);
if (bad.length) { console.log('\n失败明细（前 30）:'); bad.slice(0, 30).forEach(b => console.log('  ✗ ' + b)); }
process.exitCode = fail ? 1 : 0;
