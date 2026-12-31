# 矩方程的选取与可识别性 · MATLAB实验指导

去掉直流后，仪器显示总均方为 3 V²。有人认为信号振幅是 2 V，噪声标准差是 1 V。另一人怀疑输入端只有噪声。能用更长的记录判断谁说得对吗？

设 $X=B+A\sin\Theta+N$，振幅非负，相位独立均匀，$N$ 为独立的零均值高斯噪声，方差为 $\sigma^2$。先区分记录中包含的信息与我们选择保留的矩。

## 运行方法

下载 [voltidentify_model.m](matlab/voltidentify_model.m) 和 [voltidentify_check.m](matlab/voltidentify_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
voltidentify_model
voltidentify_check
```

## 检查两种失败方式

运行 voltidentify_model，在参数曲线上查看等方差解，观察逐次扩大样本后的估计。voltidentify_check 使用两组手工构造的记录，分别触发正四阶累积量和负噪声方差。脚本与网页使用不同随机序列。

## 黑箱为什么会拒绝给出数字

令 $C_j=n^{-1}\sum_i(X_i-\bar X)^j$，代入得到 $K=C_4-3C_2^2$。可行解要求 $-3C_2^2/2\le K\le0$。若 $K>0$，反解得到的振幅四次方为负。若低于下界，反解出的噪声方差为负。

「带噪黑箱」先只用一、二阶矩，再加入四阶。换到系统 4，先取 10 点，再取 100 点。前者出现不可行解，后者可以求解。仿真保留失败结果，便于看清样本波动与模型限制的区别。

## 核验代码

```matlab
% 6.1.4 矩方程的选取与可识别性 · 固定种子的仿真数据
rng(6104,'twister'); N=30000;
for A=[0 sqrt(2) 2]
    s2=3-A^2/2;
    h=3*A^4/8+3*A^2*s2+3*s2^2;
    k=h-3*3^2;
    assert(abs(k+3*A^4/8)<1e-10);
    disp([A,sqrt(s2),h,k]);
end
x=[zeros(1,7) 10]; d=x-mean(x);
assert(mean(d.^4)>3*mean(d.^2)^2);
d=[-1 1]; k=mean(d.^4)-3*mean(d.^2)^2;
assert(mean(d.^2)-sqrt(-2*k/3)<0);
```

网页与 MATLAB 使用不同随机数流，比较理论量和大量重复抽样后的结果。
