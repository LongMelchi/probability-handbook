# 二维连续型联合密度 · MATLAB实验指导

一帧采样数据先做预处理，再打包。用 $X,Y$ 分别表示这两个串行任务的耗时，单位为 ms。仿真只研究第一项不超过 3 ms、两项合计不超过 4 ms 的完成记录。

在可行区域内，设联合密度为 $cx$，区域外为 0。这个假设让第一项较长的地方密度较大。第一项在 2 ms 内完成的概率是多少？

## 运行方法

下载 [jointpdf_model.m](matlab/jointpdf_model.m) 和 [jointpdf_check.m](matlab/jointpdf_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
jointpdf_model
jointpdf_check
```

## 用 MATLAB 观察密度曲面

jointpdf_model 先用 integral2 算出系数，再把超预算位置隐藏。沿 $x$ 增大的方向观察曲面高度和可用截线长度。

jointpdf_check 分别对密度和常数 1 积分，输出 0.5926 和 0.8000。可把门槛换成 3，检查两种结果是否都回到 1。

## 面积占八成，概率也占八成吗？

把截止线设为 2 ms。左边梯形的面积为 6，整个区域面积为 7.5。左侧面积占 80%，但右侧单位面积分到的概率更多。

$$P(X\le2)=\int_0^2\frac{x(4-x)}9\,dx=\frac{16}{27}.$$

约 59.26% 的结果落在左侧。面积比只有在相应区域上密度均匀等条件下才有保证。

## 核验代码

```matlab
% 比较密度积分和面积占比
mass=@(t) integral2(@(x,y) x/9,0,t,0,@(x) 4-x);
areaTo=@(t) integral(@(x) 4-x,0,t);
disp([mass(2),areaTo(2)/areaTo(3)])
assert(abs(mass(3)-1)<1e-9 && abs(mass(2)-16/27)<1e-9)
assert(abs(areaTo(2)/areaTo(3)-.8)<1e-9)
```

修改参数后，请根据新题设重算断言所用的参考值。
