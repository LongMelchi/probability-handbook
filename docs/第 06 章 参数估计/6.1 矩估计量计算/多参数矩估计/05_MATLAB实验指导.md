# 多参数矩估计 · MATLAB实验指导

原来振幅 2 V 的正弦波上下对称。现在整条波形抬高 2 V，最低点为 0，最高点为 4 V。示波器显示的总有效值从约 1.414 V 增至约 2.449 V。交流振幅真的变大了吗？

这一课把偏置和振幅都当作未知参数。保留独立均匀相位的条件，先让噪声标准差为零。

## 运行方法

下载 [voltpair_model.m](matlab/voltpair_model.m) 和 [voltpair_check.m](matlab/voltpair_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
voltpair_model
voltpair_check
```

## 核对波形与数字

运行 voltpair_model，在参考周期上对比真值与估计值。输出第三个数是忽略偏置得到的振幅。voltpair_check 用练习中的四个数验证平移不改变中心矩。

## 波形能重建到什么程度

在「波形重建」里先看估计波形，再点「揭晓真值」。两条线共用一个参考周期和同一起始相位。基线错位来自偏置估计，起伏幅度不同来自振幅估计。

独立均匀随机相位使初相改变后的电压分布完全相同。仅靠这些无时间顺序的电压统计量，不能找回真实初相和频率。重建图只比较两个可估计的参数。

## 核验代码

```matlab
% 6.1.3 多参数矩估计 · 固定种子的仿真数据
rng(6103,'twister'); N=30000;
x=[1 3 1 -1]; b=mean(x); v=mean((x-b).^2);
assert(abs(mean(x.^2)-b^2-v)<1e-12);
assert(b==1 && sqrt(2*v)==2);
y=x+10; assert(var(x,1)==var(y,1));
disp([mean(x),mean(y),sqrt(2*var(y,1))]);
```

网页与 MATLAB 使用不同随机数流，比较理论量和大量重复抽样后的结果。
