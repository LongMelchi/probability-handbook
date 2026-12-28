# 几何分布 · MATLAB实验指导

反复按采集键，各轮独立，每轮以 0.6 的概率触发。一旦触发就停止。令 $T$ 表示包括成功那次在内的总轮数。

## 运行方法

下载 [geometric_model.m](matlab/geometric_model.m) 和 [geometric_check.m](matlab/geometric_check.m)，切换到文件所在目录。两份脚本可以分别运行，默认使用模拟参数。先做手算，再对照命令窗口的输出。

```matlab
geometric_model
geometric_check
```

## 验证尾概率

模型脚本列出前十二轮的概率并补上未完成的尾部。核验脚本改变已经失败的次数，比较条件概率与从头开始再试三轮的结果。

## 再给三次机会

已经失败两次，继续三次内至少成功一次的概率为 $1-0.4^3=0.936$。若从第一次开始计算五次内成功，则是 $1-0.4^5=0.98976$。后者尚未得知前两次失败。

## 核验代码

```matlab
q=.4; m=0:6; n=3;
conditional=1-q.^(m+n)./q.^m; disp([m' conditional'])
assert(max(abs(conditional-.936))<1e-12)
assert(q^5>.01 && q^6<=.01)
```

修改参数时，请同步重新计算断言所用的参考值。仿真频率与理论值之间允许存在抽样误差。
