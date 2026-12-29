# 二维变量变换与雅可比行列式 · MATLAB实验指导

正交接收机在无有效信号时，I、Q 两路的采样平均值都接近零。但显示器把每对读数画成一个点，并报告它到原点的距离。这个距离总是非负，偶尔也会越过门限。

用两个独立的 $N(0,\sigma^2)$ 分量模拟两路同尺度噪声。问题是，单次采样的幅度超过 $2\sigma$ 的概率有多大？相位会偏好哪个方向？

## 运行方法

下载 [iqpolar_model.m](matlab/iqpolar_model.m) 和 [iqpolar_check.m](matlab/iqpolar_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
iqpolar_model
iqpolar_check
```

## 用 MATLAB 观察幅度与相位

iqpolar_model 用 hypot 与 atan2 转换十万对样本，将幅度直方图与理论密度叠加。相位直方图应近似平坦。

iqpolar_check 检查密度归一化、门限右尾积分和扇环面积，输出约 2.6180 与 0.1353。

## 把幅度门限换成越限概率

把瑞利密度从门限 $a\ge0$ 积到无穷，得到

$$P(R>a)=e^{-a^2/(2\sigma^2)}.$$

当 $\sigma=1$、门限为 2 时，单次越限概率约为 13.53%。保持门限不动，把标准差调到 2，概率升至约 60.65%。图上橙色点的纵坐标是密度，越限概率要看右侧面积。

## 核验代码

```matlab
s=1; f=@(r) r/s^2.*exp(-r.^2/(2*s^2));
assert(abs(integral(f,0,Inf)-1)<1e-9)
assert(abs(integral(f,2,Inf)-exp(-2))<1e-9)
A=integral(@(r) r*pi/3,2,3);
disp([A exp(-2)]); assert(abs(A-5*pi/6)<1e-10)
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
