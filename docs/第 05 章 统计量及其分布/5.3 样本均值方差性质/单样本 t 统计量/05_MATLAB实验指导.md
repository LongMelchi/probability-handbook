# 单样本 t 统计量 · MATLAB实验指导

现场抽了 5 根转轴，偏差为 $-4,0,4,8,12$ μm。平均偏差 4 μm，量具显示很清楚。可是工艺员想问，这 4 μm 相当于均值通常波动幅度的多少倍？

机床真实标准差未知，手边也没有独立的标定批次。能否用同一张单子同时求平均值和波动？

## 运行方法

下载 [shaftt_model.m](matlab/shaftt_model.m) 和 [shaftt_check.m](matlab/shaftt_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
shaftt_model
shaftt_check
```

## 逐批比较两种算法

运行 shaftt_model，观察估计标准差对尾部的影响。shaftt_check 分别从原始样本和 $Z,Q$ 构造比值，比较每一批的结果，并核对双尾概率。

## 偏移也能制造更多越界

在「尾部校准」选择五件。中心正确时，已知 $\sigma$ 的标准正态量绝对值超过 2 的概率约为 4.55%，换用 $S$ 后，$t(4)$ 的相应概率约为 11.61%。

再把真实中心设为 6 μm，分子仍减去 0。此时分子标准化后带有 $0.6\sqrt n$ 的偏移，比值服从非中心 t 分布。橙色中心 t 曲线只用来对照。

## 核验代码

```matlab
% 5.3.6 单样本 t 统计量 · 仿真直径偏差以微米计
rng(5306,'twister'); N=30000;
n=5; k=n-1; X=10*randn(N,n);
Q=sum((X-mean(X,2)).^2,2)/100;
Z=mean(X,2)*sqrt(n)/10; T=mean(X,2)*sqrt(n)./std(X,0,2);
assert(max(abs(T-Z./sqrt(Q/k)))<1e-9);
p=betainc(k/(k+4),k/2,.5);
assert(abs(mean(abs(T)>2)-p)<.015); disp(p);
```

网页与 MATLAB 使用不同随机数流，比较理论量和大量重复抽样后的频率。
