# 均匀分布 · MATLAB实验指导

时钟每 10 ms 刷新一次。模拟与时钟无同步关系的触发，假设相位在整个周期内均匀。以最近一次刷新为零点，$U$ 记录触发相位，单位为 ms。前 3 ms 能覆盖多少触发？

## 运行方法

下载 [uniform_model.m](matlab/uniform_model.m) 和 [uniform_check.m](matlab/uniform_check.m)，切换到文件所在目录。两份脚本可以分别运行，默认使用模拟参数。先做手算，再对照命令窗口的输出。

```matlab
uniform_model
uniform_check
```

## 检查区间外的读数

模型脚本将线性函数限制在 0 到 1 之间。核验脚本由两个内点解出区间，再把它们代回原式。试着在支持区间外取点，观察为何不能直接代入中间那段直线。

## 从通过率反求周期

左端为 0，周期至少 3 ms，已知前 3 ms 通过率为 30%。由 $3/b=0.3$ 得周期 10 ms。若两端都未知，一个概率通常不足以确定两个参数。

## 核验代码

```matlab
x=[2 6]; prob=[.2 .7]; width=diff(x)/diff(prob);
a=x(1)-width*prob(1); b=a+width; disp([a b])
assert(max(abs((x-a)/(b-a)-prob))<1e-12 && abs(a-.4)<1e-12)
```

修改参数时，请同步重新计算断言所用的参考值。仿真频率与理论值之间允许存在抽样误差。
