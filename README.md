# 号码玄机 · 号码吉凶查询站

手机号码吉凶测算站（纯前端静态站 / PWA）：输入手机号，以 81 数理、八星数字磁场、河图五行与号码形态四轴测算吉凶，输出五维画像与化解建议。全部计算在浏览器本地完成，号码不上传。线上地址：laicai.us.ci。

## 目录结构

- `web/`：站点文件
  - `index.html`：页面入口
  - `js/`：业务脚本 —— app.js 主逻辑、engine.js 测算引擎、data.js 数据、compare.js 号码对比、share.js 分享
  - `style.css`：全局样式；`sw.js`：Service Worker；`manifest.json`：PWA 配置
  - `haoma-single.html`：全内联的单文件镜像版（用于分发到 CDN 多线路）
- `scripts/`：维护脚本 —— audit.mjs 审计、calibrate.mjs 校准、test-*.mjs 测试、make_icons.py 图标生成

## 说明与部署

仓库根目录暂无入口文件（入口文件待补），站点文件都在 `web/` 下；部署时以 `web/` 为站点根目录做静态托管即可（`web/_headers` 为托管响应头配置）。
