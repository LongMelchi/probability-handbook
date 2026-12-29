# 离散型条件分布 · MATLAB实验指导

在仿真场地里，小车每跑一段就同时记下轮轴编码器的脉冲数 $X$ 和由虚拟标尺给出的真实行程 $Y$（cm）。设每个脉冲名义上对应 1 cm。轮子打滑或计数取整时，两者可能不同。

从 32 条模拟记录里等概率抽一条。按 $Y=9,10,11$ 分行、$X=9,10,11$ 分列，得到次数表

$$N=\begin{pmatrix}6&2&0\\2&8&2\\0&4&8\end{pmatrix}.$$

现在只看见屏幕上的 10 个脉冲。真实行程可能是多少？

## 运行方法

下载 [givenpmf_model.m](matlab/givenpmf_model.m) 和 [givenpmf_check.m](matlab/givenpmf_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
givenpmf_model
givenpmf_check
```

## 用 MATLAB 同时核对两个方向

givenpmf_model 选取中间列，输出三个概率并画柱状图。改动变量 k 可以看到其他读数的分布。

givenpmf_check 分别沿列和行归一化，核对每组总和，并打印中间格的两个条件概率，约为 0.5714 和 0.6667。

## 空格和空列有什么区别？

已知 9 个脉冲，行程 11 cm 出现 0 次，因此这个条件概率是 $0/8=0$。换成 12 个脉冲，记录里连这样的读数都没有，整列的分母为零。

在这张经验表中无法定义后一种条件分布。把三个结果全报成零，也无法满足总和为一。

## 核验代码

```matlab
N=[6 2 0;2 8 2;0 4 8];
% 比较 P(Y=10|X=10) 和反向概率
col=N./sum(N,1); row=N./sum(N,2);
assert(all(abs(sum(col,1)-1)<1e-12))
assert(all(abs(sum(row,2)-1)<1e-12))
disp([col(2,2),row(2,2)])
assert(abs(col(2,2)-4/7)<1e-12 && abs(row(2,2)-2/3)<1e-12)
assert(col(3,1)==0)
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
