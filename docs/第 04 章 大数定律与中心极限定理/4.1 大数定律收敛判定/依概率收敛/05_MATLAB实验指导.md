# 依概率收敛 · MATLAB实验指导

小车停在测绘标线上。把沿道路方向的真实坐标设为 0，每隔一段时间读取一次位置。单次误差 $X_i$ 以 m 计。我们关心的是，用 $n$ 次定位的均值报告停车位置，偏离标线超过 0.5 m 的概率有多大？

先做理想化实验。各次误差独立，服从均值 0、标准差 2 m 的正态分布。这里先排除上一章讨论过的共同偏移，最后一节再把它加回来。

## 运行方法

下载 [probconv_model.m](matlab/probconv_model.m) 和 [probconv_check.m](matlab/probconv_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
probconv_model
probconv_check
```

## 用 MATLAB 从原始读数复核

probconv_model 直接生成 5000 批定位读数，按行取平均，再与理论尾概率比较。它与网页使用不同的随机序列。

probconv_check 对照固定门槛和一个标准误的移动门槛。脚本通过互补误差函数 erfc 计算正态双侧概率，不需要额外统计工具箱。

## 如果精度要求也一直提高呢？

把门槛从固定 0.5 m 换成随样本量变化的一个标准误 $2/\sqrt n$。曲线变成水平线，超限概率始终约为 31.73%。

这与依概率收敛并不冲突。平均误差的典型尺度在缩小，而验收窗口按同样比例收紧。比较不同测试报告之前，先核对门槛是否固定。

## 核验代码

```matlab
n=[4 16 64 144]; e=.5;
p=erfc(e*sqrt(n/8));
moving=erfc((2./sqrt(n)).*sqrt(n/8));
disp([n;p;moving])
assert(all(diff(p)<0) && max(abs(moving-erfc(1/sqrt(2))))<1e-10)
```

两份脚本各自设置参数。修改模型后，请同步调整核验脚本的参考值。
