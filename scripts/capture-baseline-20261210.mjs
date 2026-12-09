/* capture-baseline-20261210.mjs · 改版前引擎基线冻结（P0 验收门禁）
   用途：在改版动手前把 ≥20 个样本号的四轴分数冻结到 baseline-20261210.json；
   改版后由 test-p0-20261210.mjs 逐值对账，证明引擎不变性（只动呈现与入口）。
   样本覆盖：带4 / 豹子 / 顺子 / 含0·5多 / 普通号 / 高分号。 */
import { analyze } from '../web/js/engine.js';
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const SAMPLES = [
  '13800138000', // 普通号（占位示例）
  '13866866868', // 高分候选
  '13919736868',
  '15012345678', // 顺子尾 5678
  '13812345678', // 顺子
  '18888888888', // 豹子 8 连
  '13866668888', // 豹子双段
  '13911112222', // 豹子
  '13844444444', // 带4多 + 豹子4
  '13444440000', // 带4 + 含0多
  '13800138004', // 带4尾
  '15944445678', // 带4
  '13805050505', // 含0·5多
  '13500550055', // 含0·5多
  '13850005000', // 含0·5
  '17701020304', // 含0多
  '15900001234', // 含0
  '13866863131', // 天医收尾 31
  '13919739191', // 延年收尾 91
  '13866861212', // 绝命收尾 12
  '13612348888', // 尾8888
  '13800138888', // 尾8888 样例
  '13912345678',
  '17712349876', // 倒顺尾
  '13866869494', // 4尾天医收尾
  '15098765432', // 倒顺
];

const rows = SAMPLES.map(n => {
  const r = analyze(n);
  if (!r.ok) throw new Error(`sample invalid: ${n} ${r.err}`);
  return {
    num: n,
    total: r.total,
    grade: r.grade.grade,
    magnet: Math.round(r.magnet.score * 1000) / 1000,
    shuliPoint: Math.round(r.shuli.point * 1000) / 1000,
    shuliIdx: r.shuli.idx,
    pattern: Math.round(r.pattern.score * 1000) / 1000,
    five: Math.round(r.five.score * 1000) / 1000,
    dims: r.dims.map(d => Math.round(d.v * 1000) / 1000),
  };
});

const out = join(dirname(fileURLToPath(import.meta.url)), 'baseline-20261210.json');
writeFileSync(out, JSON.stringify({ captured: '2026-12-10 pre-P0 (branch base e570a7e)', samples: rows }, null, 2) + '\n');
console.log(`baseline captured: ${rows.length} samples -> scripts/baseline-20261210.json`);
for (const r of rows) console.log(`  ${r.num} total=${r.total} ${r.grade} mg=${r.magnet} sl=${r.shuliPoint}(idx${r.shuliIdx}) pt=${r.pattern} wx=${r.five}`);
