# 正态总体样本均值的精确分布 · MATLAB实验指导

换刀后先加工三根转轴。假定稳定状态下每根的直径偏差独立服从 $N(0,10^2)$，单位 μm。工艺员想知道，三根的平均偏差超过正负 10 μm 的概率有多大？

有人担心抽三根太少，不能用正态分布。关键要看单件偏差的模型是怎样给出的。

## 运行方法

下载 [shaftnormal_model.m](matlab/shaftnormal_model.m) 和 [shaftnormal_check.m](matlab/shaftnormal_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
shaftnormal_model
shaftnormal_check
```

## 做一次小样本反例

运行 shaftnormal_model，先看左尾，再看峰顶。将批量改成 30，观察偏态总体的均值分布如何变化。运行 shaftnormal_check，核对三件正态均值越界的精确概率。

## 平均尺寸合格，单件就合格吗

在「均值越界」把中心设为 20、标准差设为 10，抽取三件。单件高于 30 μm 的概率约 15.87%，均值高于 30 μm 的概率约 4.16%。实验还计入了下侧越界。

例如三根偏差为 35、10、15，平均值为 20，却有一件已经超差。公差原本约束单件，实验把同一门槛用于均值，是为了比较两个事件。

## 核验代码

```matlab
% 5.3.3 正态总体样本均值的精确分布 · 仿真直径偏差以微米计
rng(5303,'twister'); N=30000;
n=3; X=10*randn(N,n); M=mean(X,2);
p=erfc(sqrt(n/2)); freq=mean(abs(M)>10);
assert(abs(freq-p)<.015);
assert(all(mean(-log(rand(N,n))-1,2)>=-1));
disp([freq,p]);
```

网页与 MATLAB 使用不同随机数流，比较理论量和大量重复抽样后的频率。
