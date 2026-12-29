# 独立随机变量的分布可加性 · MATLAB实验指导

测试台要汇总三类量。输入端有两路折算到同一单位的独立正态误差，后台有两条独立的请求流，质检记录里还有两组独立的成功次数。三类量都要求和，但能沿用原来的分布模型吗？

先看误差。假设校准后两项误差均值为零，标准差分别为 3 mV 和 4 mV，合成误差是两项之和。它的标准差是 7 mV 吗？

## 运行方法

下载 [additionlaw_model.m](matlab/additionlaw_model.m) 和 [additionlaw_check.m](matlab/additionlaw_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
additionlaw_model
additionlaw_check
```

## 用 MATLAB 对照理论与卷积

additionlaw_model 先合成两路高斯误差，样本标准差应接近 5，再对两条泊松概率序列执行 conv，打印总数为 5 的概率。

additionlaw_check 核对前 13 项泊松概率，并分别卷积同成功率和不同成功率的二项序列。截断到 12 不影响总数不超过 12 的计算。

## 两条生产线的通过率不同

每条线独立检测两件，四件检测相互独立。若单次通过率全是 0.5，成功总数服从 $B(4,0.5)$，恰好两件通过的概率为 37.5%。

改成第一条线 0.2、第二条线 0.8。成功总数的期望仍为 2，但恰好两件通过的概率变为 51.36%。用平均成功率替代两种成功率会改变分布。

## 核验代码

```matlab
k=0:12; p=@(a) exp(-a)*a.^k./factorial(k);
v=conv(p(2),p(3)); assert(max(abs(v(1:13)-p(5)))<1e-10)
b=@(q) [(1-q)^2 2*q*(1-q) q^2];
same=conv(b(.5),b(.5)); mixed=conv(b(.2),b(.8));
disp([same;mixed])
assert(abs(mixed(3)-.5136)<1e-10 && abs(same(3)-.375)<1e-10)
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
