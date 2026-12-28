# 超几何分布 · MATLAB实验指导

模拟一盘 20 件元件，其中 4 件次品、16 件良品。等可能地抽取 5 件，不放回。设 $X$ 为样本里的次品数。这里固定的是整盘成分。

## 运行方法

下载 [hypergeom_model.m](matlab/hypergeom_model.m) 和 [hypergeom_check.m](matlab/hypergeom_check.m)，切换到文件所在目录。两份脚本可以分别运行，默认使用模拟参数。先做手算，再对照命令窗口的输出。

```matlab
hypergeom_model
hypergeom_check
```

## 用顺序乘积复核

模型脚本逐项枚举 0 至 4 件次品的概率。核验脚本按前五次都取到良品的顺序连乘，并比较放回抽样。将取样量改到 18 后检查下界。

## 两种抽检规则的漏检率

不放回抽五件时，漏检要求五件全为良品，概率为 $\binom{16}5/\binom{20}5\approx0.281734$。若每次放回混匀，概率为 $0.8^5=0.32768$。后者可能反复抽到同一件良品。

## 核验代码

```matlab
j=0:4; miss=prod((16-j)./(20-j)); disp([miss .8^5])
assert(abs(miss-nchoosek(16,5)/nchoosek(20,5))<1e-12)
n=18; k=max(0,n-16):min(4,n); disp(k)
assert(isequal(k,2:4))
```

修改参数时，请同步重新计算断言所用的参考值。仿真频率与理论值之间允许存在抽样误差。
