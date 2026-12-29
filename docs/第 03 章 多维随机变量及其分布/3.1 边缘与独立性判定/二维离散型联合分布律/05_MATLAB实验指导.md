# 二维离散型联合分布律 · MATLAB实验指导

双路 ADC 把模拟电压分成 0、1、2 三档。等可能抽取 20 条同步仿真记录之一，用 $X,Y$ 表示两路码。日志丢了中码对的次数，但还保留着 $Y=1$ 共 8 条、$X=1$ 共 9 条的汇总。

$$N=\begin{pmatrix}4&2&0\\1&?&2\\0&2&4\end{pmatrix}.$$

矩阵行依次为 $Y=0,1,2$，列依次为 $X=0,1,2$。实验图中低码行在最下方。

## 运行方法

下载 [jointpmf_model.m](matlab/jointpmf_model.m) 和 [jointpmf_check.m](matlab/jointpmf_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
jointpmf_model
jointpmf_check
```

## 用 MATLAB 排查计数

jointpmf_model 同时显示联合表、行列和，以及同码、异码和同时高码的概率 0.65、0.35、0.20。MATLAB 从 1 编号，码 2 位于第 3 个位置。

jointpmf_check 用 NaN 表示缺失项，分别用三种约束还原它，再检查非负性、总和与对角线之和。

## 通道一致和同时高码

选择“两路同码”。满足 $X=Y$ 的三格是 $(0,0),(1,1),(2,2)$，合计 $13/20$。切到“两路异码”，其余各格共占 $7/20$。

“同时高码”只保留最后一格，得到 $4/20$。同码事件还包含两路同时偏低的情况，不能直接用来表示高码报警。

## 核验代码

```matlab
% 从总数、中间行与中间列分别补回缺失的次数
N=[4 2 0;1 NaN 2;0 2 4];
k=[20-sum(N,'all','omitnan'),8-sum(N(2,:),'omitnan'),9-sum(N(:,2),'omitnan')];
disp(k); assert(all(k==5))
N(2,2)=k(1); P=N/20;
assert(all(P>=0,'all') && abs(sum(P,'all')-1)<1e-12)
assert(abs(trace(P)-13/20)<1e-12)
```

修改参数后，请根据新题设重算断言所用的参考值。
