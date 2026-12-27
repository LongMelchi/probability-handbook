# 概率手册 · 本地运行

[访问 GitHub Pages](https://longmelchi.github.io/probability-handbook/) · [正态分布](https://longmelchi.github.io/probability-handbook/#normal) · [交互实验室](https://longmelchi.github.io/probability-handbook/#lab)

Windows 已安装 Node.js 22 时，双击上级目录的「启动网站.cmd」。保持命令窗口打开，访问 [本地首页](http://127.0.0.1:4173/)。按 Ctrl+C 停止服务。重复双击会尝试打开已有页面。

也可在本目录执行 `node server.mjs`。端口被其他程序占用时，先在 PowerShell 设置 `$env:PORT=4370`，再启动并访问控制台打印的地址。

## 离线与维护

首页“开始学习”进入 1.1.1 随机试验。对应的本地入口为 `#trial`、`#triallab/1`、`#cases/recheck` 和 `#trialdoc/1`。原有综合课保留在 `#events`。

1.1.2 样本空间与样本点的入口为 `#space`、`#spacelab/1`、`#cases/clock` 和 `#spacedoc/1`。两份脚本分别枚举编号分组和模拟时间戳量化。

保留项目根目录、知识目录、docs 和 website 的相对位置。运行依赖已随 vendor 提供，日常学习无需 npm 安装。仅在重新准备开发环境时执行 `npm ci --ignore-scripts` 和 `npm run vendor`。数学公式、字体、Markdown 解析与模拟计算均在本地完成。中文使用系统微软雅黑。

- `npm test` 检查数学模型与目录。
- `npm run browser` 在本机 Chrome 或 Edge 中运行无头测试，临时启动测试服务。
- MATLAB 复现见各课程资料包的第 05 份文档。

## 维护知识手册

新课程可直接采用[知识点建设标准与模板](../docs/知识点建设标准与模板.md)，其中包含教学设计、资料清单、接入步骤和验收方式。

章、节沿用[原始目录](../概率统计知识目录.md)。知识点、学习层级、目标、前置关系和建设状态来自[完整拆分目录](../docs/概率论与数理统计完整知识点拆分目录.md)。本地服务和静态构建共用 `outline.mjs` 生成 `points.json`，只输出知识点表格字段。修改目录后刷新本地网页即可查看。

新增条目时保留六列表格、编号锚点和前置链接格式，同步更新文档统计及测试计数。前置编号应指向更早的知识点。独立课按小节和标题匹配 `catalog.mjs` 中的 `topics`。课程涉及的知识点通过 `coverage` 对应到课程段落。上线前可用 `node build-pages.mjs --preview` 验证目录并构建到本地 `preview`。

手册支持按章、节或知识点定位，例如 `#book/2`、`#book/2.2` 和 `#book/2.2.8`。筛选仅改变可见的知识点，建设进度始终按全书和整章统计。

## 更新 GitHub Pages

源文件保存在 `main`。GitHub Pages 从同一仓库的 `gh-pages` 分支根目录发布。更新源文件后，在项目根目录运行以下命令。首次在另一台电脑操作时，先克隆发布分支到空的 `website/dist` 目录。

```powershell
if (!(Test-Path website/dist/.git)) {
  git clone --single-branch --branch gh-pages https://github.com/LongMelchi/probability-handbook.git website/dist
}
git -C website/dist pull --ff-only
node website/build-pages.mjs
```

构建脚本仅打包前端、字体、公式库、知识目录和已接入的课程资料。若上面任一步报错，先检查原因。成功后检查发布文件清单，再提交更新。

```powershell
git -C website/dist status --short
git -C website/dist add -- .
git -C website/dist commit -m "更新概率手册网站"
git -C website/dist push origin gh-pages
```
