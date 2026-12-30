# 用矩估计拟合测量误差 · MATLAB实验指导

把仿真示波器的输入设为零，相当于模拟输入短接。屏幕上的电压仍在几毫伏范围内波动。现在要给出两个不同的测量结果，一项描述整条记录偏离零的位置，另一项描述它围绕自身中心的起伏。

本课统一使用毫伏。假设固定量程、带宽和温度下的误差 $X_i$ 独立同分布于 $N(\mu,\sigma^2)$，$\mu$ 表示仪器零偏，$\sigma$ 表示噪声标准差。

## 运行方法

下载 [voltfloor_model.m](matlab/voltfloor_model.m) 和 [voltfloor_check.m](matlab/voltfloor_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
voltfloor_model
voltfloor_check
```

## 核对方差函数的选项

运行 voltfloor_model，对照估计零偏、估计标准差和总有效值。voltfloor_check 用 var(x,1,2) 逐行除以点数，用 var(x,0,2) 逐行作自由度修正，核对两份报告的长期平均。

## 同批做两份报告

在「两个分母」中每批抽 5 点，真方差为 4 mV²。用分母 5 时理论期望为 3.2 mV²，分母 4 时为 4 mV²。两种算法使用相同的 2000 批观测。

增大批量，注意两条期望之间的差按 $4/n$ 缩小。即使某批的无偏估计偏离真值更远，也不违反无偏性的定义。

## 核验代码

```matlab
% 6.1.5 用矩估计拟合测量误差 · 固定种子的仿真数据
rng(6105,'twister'); N=30000;
n=5; x=3+2*randn(N,n); M=mean(x,2);
v=var(x,1,2); u=var(x,0,2);
assert(max(abs(v-mean((x-M).^2,2)))<1e-10);
assert(abs(mean(v)-3.2)<.08 && abs(mean(u)-4)<.1);
disp([mean(v),mean(u)]);
```

网页与 MATLAB 使用不同随机数流，比较理论量和大量重复抽样后的结果。
