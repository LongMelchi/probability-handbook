# 马尔可夫不等式 · MATLAB实验指导

给一块 3.3 V 采集板做新的调度试验。这次每个一秒窗口整窗休眠或整窗工作，概率为 75% 和 25%，电流分别为 1 mA 和 9 mA。因此单窗能量 $W$ 分别为 3.3 或 29.7 mJ。

平均值仍为 9.9 mJ。若报告只保留均值，能否限制单窗能量达到 18 mJ 的概率？

## 运行方法

下载 [markov_model.m](matlab/markov_model.m) 和 [markov_check.m](matlab/markov_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
markov_model
markov_check
```

## 扫描预算门槛

模型脚本对 1 至 40 mJ 的整数门槛逐一计算精确概率和上界。核验脚本构造取等的两点分布，检查它们的均值相同。特别留意门槛超过 29.7 mJ 后的差别。

## 让偏差平方充当非负量

令 $W=(X-\mu)^2$，它的均值就是方差。取平方门槛 $a=t^2$，可得

$$P(|X-\mu|\ge t)=P(W\ge t^2)\le\frac{\sigma^2}{t^2}.$$

这就是切比雪夫不等式。零均值纹波的标准差若为 10 mV，容差为 30 mV，上界为 $100/900=1/9$。

## 核验代码

```matlab
for t=[10 18 30 40]
    p=9.9/t; values=[0 t]; mass=[1-p p];
    m=sum(values.*mass); disp([t m p])
    assert(abs(m-9.9)<1e-12 && abs(sum(mass(values>=t))-m/t)<1e-12)
end
assert(abs(100/30^2-1/9)<1e-12)
```

修改参数后，请根据新题设重算断言所用的参考值。
