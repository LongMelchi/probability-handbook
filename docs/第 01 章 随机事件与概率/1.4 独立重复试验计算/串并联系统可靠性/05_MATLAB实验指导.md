# 串并联系统可靠性 · MATLAB实验指导

## 对照三种结构

模型脚本比较串联、并联、共用供电和各自供电。前两种算例没有额外供电节点。核对输出 0.72、0.98、0.931、0.9652。

核验脚本把各支路可靠度统一为 90%，从一路增加到八路。比较两条曲线各自的上限，观察共用电源曲线如何逐渐贴近 95%。

## 运行方法

下载 [reliability_model.m](matlab/reliability_model.m) 和 [reliability_check.m](matlab/reliability_check.m)。在 MATLAB 当前文件夹中先运行 reliability_model，再单独运行 reliability_check。两份脚本都使用模拟参数，无需外部数据。

输入 `separate-shared` 核对差值为 0.0342。执行核验脚本后可输入 `diff(common)`，依次查看新增一条支路的增益。

## 与网页对照

用 A、B 表示两个单元成功。串联系统只有一条路径，要求 $A\cap B$。并联系统有两条备选路径，要求 $A\cup B$。

网页恢复默认参数后再与脚本核对。脚本中断言检查的是默认算例，改变输入后需用独立手算结果复核。
