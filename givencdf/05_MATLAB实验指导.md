# 条件分布函数与区间条件 · MATLAB实验指导

避障识别耗时 $X$ 和发出指令前的等待 $Y$ 以 ms 计。仿真点均匀落在 $x,y\ge0,\ x+y\le6$ 的三角形内。精细日志给出识别时长 3 ms，粗略日志只知道它在 1 到 5 ms 之间。

若想知道等待不超过 2 ms 的概率，能把区间中点 3 ms 直接代进去吗？

## 运行方法

下载 [givencdf_model.m](matlab/givencdf_model.m) 和 [givencdf_check.m](matlab/givencdf_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
givencdf_model
givencdf_check
```

## 用 MATLAB 叠加两条分布函数

givencdf_model 用剩余三角形面积画区间曲线，同时画出点条件曲线。观察 $t=2$ 处的差距和两条曲线各自达到 1 的位置。

givencdf_check 沿横轴累加命中高度，在 $x=4$ 处分段。半宽依次为 2、1、0.5、0.1，结果从 0.625 变到约 0.6667。

## 时间窗缩到多窄时会相等？

保持门槛为 2，把半宽从 2 缩到 1。现在 $2\le x\le4$，每一条截线至少都有 2 ms。橙色面积为 4，整条带面积为 6，结果已经等于 $2/3$。

继续缩小半宽，分子与分母同比缩小。这里提前相等来自三角形的几何形状。一般情况下，在相应连续性条件下只能保证缩窗极限与点条件一致。

## 核验代码

```matlab
% 直接积分每条截线内的命中长度
for w=[2 1 .5 .1]
    a=3-w; b=3+w;
    total=integral(@(x) 6-x,a,b);
    % 在截线长度正好等于门槛处拆分，避免数值积分跨过折点
    split=min(b,4);
    hit=2*(split-a)+integral(@(x) 6-x,split,b);
    disp([w hit/total])
    if w==2
        assert(abs(hit/total-5/8)<1e-8)
    else
        assert(abs(hit/total-2/3)<1e-8)
    end
end
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
