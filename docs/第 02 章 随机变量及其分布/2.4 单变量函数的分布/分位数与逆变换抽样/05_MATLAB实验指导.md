# 分位数与逆变换抽样 · MATLAB实验指导

模拟一个传感器模块，每次请求有 2 ms 固定开销，再加一段均值为 4 ms 的指数等待。总延时记为 $T$，平均为 6 ms。若希望 95% 的请求在门槛内完成，应该设置多少毫秒？

## 运行方法

下载 [quantile_model.m](matlab/quantile_model.m) 和 [quantile_check.m](matlab/quantile_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
quantile_model
quantile_check
```

## 按相同序列复现实验

模型脚本计算四个连续分位点并代回累计曲线，再验证离散跳点。核验脚本使用与网页相同的递推序列和种子，将均匀数放在开区间内，避免直接计算 $\ln0$。

把网页种子设为 42，比较 10 ms 处的样本数、命中数和频率。改变种子会改变经验阶梯，理论曲线不变。

## 用经验分布检查模拟日志

固定尺度为 4 ms，产生 $n$ 个均匀数并分别送入 $Q$。用样本中不超过门槛的比例估计分布函数。

$$\widehat F_n(t)=\frac1n\sum_{i=1}^{n}\mathbf1_{\{T_i\le t\}}.$$

10 ms 处的理论值为 $1-e^{-2}\approx86.47\%$。默认种子 42 下，50、500、5000 次的命中数分别为 43、429、4299。第一次误差反而小于第二次。增大样本量并不保证每次都更接近理论值。

## 核验代码

```matlab
% Same sequence and half-step convention as the website
seed=42; N=5000; u=zeros(1,N);
for j=1:N
    seed=mod(1664525*seed+1013904223,2^32);
    u(j)=(seed+.5)/2^32;
end
latency=2-4*log1p(-u); sizes=[50 500 5000];
hits=arrayfun(@(n)sum(latency(1:n)<=10),sizes);
disp(table(sizes',hits',(hits./sizes)','VariableNames',{'Samples','Hits','Fraction'}))
assert(isequal(hits,[43 429 4299]))
t=0:.02:24; F=-expm1(-max(0,t-2)/4);
figure; plot(t,F); hold on; stairs([0 sort(latency)],(0:N)/N); xlim([0 24])
xlabel('Latency (ms)'); ylabel('CDF'); legend('Theory','Empirical')
```

修改参数后，请根据新题设重算断言所用的参考值。
