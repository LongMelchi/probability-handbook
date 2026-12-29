# 二维正态分布 · MATLAB实验指导

两路测量共享一个参考源，用 $X,Y$ 表示去掉固定偏差后的误差，单位为 mV。取两个独立标准正态变量 $U,V$，仿真设定为

$$X=U,\qquad Y=2(0.8U+0.6V).$$

$U$ 同时进入两路，$V$ 只进入第二路。只看每路的误差直方图，能看出哪部分噪声是共用的吗？

## 运行方法

下载 [gaussian2d_model.m](matlab/gaussian2d_model.m) 和 [gaussian2d_check.m](matlab/gaussian2d_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
gaussian2d_model
gaussian2d_check
```

## 用 MATLAB 对照两种依赖

gaussian2d_model 生成五万对误差，样本协方差矩阵的对角线应接近 1 和 4，非对角线接近 1.6。脚本画原始毫伏坐标，网页画标准化坐标。

gaussian2d_check 用随机符号构造反例。观察样本相关系数接近零时，联合频率与边缘乘积仍有明显差距。

## 随机翻转符号的反例

另取独立于 $U$ 的等概率符号 $S=\pm1$。令 $X=U,Y=SU$。正态分布关于零对称，因此两个边缘都是标准正态。又因 $E[S]=0$，有 $E[XY]=E[S]E[U^2]=0$。

切到“随机反号”。散点落在两条直线上，$|Y|=|X|$。两路绝对值都不超过 1 的概率约为 68.27%，而独立时只有约 46.61%。两个正态边缘不足以保证联合正态。

## 核验代码

```matlab
% 两个标准正态边缘，随机反号后不独立
rng(31,'twister'); X=randn(100000,1);
S=2*(rand(size(X))>.5)-1; Y=S.*X;
p=erf(1/sqrt(2)); R=corrcoef(X,Y);
both=mean(abs(X)<=1 & abs(Y)<=1);
disp([R(1,2) both p p^2])
assert(abs(R(1,2))<.02 && abs(both-p)<.01 && both-p^2>.2)
```

修改参数后，请根据新题设重算断言所用的参考值。
