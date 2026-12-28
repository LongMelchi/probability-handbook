# 常见概率分布之间的联系 · MATLAB实验指导

一盘 20 件元件，已知有 4 件次品。另有一条连续生产线，假设各件独立且次品率为 0.2。两边都取五件，比较没有次品的概率。

## 运行方法

下载 [distlinks_model.m](matlab/distlinks_model.m) 和 [distlinks_check.m](matlab/distlinks_check.m)，切换到文件所在目录。两份脚本可以分别运行，默认使用模拟参数。先做手算，再对照命令窗口的输出。

```matlab
distlinks_model
distlinks_check
```

## 比较绝对误差

模型脚本固定均值为 2，列出不同样本量下的二项与泊松零次概率。核验脚本对照超几何与放回抽样，并把“第 3 次成功不晚于第 5 轮”改写成二项尾概率。

## 固定轮数还是等到成功？

回到触发率 0.6 的独立采样。固定五次看成功数用二项分布，等首次用几何分布，等第三次用负二项分布。五次内收齐三次与五次中至少成功三次是同一事件，概率均为 0.68256。

## 核验代码

```matlab
miss=nchoosek(16,5)/nchoosek(20,5); disp([miss .8^5])
assert(miss<.8^5)
stop=sum(arrayfun(@(j)nchoosek(j-1,2)*.6^3*.4^(j-3),3:5));
tail=sum(arrayfun(@(j)nchoosek(5,j)*.6^j*.4^(5-j),3:5));
disp([stop tail]); assert(abs(stop-tail)<1e-12)
```

修改参数时，请同步重新计算断言所用的参考值。仿真频率与理论值之间允许存在抽样误差。
