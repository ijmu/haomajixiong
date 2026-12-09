/* test-report-gen.mjs · 爱发电订单校验 + 深度报告数据契约测试
 * 运行：node scripts/test-report-gen.mjs
 */
import { validateOrderNo, parseOrderTs, bindCheck } from '../web/js/order-check.js';
import { analyze } from '../web/js/engine.js';

let pass = 0, fail = 0;
const t = (name, cond) => { cond ? pass++ : (fail++, console.log('FAIL:', name)); };
const NOW = Date.UTC(2026, 11, 9, 16, 0, 0); /* 2026-12-10 00:00 北京时间 */

/* 官方示例订单号：2021-06-23 21:38:37 + 序号 */
const sample = '202106232138371083454010626';
const v1 = validateOrderNo(sample, NOW);
t('官方示例订单号通过', v1.ok === true);
t('示例时间戳解析正确', v1.ts === Date.UTC(2021, 5, 23, 13, 38, 37));

t('空输入拒绝', validateOrderNo('', NOW).ok === false);
t('非数字拒绝', validateOrderNo('20210623213837108345401062a', NOW).ok === false);
t('26 位拒绝', validateOrderNo('20210623213837108345401062', NOW).ok === false);
t('28 位拒绝', validateOrderNo('2021062321383710834540106266', NOW).ok === false);
t('不存在的日期拒绝（13 月）', validateOrderNo('202613232138371083454010626', NOW).ok === false);
t('不存在的日期拒绝（2 月 30 日）', validateOrderNo('202102302138371083454010626', NOW).ok === false);
t('未来订单拒绝', validateOrderNo('202612250000001083454010626', NOW).ok === false);
t('2019 年前拒绝', validateOrderNo('201806232138371083454010626', NOW).ok === false);
t('空格与连字符容忍', validateOrderNo('2021 0623-2138 3710 8345 4010 626', NOW).ok === true);
t('parseOrderTs 拒绝 24 时', parseOrderTs('202106232438371083454010626') === null);

/* 绑定：一单一份 */
t('未绑定通过', bindCheck({}, sample, '13800138000').ok === true);
t('同号复用通过', bindCheck({ [sample]: '13800138000' }, sample, '13800138000').ok === true);
t('异号复用拒绝', bindCheck({ [sample]: '13800138000' }, sample, '13900139000').ok === false);

/* 报告数据契约：report-gen.js 依赖的字段必须齐全 */
const r = analyze('13800138000');
t('analyze ok', r.ok === true);
t('五维齐全', r.dims.length === 5 && r.dims.every(d => d.k && d.n && typeof d.v === 'number' && d.d));
t('磁场四组', r.magnet.groups.length === 4 && r.magnet.groups.every(g => g.pair && g.info && g.info.n));
t('数理字段', typeof r.shuli.idx === 'number' && r.shuli.n && r.shuli.s);
t('五行字段', r.five.cnt && Array.isArray(r.five.missing) && typeof r.five.score === 'number');
t('形态字段', Array.isArray(r.pattern.feats) && r.pattern.feats.length > 0);
t('建议字段', Array.isArray(r.advice) && r.advice.every(a => a.t && a.d));
t('评级字段', r.grade.grade && r.grade.qian && r.verdict.length === 2);
t('总分区间', r.total >= 1 && r.total <= 99);

/* 对比排序契约：多个候选可按 total 排序且互不相等号可区分 */
const c = analyze('13912345678');
t('候选 analyze ok', c.ok === true && c.num !== r.num);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
