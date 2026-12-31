# t 分布 · MATLAB实验指导

在已知高程 50 m 的控制点上，新读数为 50.02 m。若仪器标准差已知为 1 cm，这次误差是两个标准差。但外业组只带来三次独立标定记录，算出的均方根恰好也是 1 cm。

两份报告都会写出 2。若把标定和新测量一起重做很多次，哪份报告更容易出现绝对值超过 2 的数字？

## 运行方法

下载 [surveyt_model.m](matlab/surveyt_model.m) 和 [surveyt_check.m](matlab/surveyt_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
surveyt_model
surveyt_check
```

## 重复小样本标定

运行 surveyt_model，比较两种标准化的超限频率。把标定次数从 3 改到 10，保留相同的门槛。运行 surveyt_check，核对四种自由度下的双尾概率。

## 三次标定够不够用正态表

「厚尾与自由度」中，三次标定时 $P(|T|>2)\approx13.93\%$，标准正态约为 4.55%。按正态表解读会把很常见的波动看得过于罕见。

随着 $n$ 增大，$V/n$ 是独立标准正态平方的平均，依概率趋近 1。由此 $T$ 依分布趋近标准正态。图上只涂右尾的一部分，表中给出两端的完整概率。

## 核验代码

```matlab
% 5.2.3 t 分布 · 独立仿真，使用 MATLAB 基础函数
rng(5203,'twister'); N=50000;
for n=[1 3 10 60]
    p=betainc(n/(n+4),n/2,.5);
    assert(p>erfc(sqrt(2)));
    fprintf('df %d  two-sided %.6f\n',n,p);
end
assert(abs(betainc(.5,.5,.5)-.5)<1e-12);
```

网页与 MATLAB 比较理论量，随机数序列可以不同。
