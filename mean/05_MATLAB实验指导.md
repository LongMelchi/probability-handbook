# 数学期望 · MATLAB实验指导

模拟一块恒压 3.3 V 的采集板，每个一秒窗口里，电流在休眠时为 1 mA，在工作时为 9 mA，工作时间占 25%。在窗口内均匀随机选一个时刻，记读到的电流为 $I$。

仪器只会读到 1 或 9。工程师给出的平均电流却是 3 mA，这个数描述了什么？

## 运行方法

下载 [mean_model.m](matlab/mean_model.m) 和 [mean_check.m](matlab/mean_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
mean_model
mean_check
```

## 按状态和按时间各算一次

模型脚本计算两档贡献、四秒电荷与能量。核验脚本构造等时长的 75 个休眠格和 25 个工作格，对全部格子取平均，再积分核对线性斜坡。预期看到 3 和 5 两个不同均值。

## 从电流预算到周期能量

回到两状态模型。每秒通过的电荷为 3 mC，恒压 3.3 V 时一秒消耗 9.9 mJ。四个相同窗口合计 39.6 mJ。更一般地，只要每窗的平均耗能都为 9.9 mJ，即使窗口之间有关联，期望总能耗仍为四倍。

若电压也随负载变化，应对瞬时功率 $V I$ 求平均，单独的两个均值通常不足以确定功率。

## 核验代码

```matlab
% Independent numerical checks: discrete time allocation and linear ramp
i=[ones(1,75) 9*ones(1,25)]; ramp=@(t) 1+8*t;
v=[mean(i) integral(ramp,0,1)]; disp(v)
assert(max(abs(v-[3 5]))<1e-10)
```

修改参数后，请根据新题设重算断言所用的参考值。
