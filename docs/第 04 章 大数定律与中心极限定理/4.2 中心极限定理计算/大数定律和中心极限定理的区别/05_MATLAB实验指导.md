# 大数定律和中心极限定理的区别 · MATLAB实验指导

节点每次任务的能耗为 $X_i=8+2V_i$ mJ，$V_i$ 独立且服从单位指数分布。单次均值 10 mJ，标准差 2 mJ。工程师发现累计均值已十分稳定，统计人员却画出了一张仍有明显宽度的钟形图。两人观察的量有什么区别？

## 运行方法

下载 [meanlimit_model.m](matlab/meanlimit_model.m) 和 [meanlimit_check.m](matlab/meanlimit_check.m)，将两份脚本放在 MATLAB 当前文件夹。使用 MATLAB 内置函数。先预测结果，再分别运行。

```matlab
meanlimit_model
meanlimit_check
```

## 用 MATLAB 对照两种抽样

模型脚本上图只沿第一批记录求累计平均，下图对所有批次的标准化均值作直方图。核验脚本计算 16、100、400 次的两种精确风险并列出标准正态参考值。

## 若验收窗口也随之缩小

只看上侧。16 次时，固定 0.5 mJ 和一个标准误恰好相等，精确越界概率都约为 15.65%。100 次时，两种门槛分别是 0.5 和 0.2 mJ，概率约为 0.94% 和 15.83%。

一个标准误对应固定的 $Z_n>1$，概率趋近 $1-\Phi(1)\approx15.87\%$。这没有违反大数定律，因为原始单位下的容差一直在变。

## 核验代码

```matlab
for n=[16 100 400]
    a=gammainc(1.25*n,n,'upper');
    b=gammainc(n+sqrt(n),n,'upper');
    disp([n a b erfc(1/sqrt(2))/2])
    if n==16, assert(abs(a-b)<1e-12); end
    if n==100, assert(a<.01 && b>.15); end
end
```

模型参数均为仿真设定。网页与 MATLAB 的随机数序列可能不同，核对理论值与统计波动，勿要求每条轨迹相同。
