# 依分布收敛 · MATLAB实验指导

仿真回放一批带真值的定位帧。设原始横向误差 $X$ 在 $[-1,1]$ m 上均匀分布。地图接口每米划分 $n$ 个网格，把误差向下取到最近的网格左端点，输出 $X_n=\lfloor nX\rfloor/n$。

升级后网格越来越细。我们先问两版输出的累计分布能否接近，再看两版对同一帧的输出能否接近。

## 运行方法

下载 [distconv_model.m](matlab/distconv_model.m) 和 [distconv_check.m](matlab/distconv_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
distconv_model
distconv_check
```

## 用 MATLAB 对照两种验收

distconv_model 绘制离散网格和连续极限的分布函数，观察最大纵向差距随网格加密而下降。

distconv_check 保留同一批原始输入，检查反号后的逐帧超限频率是否接近 0.75，并对多个格数核对取整误差上限。

## 为什么定义要排除跳点？

设另一种程序的误差恒为 $1/n$ m，极限为常数 0。在 $t=0$ 处，所有有限版本的累计概率都是零，极限分布函数却等于 1。

换到 $t=0.1$，当 $n\ge10$ 时累计概率已经为 1。对任意 $t<0$，两边一直为零。极限分布只在 0 跳跃，所以这个序列确实依分布收敛于零。

## 核验代码

```matlab
% 同一帧的误差对照
rng(41,'twister'); x=2*rand(100000,1)-1; y=-x;
p=mean(abs(y-x)>.5); disp(p); assert(abs(p-.75)<.01)
for n=[1 4 20]
    grid=floor(n*x)/n;
    assert(all(x-grid>=-1e-12 & x-grid<=1/n+1e-12))
    disp([n 1/n double(1/n<=0) double(1/n<=.1)])
end
```

两份脚本各自设置参数。修改模型后，请同步调整核验脚本的参考值。
