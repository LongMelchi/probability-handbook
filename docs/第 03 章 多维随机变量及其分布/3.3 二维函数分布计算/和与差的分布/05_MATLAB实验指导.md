# 和与差的分布 · MATLAB实验指导

两个传感器同时接收测试脉冲。各自用步长为 $d$ 的本地时钟就近取整，再用已知的时钟偏移换算到公共时间轴。设每轮重新随机化两路采样相位，独立且均匀，忽略漂移和传播时延。

记录为 $T_1=T+E_1$、$T_2=T+E_2$。相减消去真实时刻 $T$，只剩 $Z=E_1-E_2$。若 $d=1$ ms，两次记录相差不超过 0.5 ms 的机会有多大？

## 运行方法

下载 [timediff_model.m](matlab/timediff_model.m) 和 [timediff_check.m](matlab/timediff_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
timediff_model
timediff_check
```

## 用 MATLAB 重现同一批误差

timediff_model 使用与网页相同的种子 33 和取数次序，步长为 1 ms，默认输出 1486。脚本横轴保留毫秒单位。

timediff_check 分别用几何面积和密度积分计算五个容差的通过率。对称性允许只积正半轴再乘 2。

## 怎样把 99% 换成一个时间门槛？

移动橙色矩形看某一位置的密度，再用通过率滑块反查容差。对 $0\le a\le d$，在三角形密度下积分得到

$$P(|Z|\le a)=1-(1-a/d)^2.$$

令结果等于 $p$，得到 $a=d(1-\sqrt{1-p})$。步长为 1 ms，要求 99% 通过时取 0.9 ms。若步长减半，同样目标只需 0.45 ms。

## 核验代码

```matlab
% 两个角的面积与密度积分
step=1; t=[.1 .2 .5 .8 .9];
p=1-(1-t/step).^2;
area=arrayfun(@(u) 2*integral(@(x) (step-x)/step^2,0,u),t);
disp([t.' p.']); assert(max(abs(p-area))<1e-10)
assert(abs(step*(1-sqrt(1-.99))-.9)<1e-10)
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
