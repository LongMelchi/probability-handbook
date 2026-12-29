# 非单调函数的分布 · MATLAB实验指导

模拟一只 10 Ω 的理想电阻，施加峰值为 10 V 的正弦电压。在一整周内均匀随机选取相位 $\Theta\sim U(0,2\pi)$。电压的伏特数为 $V=10\sin\Theta$，瞬时功率的瓦数为 $P=V^2/10$。

平均功率为 5 W。若想知道功率不超过 2.5 W 的时间占比，只知道平均值够吗？

## 运行方法

下载 [acpower_model.m](matlab/acpower_model.m) 和 [acpower_check.m](matlab/acpower_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
acpower_model
acpower_check
```

## 用 36,000 个相位格复核

模型脚本直接计算理论分布函数。核验脚本把整周均分为 36,000 格，取中点生成电压和功率。核对绝对电压不超过 5 V、功率不超过 2.5 W 两个事件的频率，二者都应为 1/3。

再检查平均功率是 5 W，截顶后约 29.52% 的读数等于 8 W。截顶后的平均读数会低于原始平均功率。

## 功率表显示上限为 8 W

在第三个实验中，先对照绝对电压和功率的两条累计曲线，门槛按 $a=\sqrt{10p}$ 联动。再选“8 W 截顶”，此时读数 $Z=\min(P,8)$。

$$P(Z=8)=1-F_P(8)\approx29.52\%.$$

变换出现了水平段，整段输入落在同一输出点。只把连续分支的密度相加会漏掉这一部分。与激光测距中的显示上限是同一种现象。

## 核验代码

```matlab
n=36000; phase=2*pi*((1:n)-.5)/n;
v=10*sin(phase); powerW=v.^2/10; limited=min(powerW,8);
p=[mean(abs(v)<=5) mean(powerW<=2.5) mean(powerW) mean(limited==8)];
disp(p); assert(max(abs(p-[1/3 1/3 5 1-2/pi*asin(sqrt(.8))]))<2/n)
figure; plot(phase*180/pi,powerW,phase*180/pi,limited); xlabel('Phase (degrees)'); ylabel('W')
```

修改参数后，请根据新题设重算断言所用的参考值。
