# 协方差与运算性质 · MATLAB实验指导

仿真小车沿直线走完一个固定长度的测试段。把编码器换算里程减去标尺真值，得到左右轮误差 $L,R$，单位为 cm。共同的里程换算系数误差会同时影响两个轮子，脉冲取整则各有波动。

把每段的误差简化为 $L=cH+A,\ R=cH+B$。三个符号 $H,A,B$ 相互独立，各以一半概率取 $-1$ 或 $1$。共同误差幅度默认 $c=2$，两个独立分量的幅度均为 1。

## 运行方法

下载 [wheelcov_model.m](matlab/wheelcov_model.m) 和 [wheelcov_check.m](matlab/wheelcov_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
wheelcov_model
wheelcov_check
```

## 用 MATLAB 枚举而非抽样

wheelcov_model 用 ndgrid 列出八种组合。cov 的第二个参数设为 1，使每个结果都按 $1/8$ 加权。打印的矩阵对角线为 5，非对角线为 4。

wheelcov_check 加入两组零偏，用中心化乘积和原点矩两种算法核对结果，再把右轮方向反过来。

## 反向计数是否意味着两轮真的反向波动？

保持原始日志不变，把右轮换算方向反过来，协方差从 4 变为 $-4$。若右轮改成双倍刻度，协方差变成 8。

一般有 $\operatorname{Cov}(aL+b,dR+e)=ad\operatorname{Cov}(L,R)$。解释正负号前，应先统一两个轮子的前进方向约定。

## 核验代码

```matlab
[H,A,B]=ndgrid([-1 1]); L=2*H(:)+A(:)+3; R=2*H(:)+B(:)+2;
v=mean((L-mean(L)).*(R-mean(R)));
w=mean(L.*R)-mean(L)*mean(R);
disp([mean(L.*R) v w]); assert(v==4 && v==w)
C=cov([L -R],1); assert(C(1,2)==-4)
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
