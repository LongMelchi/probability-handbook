# 概率手册 · 本地运行

Windows 已安装 Node.js 22 时，双击上级目录的「启动网站.cmd」。保持命令窗口打开，访问 [本地首页](http://127.0.0.1:4173/)。按 Ctrl+C 停止服务。重复双击会尝试打开已有页面。

也可在本目录执行 `node server.mjs`。端口被其他程序占用时，先在 PowerShell 设置 `$env:PORT=4370`，再启动并访问控制台打印的地址。

## 离线与维护

保留项目根目录、知识目录、docs 和 website 的相对位置。运行依赖已随 vendor 提供，日常学习无需 npm 安装。仅在重新准备开发环境时执行 `npm ci --ignore-scripts` 和 `npm run vendor`。数学公式、字体、Markdown 解析与模拟计算均在本地完成。中文使用系统微软雅黑。

- `npm test` 检查数学模型与目录。
- `npm run browser` 在本机 Chrome 或 Edge 中运行无头测试，临时启动测试服务。
- MATLAB 复现见正态分布资料包的第 05 份文档。
