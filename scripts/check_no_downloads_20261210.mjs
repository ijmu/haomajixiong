/* Safe Browsing 门禁（2026-12-10）：全站不得存在下载触发点。
   判定：程序化下载（a.download / createObjectURL / download 属性）、
   可执行/压缩/文档类文件链接、Content-Disposition 附件头，命中即失败。
   图片保存只允许页面内展示（data URL）+ 系统分享。 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';

const ROOT = new URL('../web/', import.meta.url).pathname;
const BAD_EXT = new Set(['.exe', '.msi', '.dmg', '.pkg', '.apk', '.ipa', '.zip', '.rar', '.7z', '.tar', '.gz', '.bat', '.cmd', '.ps1', '.sh', '.scr', '.com', '.jar', '.pdf', '.docx', '.xlsx', '.pptx', '.html.']);
const PATTERNS = [
  { re: /\.download\s*=/, name: 'a.download 程序化下载' },
  { re: /createObjectURL/, name: 'createObjectURL blob 下载链路' },
  { re: /\bdownload\s*=\s*["']/, name: 'download 属性' },
  { re: /Content-Disposition/i, name: 'Content-Disposition 附件头' },
  { re: /href\s*=\s*["'][^"']*\.(exe|msi|dmg|pkg|apk|zip|rar|7z|bat|ps1|scr|jar)["'?]/i, name: '可执行/压缩文件链接' },
  { re: /blob:/, name: 'blob: 引用' },
  { re: /\bnew\s+Blob\s*\(/, name: 'Blob 文件生成' },
  { re: /\bnew\s+File\s*\(/, name: 'File 文件生成' },
  { re: /\batob\s*\(/, name: 'atob 解码生成文件' },
  { re: /canShare\s*\(\s*\{\s*files/, name: '系统分享带文件' },
  { re: /\.toBlob\s*\(/, name: 'canvas toBlob 文件生成' },
];

let fails = 0;
function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) { walk(p); continue; }
    const ext = extname(name).toLowerCase();
    if (BAD_EXT.has(ext)) { console.log(`FAIL 可下载文件类型: ${p}`); fails++; continue; }
    if (!['.html', '.js', '.css', '.json', '.xml', '.txt', ''].includes(ext)) continue;
    const text = readFileSync(p, 'utf8');
    for (const { re, name: label } of PATTERNS) {
      if (re.test(text)) { console.log(`FAIL ${label}: ${p}`); fails++; }
    }
  }
}
walk(ROOT);
if (fails) { console.log(`check_no_downloads: ${fails} 处命中`); process.exit(1); }
console.log('check_no_downloads: OK（0 下载触发点）');
