# 分布选型与模型检查 · MATLAB实验指导

同一台仪器输出周期相位、相邻脉冲间隔和测温误差。前两列都能换成毫秒，却不应仅凭单位选同一种分布。先写出每列的取值范围、采集机制和一道可检验的问题。

## 运行方法

下载 [modelcheck_model.m](matlab/modelcheck_model.m) 和 [modelcheck_check.m](matlab/modelcheck_check.m)，切换到文件所在目录。两份脚本可以分别运行，默认使用模拟参数。先做手算，再对照命令窗口的输出。

```matlab
modelcheck_model
modelcheck_check
```

## 保留原始值再做诊断

模型脚本生成均匀相位、指数间隔与正态误差。核验脚本模拟时钟锁定、固定屏蔽和限幅。分别看分箱、短间隔比例和边界点比例，不要只核对平均值。

## 误差有偏与限幅怎样区分？

切换三组模拟测温误差。峰整体向右移时，先检查校准和均值。两端大量数值恰好等于边界时，检查限幅或量化。分箱图只能提示堆积，必须回到原始精度确认点质量。

## 核验代码

```matlab
rng(42,'twister'); n=100000;
locked=5*ones(n,1); observed=.2-log(1-rand(n,1))/2;
clipped=max(-.5,min(.5,.5*randn(n,1)));
disp([histcounts(locked,0:2:10)/n mean(observed<.2) mean(abs(clipped)==.5)])
assert(all(locked==5) && all(observed>=.2) && abs(mean(abs(clipped)==.5)-.31731)<.01)
```

修改参数时，请同步重新计算断言所用的参考值。仿真频率与理论值之间允许存在抽样误差。
