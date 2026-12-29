# 连续型条件密度 · MATLAB实验指导

在小车避障仿真里，$X$ 表示从收到采样到识别出障碍的耗时，$Y$ 表示识别完成后等待控制指令发出的耗时，单位均为 ms。只研究 $X+Y\le6$ 的响应记录。

为隔离时间约束的影响，假设点 $(X,Y)$ 在非负的时延三角形内均匀分布。6 ms 是教学模型的取值范围。已知识别用了 2 ms，等待超过 3 ms 的概率是多少？

## 运行方法

下载 [givenpdf_model.m](matlab/givenpdf_model.m) 和 [givenpdf_check.m](matlab/givenpdf_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
givenpdf_model
givenpdf_check
```

## 用 MATLAB 对比曲线高度

givenpdf_model 输出 $x=2$ 时的边缘密度和条件密度高度，约为 0.2222 与 0.25。修改 x 后看区间端点与曲线高度怎样配合。

givenpdf_check 在五个识别时刻核对归一化，并列出等待超过 3 ms 的条件概率。

## 等待超过 3 ms 的机会

令 $x=2$、门槛 $t=3$。等待区间长为 4，其中超过 3 的部分长为 1，所以概率为 $1/4$。保持门槛不动，把识别耗时调至 4 ms，最长等待只有 2 ms，超出门槛的概率降为零。

对 $t\ge0$，统一写为 $\max(6-x-t,0)/(6-x)$。这是给定识别时间后关于等待时间的概率。

## 核验代码

```matlab
for x=[1 2 3 4 5]
    h=6-x; f=@(y) ones(size(y))/h;
    assert(abs(integral(f,0,h)-1)<1e-10)
    t=3; tail=max(0,h-t)/h;
    disp([x tail])
    if x==2, assert(abs(tail-1/4)<1e-10), end
end
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
