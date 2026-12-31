# 两个正态总体的均值差与合并方差 · MATLAB实验指导

机床 A 抽检 5 件，平均偏差 2 μm。机床 B 抽检 11 件，平均偏差 8 μm。按 A 减 B 的顺序，观察到的差为 −6 μm。若两边都重新抽一批，这个差会波动多少？

一台机床的平均偏差碰巧偏高，另一台碰巧偏低，就能放大差异。我们需要同时计入两边的抽样波动。

## 运行方法

下载 [shaftpool_model.m](matlab/shaftpool_model.m) 和 [shaftpool_check.m](matlab/shaftpool_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
shaftpool_model
shaftpool_check
```

## 交换两批的件数

运行 shaftpool_model，记录两种工况的超限率。把 5 与 20 交换后再观察波动较大的机床获得了多少权重。shaftpool_check 还原真实差 −6，核对合并方差的平均与理论尾部。

## 共同方差假设失效时

「共同方差」中令 A 抽 5 根，B 抽 20 根。两边标准差均为 10 时，橙线是正确的参照。改为 A 的标准差为 20。真实差值方差为 $400/5+100/20=85$。

较小的 A 样本贡献了大部分均值差波动，合并方差却给较大的 B 样本更多权重。此时合并 t 的理论依据失效。可以单独估计两项方差，具体的近似推断留待后续。

## 核验代码

```matlab
% 5.3.7 两个正态总体的均值差与合并方差 · 仿真直径偏差以微米计
rng(5307,'twister'); N=30000;
m=5; n=11; X=10*randn(N,m); Y=6+10*randn(N,n);
P=((m-1)*var(X,0,2)+(n-1)*var(Y,0,2))/(m+n-2);
D=mean(X,2)-mean(Y,2)+6;
T=D./sqrt(P*(1/m+1/n)); k=m+n-2;
assert(abs(mean(P)-100)<2);
assert(abs(mean(abs(T)>2)-betainc(k/(k+4),k/2,.5))<.015);
disp([mean(P),mean(T)]);
```

网页与 MATLAB 使用不同随机数流，比较理论量和大量重复抽样后的频率。
