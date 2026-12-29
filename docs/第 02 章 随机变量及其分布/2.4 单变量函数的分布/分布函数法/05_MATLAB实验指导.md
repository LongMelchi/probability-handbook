# 分布函数法 · MATLAB实验指导

模拟激光测距模块对不同位置的目标采样。设已扣除固定电子延时，往返时间 $T$ 在 20 至 60 ns 上均匀分布。取光速近似值 $c=0.30$ m/ns。单程距离是多少？测得距离不超过 6 m 的概率又是多少？

这里的时间变化来自模拟目标位置。对同一固定目标重复测量，计时误差未必均匀。

## 运行方法

下载 [rangecdf_model.m](matlab/rangecdf_model.m) 和 [rangecdf_check.m](matlab/rangecdf_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
rangecdf_model
rangecdf_check
```

## 用等长小格复核跳跃

模型脚本从时间分布函数计算距离分布函数并检查区间外的值。核验脚本把时间区间划分成 12,000 个等长小格，取各格中点，再将显示距离截顶到 7 m。

比较严格小于、恰好等于和小于等于 7 m 的比例，分别为 2/3、1/3、1。这种等间距核对不依赖随机种子。

## 显示上限产生一处跳跃

若固件把 7 m 及以上的数值全部显示为 7，设 $Z=\min(D,7)$。对于 $z<7$，有 $F_Z(z)=F_D(z)$。从 7 起，$F_Z(z)=1$。

$$P(Z=7)=1-F_D(7^-)=1/3.$$

真实距离恰好等于 7 m 的概率为零，显示 7 m 却有正概率。读图时用右侧实心点减去左极限，不能只对斜线求导。

## 核验代码

```matlab
% Midpoints of equal-length cells avoid an endpoint convention
n=12000; time=20+40*((1:n)-.5)/n; distance=.15*time;
displayed=min(distance,7); p=[mean(displayed<7) mean(displayed==7) mean(displayed<=7)];
disp(p); assert(max(abs(p-[2/3 1/3 1]))<1e-12)
figure; histogram(displayed,'BinEdges',3:.1:7,'Normalization','probability'); xlabel('Display (m)')
```

修改参数后，请根据新题设重算断言所用的参考值。
