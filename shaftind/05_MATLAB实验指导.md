# 正态样本均值与样本方差的独立性 · MATLAB实验指导

机床 A 的抽检表分两列，一列写每批平均偏差，一列写批内样本方差。把第二列遮住，只告诉你某批均值比平时偏大。你能据此猜测第二列更大还是更小吗？

这两列来自完全相同的一批读数。要判断它们是否独立，需要看这些读数的联合分布。

## 运行方法

下载 [shaftind_model.m](matlab/shaftind_model.m) 和 [shaftind_check.m](matlab/shaftind_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
shaftind_model
shaftind_check
```

## 用相同的坐标读四张图

运行 shaftind_model，比较四种总体下的散点和相关系数。运行 shaftind_check，逐批核对均匀分布的方差上界，再比较两组样本方差的平均值。

## 相关系数为零仍有规律

「不相关与独立」把各批按均值是否远离中心分成两组。若两个偏差独立均匀分布在 $[-a,a]$，给定均值 $m$ 后，两件只能写成 $m+d,m-d$，且 $|d|\le a-|m|$。

于是 $S^2=2d^2\le2(a-|m|)^2$。越靠近端点，可能的方差上限越低。但把读数全部反号，均值反号、方差不变，故协方差为零。这里有明确的依赖关系。

## 核验代码

```matlab
% 5.3.4 正态样本均值与样本方差的独立性 · 仿真直径偏差以微米计
rng(5304,'twister'); N=30000;
X=10*sqrt(12)*(rand(N,2)-.5);
M=mean(X,2); V=var(X,0,2); D=(X(:,1)-X(:,2))/sqrt(2);
assert(max(abs(V-D.^2))<1e-9);
assert(all(abs(M)+sqrt(V/2)<=10*sqrt(3)+1e-9));
g=abs(M)>10/sqrt(2);
disp([mean(V(~g)),mean(V(g))]);
```

网页与 MATLAB 使用不同随机数流，比较理论量和大量重复抽样后的频率。
