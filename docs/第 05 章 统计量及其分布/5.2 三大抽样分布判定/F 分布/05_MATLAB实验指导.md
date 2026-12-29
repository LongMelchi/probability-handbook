# F 分布 · MATLAB实验指导

两台接收机分别对准高程为 50 m 的控制点。甲测 4 次，乙测 8 次。两组误差的平方和恰好都为 $16\ \mathrm{cm}^2$。能据此说两台设备的波动一样大吗？

按次平均后，甲为 4，乙为 2，观测比值为 2。即使两台设备真实精度相同，复测也会得到不同的比值。要评价 2 有多罕见，先求这个比值的分布。

## 运行方法

下载 [surveyf_model.m](matlab/surveyf_model.m) 和 [surveyf_check.m](matlab/surveyf_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
surveyf_model
surveyf_check
```

## 复现比值翻转

运行 surveyf_model，比较原始比和去掉方差比后的直方图。运行 surveyf_check，核对两个方向上的理论概率，再逐条检查甲乙比大于 2 的记录是否正好对应乙甲比小于一半。

## 把两台仪器的报告顺序调换

若 $W\sim F(m,n)$，则 $1/W\sim F(n,m)$。当 $a>0$ 时，事件 $W>a$ 与 $1/W<1/a$ 逐次相同。

在「交换设备」先取门槛 2，再切换到乙除甲。观察分布曲线和门槛都发生变化，尾部概率仍为 18.75%。若用下侧分位数，$q_p(m,n)=1/q_{1-p}(n,m)$。

## 核验代码

```matlab
% 5.2.4 F 分布 · 独立仿真，使用 MATLAB 基础函数
rng(5204,'twister'); N=50000;
m=4; n=8; c=2;
upper=betainc(n/(n+m*c),n/2,m/2);
lower=betainc(n*(1/c)/(n*(1/c)+m),n/2,m/2);
assert(abs(upper-lower)<1e-12);
u=sum(randn(N,m).^2,2); v=sum(randn(N,n).^2,2);
f=(u/m)./(v/n);
assert(isequal(f>c,1./f<1/c));
disp([upper,lower,mean(f>c)]);
```

网页与 MATLAB 比较理论量，随机数序列可以不同。
