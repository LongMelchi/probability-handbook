# 三大抽样分布的联系 · MATLAB实验指导

测绘组的软件显示带符号的高程偏差，超过正负两倍标定尺度就标记。另一套程序只保留误差平方，除以标定均方后，超过 4 就标记。

两套程序一套查 t 表，另一套查 F 表。它们的异常清单逐行相同，是这批数据碰巧如此，还是只要共用数据就一定如此？

## 运行方法

下载 [surveylinks_model.m](matlab/surveylinks_model.m) 和 [surveylinks_check.m](matlab/surveylinks_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
surveylinks_model
surveylinks_check
```

## 先看散点，再核对编号

运行 surveylinks_model，横轴画 $T^2$，纵轴画用原始平方和算出的 F 变量。所有点应落在对角线上。运行 surveylinks_check 比较两份超限清单。将纵轴分子改成一列新的独立正态平方，再观察散点图。

## 两端合成一个右尾

在「平方后的 t」里固定 $n=6$，门槛取 2，切换记录编号。无论 $T$ 为正还是负，后两列总相同。对任意 $a>0$ 有

$$P(|T|>a)=P(F_{1,n}>a^2)=2P(T>a).$$

两种程序都标出约 9.24% 的记录。如果只关心读数偏高，需保留符号，概率约为 4.62%。平方会把两个方向合并。

## 核验代码

```matlab
% 5.2.5 三大抽样分布的联系 · 独立仿真，使用 MATLAB 基础函数
rng(5205,'twister'); N=50000;
n=6; z=randn(N,1); v=sum(randn(N,n).^2,2);
t=z./sqrt(v/n); f=z.^2./(v/n);
assert(max(abs(t.^2-f))<1e-9);
assert(isequal(abs(t)>2,f>4));
p=betainc(n/(n+4),n/2,.5);
assert(abs(p+betainc(4/(4+n),.5,n/2)-1)<1e-12);
disp([p,mean(f>4)]);
```

网页与 MATLAB 比较理论量，随机数序列可以不同。
