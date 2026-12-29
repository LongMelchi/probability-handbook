# 混合矩与协方差矩阵 · MATLAB实验指导

一块惯性测量单元（IMU）固定在仿真小车上。小车静止，电机振动会沿安装结构同时传到三个轴。我们想根据三轴读数，估计沿任意方向投影后的波动。

为看清小量，用 $\mathrm{mm/s^2}$ 表示加速度。固定姿态下把重力对应的读数设为 $\mu=(0,0,9810)^\mathsf T$。三轴读数写成 $\mathbf X=\mu+\mathbf u H+\mathbf N$，其中 $\mathbf u=(2,1,-1)^\mathsf T$。共同振动 $H$ 的均值为零、方差为 1。三路零均值独立噪声的方差分别是 1、4、1，并与 $H$ 独立。

## 运行方法

下载 [imucov_model.m](matlab/imucov_model.m) 和 [imucov_check.m](matlab/imucov_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
imucov_model
imucov_check
```

## 用 MATLAB 从数据还原热力图

imucov_model 先计算共同响应向量的外积，再加独立噪声方差矩阵并绘图。

imucov_check 用四个独立随机符号枚举 16 种等可能组合，从记录重新求协方差，检查重力平移前后结果相同，再比较直接投影与矩阵二次型的值。

## 在水平面旋转投影方向

取 $\mathbf w=(\cos\theta,\sin\theta,0)^\mathsf T$，投影方差为 $5+4\sin\theta\cos\theta=5+2\sin(2\theta)$。

把方向分别调到 45° 和 135°。前者方差为 7，后者为 3。只看 X、Y 两个方差，会误以为水平面上各方向都等于 5。这里得到的是水平面内的极值。

## 核验代码

```matlab
% 以有限枚举核验理论矩阵、平移和不同方向的投影
[A,B,C,H]=ndgrid([-1 1]); Z=[A(:) 2*B(:) C(:)]+H(:)*[2 1 -1];
S=cov(Z,1); T=Z+[0 0 9810];
assert(isequal(S,[5 2 -2;2 5 -1;-2 -1 2]))
assert(isequal(cov(T,1),S)); disp(mean(T(:,3).^2))
for a=[0 45 90 135]
    w=[cosd(a);sind(a);0]; v=w.'*S*w; disp([a v])
    assert(abs(v-var(Z*w,1))<1e-10 && v>=0)
end
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
