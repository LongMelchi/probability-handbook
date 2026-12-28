# 指数分布 · MATLAB实验指导

沿用平均每秒 2 个脉冲的齐次泊松过程。从固定时刻打开计时器，记到第一个脉冲的时间为 $T$，单位为秒。等了半秒还没有脉冲的机会有多大？

## 运行方法

下载 [exponential_model.m](matlab/exponential_model.m) 和 [exponential_check.m](matlab/exponential_check.m)，切换到文件所在目录。两份脚本可以分别运行，默认使用模拟参数。先做手算，再对照命令窗口的输出。

```matlab
exponential_model
exponential_check
```

## 用两条曲线互相检查

模型脚本同时绘制生存函数与分布函数，交点对应中位数。核验脚本分别计算条件概率比和半秒空窗率，再把 5% 超时门槛代回原式。

## 等待超时怎么设？

已经等了一秒，再等半秒仍无脉冲的条件概率是 $e^{-1}$。若从开始就要求超时概率最多 5%，解 $e^{-2t}\le0.05$，得到 $t\ge\ln(20)/2\approx1.498$ 秒。

## 核验代码

```matlab
s=0:.25:2; t=.5; S=@(x) exp(-2*x);
v=S(s+t)./S(s); limit=log(20)/2; disp([v' repmat(S(t),numel(v),1)])
assert(max(abs(v-S(t)))<1e-12 && abs(S(limit)-.05)<1e-12)
```

修改参数时，请同步重新计算断言所用的参考值。仿真频率与理论值之间允许存在抽样误差。
