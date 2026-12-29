# 边缘分布 · MATLAB实验指导

先看双路 ADC 的 20 条同步仿真记录。列是 $X$ 的码 0、1、2，行是 $Y$ 的码 0、1、2，次数矩阵如下。

$$N=\begin{pmatrix}4&2&0\\1&5&2\\0&2&4\end{pmatrix}.$$

再看连续的双任务耗时。此时 $X,Y$ 表示毫秒数，在 $0\le x\le3,\ 0\le y\le4-x$ 内密度为 $x/9$，其余为零。两种情形都只想保留一项统计。

## 运行方法

下载 [marginal_model.m](matlab/marginal_model.m) 和 [marginal_check.m](matlab/marginal_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
marginal_model
marginal_check
```

## 用 MATLAB 检查边缘

marginal_model 用两次 sum 分别留下列和与行和，随后画出两条边缘密度。先看哪条曲线在起始处水平，再看它从何处开始下降。

marginal_check 选取分段点两侧的高度做数值积分，并验证两条密度各自积分为 1。

## 观察第二项的前一毫秒

将 $y$ 从 0.5 调到 1，右端始终停在 $x=3$，所以密度一直是 $1/2$。继续调到 2，右端退到 $x=2$，密度降至 $2/9$。

因此 $P(Y\le1)=1/2$。同样宽的最后一毫秒只有 $\int_3^4(4-y)^2/18\,dy=1/54$ 的概率。

## 核验代码

```matlab
% 在分段点两侧用数值积分核查横截线
fy=@(y) min(3,4-y).^2/18;
for y=[0 .5 1 1.5 2 3.9]
    p=integral(@(x) x/9,0,min(3,4-y));
    disp([y p]); assert(abs(p-fy(y))<1e-9)
end
assert(abs(integral(fy,0,4,'Waypoints',1)-1)<1e-9)
assert(abs(integral(@(x) x.*(4-x)/9,0,3)-1)<1e-9)
```

修改参数后，请根据新题设重算断言所用的参考值。
