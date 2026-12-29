# 单调变换公式法 · MATLAB实验指导

在电机试验台上，每转一圈产生一个脉冲。模拟不同工作点，令相邻脉冲间的周期 $T$ 均匀分布在 10 至 30 ms。工程师把周期换算成每分钟转数 $R$，即 rpm。哪一段转速最容易出现？

## 运行方法

下载 [rpm_model.m](matlab/rpm_model.m) 和 [rpm_check.m](matlab/rpm_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
rpm_model
rpm_check
```

## 从两个坐标系核对概率

模型脚本画出转速的分布函数与密度，积分检查总面积为一。核验脚本将 2000 至 6000 rpm 划成四段，从两端反推周期，再对每段转速密度积分。两列结果均应为 0.5、0.25、0.15、0.1。

## 密度高度能否当成区间概率？

在 3000 rpm 处，密度为 $1/3000$ 每 rpm。若转速容差为 ±100 rpm，使用中心密度乘以宽度 200 得约 6.6667%。精确计算为

$$P(2900\le R\le3100)=3000\left(\frac1{2900}-\frac1{3100}\right)\approx0.066741.$$

检查单位，密度乘转速宽度才是无量纲的概率。单个转速的概率仍为零。

## 核验代码

```matlab
edges=2000:1000:6000; periods=60000./edges;
fromTime=-diff(periods)/20; f=@(r)3000./r.^2;
fromSpeed=arrayfun(@(a,b)integral(f,a,b),edges(1:end-1),edges(2:end));
disp([fromTime' fromSpeed']); assert(max(abs(fromTime-fromSpeed))<1e-10)
assert(abs(fromTime(1)-.5)<1e-10 && abs(fromTime(4)-.1)<1e-10)
```

修改参数后，请根据新题设重算断言所用的参考值。
