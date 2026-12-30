# 6.2.1 似然函数 · MATLAB实验指导

## 运行准备

使用 MATLAB R2016b 或更新版本，无需额外工具箱。将两个脚本保存到同一目录并切换到该目录，保存工作后先运行 model 再运行 check。脚本会清理当前变量并关闭图窗。固定种子 6201，随机模拟与网页使用不同的随机流，比较统计规律即可。

[mlefocus_model.m](./matlab/mlefocus_model.m) · [mlefocus_check.m](./matlab/mlefocus_check.m)

## 在 MATLAB 中重画曲线

把候选成功率按 0.001 等距排列，寻找最大值所在的横坐标，再对次数似然做同样操作。核验脚本检查两条曲线的位置及似然比。网格只给离散近似，本例网格恰好包含 0.8。

## 核对结果

八次合焦时，无论是否指定顺序，最大值点均为 0.8。 核验脚本通过后显示 Check passed。

![相对似然与合焦率 p](./images/mlefocus.svg)
