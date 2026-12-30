# 两个正态总体的方差比 · MATLAB实验指导

两台机床的平均直径都接近 20.000 mm。A 抽 6 根，样本标准差 15 μm，B 抽 10 根，样本标准差 10 μm。有人说 A 的波动是 B 的 1.5 倍，也有人说是 2.25 倍。

两人说的量不同。标准差之比为 1.5，方差之比为 2.25。更关键的是，两份方差都来自有限样本，换一批还会得到别的数字。

## 运行方法

下载 [shaftratio_model.m](matlab/shaftratio_model.m) 和 [shaftratio_check.m](matlab/shaftratio_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
shaftratio_model
shaftratio_check
```

## 用程序查三处常见错误

运行 shaftratio_model，查看原始比与修正比。运行 shaftratio_check，核对交换顺序的事件是否逐条一致，再确认整体平移没有改变样本方差。检查件数、自由度和平方三个细节。

## 最后一次并排比较

打开「四种工况」，固定批次。先只改 B 的中心，观察均值差和方差比。再只改 B 的波动，注意原始方差比和修正后的 F 值。最后让两者同时改变。

两组标准差不同时，上一节的合并 t 缺少共同方差条件。方差比除以真实尺度比后，仍有 $F(5,9)$ 分布。仿真知道真实参数，实际测量单上需要明确哪些量未知。

## 核验代码

```matlab
% 5.3.8 两个正态总体的方差比 · 仿真直径偏差以微米计
rng(5308,'twister'); N=30000;
A=10*randn(N,5); B=10*randn(N,9);
F=var(A,0,2)./var(B,0,2);
assert(isequal(F>2,1./F<.5));
assert(max(abs(var(B+6,0,2)-var(B,0,2)))<1e-8);
p=betainc(8/(8+4*2),4,2);
assert(abs(mean(F>2)-p)<.015); disp([mean(F>2),p]);
```

网页与 MATLAB 使用不同随机数流，比较理论量和大量重复抽样后的频率。
