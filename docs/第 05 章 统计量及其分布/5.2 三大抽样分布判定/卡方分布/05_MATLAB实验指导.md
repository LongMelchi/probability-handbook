# 卡方分布 · MATLAB实验指导

把卫星定位接收机固定在控制点 $P_0=(100,200,50)$ m 上。某次解算位置为 $(101.6,201.6,50.4)$ m。东、北方向的误差都小于 2 m，水平偏离却达到 $\sqrt{1.6^2+1.6^2}\approx2.26$ m。

如果要求落在两米圆内，一百次大约能通过多少次？为隔离维数的影响，以下仿真假设三个方向独立，误差均为零均值正态量，每轴标准差均为 1 m。

## 运行方法

下载 [surveychi_model.m](matlab/surveychi_model.m) 和 [surveychi_check.m](matlab/surveychi_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
surveychi_model
surveychi_check
```

## 用三列随机数复现

运行 surveychi_model，第一行是同批数据的三种覆盖频率，第二行是理论概率。将半径改为 2.45，哪一列接近 95%？运行 surveychi_check，核对两组平方和逐行相加和直接五列求和是否相同。

## 独立观测可以合并

「平方和叠加」先取 2 和 3。一次独立水平定位提供两项，另一次独立空间定位提供三项。各自标准化后合计 $Q_1+Q_2\sim\chi^2(5)$，理论均值 5，方差 10。

一般地，独立的 $\chi^2(m)$ 与 $\chi^2(n)$ 相加得到 $\chi^2(m+n)$。若两次计算复用了同一条水平记录，这条加法规则就缺少依据。

## 核验代码

```matlab
% 5.2.2 卡方分布 · 独立仿真，使用 MATLAB 基础函数
rng(5202,'twister'); N=50000;
e=randn(N,5); u=sum(e(:,1:2).^2,2); v=sum(e(:,3:5).^2,2);
s=u+v;
assert(max(abs(s-sum(e.^2,2)))<1e-10);
assert(abs(gammainc(2,1)-(1-exp(-2)))<1e-12);
disp([mean(s),var(s,1),sqrt(-2*log(.05))]);
```

网页与 MATLAB 比较理论量，随机数序列可以不同。
