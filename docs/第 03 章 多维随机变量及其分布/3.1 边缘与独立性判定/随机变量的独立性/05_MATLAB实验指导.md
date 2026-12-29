# 随机变量的独立性 · MATLAB实验指导

双路 ADC 同步采样，码 2 表示高码。等权抽取 20 条模拟记录中的一条，$X,Y$ 分别为两路码。行按 $Y$、列按 $X$ 从 0 到 2 排列。

$$P=\frac1{20}\begin{pmatrix}4&2&0\\1&5&2\\0&2&4\end{pmatrix}.$$

两路各有 6 条高码。有人据此预计同时高码的概率是 $0.3^2=0.09$。先查表，看这一估计是否成立。

## 运行方法

下载 [factorization_model.m](matlab/factorization_model.m) 和 [factorization_check.m](matlab/factorization_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
factorization_model
factorization_check
```

## 用 MATLAB 画差值图

factorization_model 用列向量和行向量的外积构造独立表。先看右上格的两个值 0.20、0.09，再找差值为负的格子。

factorization_check 检查两张表的边缘完全一致，并对两个任务分别做尾部积分，输出联合概率 0 和边缘乘积约 0.0604。

## 两个任务为什么不可能独立？

换成两个任务的时延。仿真密度为 $x/9$，限定 $0\le x\le3,\ 0\le y\le4-x$，单位为 ms。把门槛调至 2 ms，橙色区域要求两个任务各自严格超过 2 ms，因总预算限制，联合概率为零。

但单独越过门槛的概率分别为 $11/27$ 和 $4/27$，乘积为 $44/729>0$。这个反例用一片区域就能否定独立。

## 核验代码

```matlab
% 离散反例与连续反例
P=[4 2 0;1 5 2;0 2 4]/20; Q=sum(P,2)*sum(P,1);
assert(max(abs(sum(P,1)-sum(Q,1)))<1e-12)
assert(max(abs(sum(P,2)-sum(Q,2)))<1e-12)
assert(abs(P(3,3)-Q(3,3))>.1)
px=integral(@(x) x.*(4-x)/9,2,3);
py=integral(@(y) (4-y).^2/18,2,4);
both=integral(@(x) x.*max(0,4-x-2)/9,2,3);
disp([both px*py]); assert(both==0 && abs(px*py-44/729)<1e-9)
```

修改参数后，请根据新题设重算断言所用的参考值。
