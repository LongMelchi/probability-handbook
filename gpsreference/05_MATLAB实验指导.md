# 二维正态的线性组合与条件分布 · MATLAB实验指导

在仿真地图上只研究沿路线的一个位置分量。基站坐标已知，能直接得到它的定位误差 $X$。小车报告的位置为真实位置加误差 $Y$，运行时不知道 $Y$。附近接收机可能受到共同扰动，也各有独立噪声。

设两站误差联合正态，均值都为 0，标准差分别为 2 m 和 3 m，相关系数为 0.8。这是比较统计校正方法的一维模型。

## 运行方法

下载 [gpsreference_model.m](matlab/gpsreference_model.m) 和 [gpsreference_check.m](matlab/gpsreference_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
gpsreference_model
gpsreference_check
```

## 用 MATLAB 验证校正效果

gpsreference_model 生成十万对误差，比较原始、直接相减和比例校正后的经验方差。结果应接近 9、3.4 和 3.24，仿真允许有限样本波动。

gpsreference_check 用协方差矩阵核对四个相关系数，并验证校正后的残差与参考误差不相关。

## 从直接相减到按比例校正

从车载位置中减去 $kX$，新的误差为 $Y-kX$。其方差为

$$9+4k^2-12k\rho=4(k-1.5\rho)^2+9(1-\rho^2).$$

默认不校正时为 9，直接相减时为 3.4，采用 $k=1.2$ 时降到 3.24 平方米。若基站读数为正 2 m，就从车载位置中减去 2.4 m。这个系数由本例参数决定。

## 核验代码

```matlab
for r=[-.9 0 .8 .9]
    k=1.5*r; S=[4 6*r;6*r 9]; w=[-k;1];
    v=w.'*S*w; disp([r 2*k v])
    assert(abs(v-9*(1-r^2))<1e-10)
    assert(abs([1 0]*S*w)<1e-10)
end
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
