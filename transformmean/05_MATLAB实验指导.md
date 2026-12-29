# 随机变量函数的期望 · MATLAB实验指导

沿用模拟电流 $I$，以 0.75 的概率取 1 mA，以 0.25 的概率取 9 mA。在独立的恒流测试台上复现该波形，让它流过 100 Ω 的理想电阻。把 3 mA 的平均值代进功率公式，会得到多大的误差？

## 运行方法

下载 [transformmean_model.m](matlab/transformmean_model.m) 和 [transformmean_check.m](matlab/transformmean_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
transformmean_model
transformmean_check
```

## 检查单位和运算顺序

模型脚本先以毫安为单位计算两种功率和有效值。核验脚本先把电流换成安培，再逐项计算瓦数，最后换回毫瓦。摆幅为 0、1、2、3 mA 时应得到 0.9、1、1.3、1.8 mW。

## 能产生相同热量的直流

令恒定电流的功率等于原波形的平均功率，消去电阻即可得到有效值。

$$I_{\mathrm{rms}}=\sqrt{E[I^2]}=\sqrt{21}\approx4.583\ \mathrm{mA}.$$

实验里的工作占比改为 0 或 100% 时，电流恒定，平均值和有效值相等。

## 核验代码

```matlab
a=0:3; i=[3-a;3+a]; watts=mean((i/1000).^2*100,1);
disp([a' mean(i,1)' 1000*watts'])
assert(max(abs(1000*watts-(.9+.1*a.^2)))<1e-12)
```

修改参数后，请根据新题设重算断言所用的参考值。
