# 常见分布的数字特征 · MATLAB实验指导

一套唤醒检测器固定检查 10 次，每次独立命中的概率为 0.2。另一套按固定时长记录泊松脉冲，窗口平均次数也是 2。均值相同，哪一套的计数方差更大？

## 运行方法

下载 [features_model.m](matlab/features_model.m) 和 [features_check.m](matlab/features_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
features_model
features_check
```

## 把公式还原为和与积分

模型脚本直接累加二项分布律，输出 2 和 1.6。核验脚本计算指数等待的均值和方差，再用数值积分与截断级数核对均匀、几何模型。几何级数截到第 250 轮，尾部小于显示精度。

## 电压规格里的 12 代表什么？

均匀纹波 $U(-a,a)$ 的均值为零，对 $x^2/(2a)$ 从 $-a$ 到 $a$ 积分得方差 $a^2/3$。当半宽为 12 mV 时方差为 48 mV²。

正态纹波 $N(\mu,\sigma^2)$ 可写为 $\mu+\sigma Z$，其中 $Z$ 是标准正态变量。由对称性和 $\phi'(z)=-z\phi(z)$ 分部积分得 $E[Z]=0,E[Z^2]=1$，所以均值为 $\mu$，方差为 $\sigma^2$。标准差 12 mV 对应方差 144 mV²。

## 核验代码

```matlab
% Continuous waiting time, exponential rate 2 per second
f=@(t)2*exp(-2*t); m=integral(@(t)t.*f(t),0,Inf);
v=integral(@(t)(t-m).^2.*f(t),0,Inf); disp([m v])
assert(abs(m-.5)<1e-8 && abs(v-.25)<1e-8)
% Uniform ripple and trials to first success
a=12; k=1:250; p=.25*.75.^(k-1);
z=[integral(@(x)x.^2/(2*a),-a,a) sum(k.*p) sum((k-4).^2.*p)];
disp(z); assert(max(abs(z-[48 4 12]))<1e-8)
```

修改参数后，请根据新题设重算断言所用的参考值。
