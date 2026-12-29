# 样本原点矩与中心矩 · MATLAB实验指导

沿用两站十分钟雨量。A 为 0、4、4、4、0、0，B 为 0、2、6、2、2、0，单位 mm。两组平均值都是 2，离差平方和都是 24。B 区那段 6 mm 在方差里并不显眼，怎样描述它相对中心的位置和影响？

## 运行方法

下载 [rainmoments_model.m](matlab/rainmoments_model.m) 和 [rainmoments_check.m](matlab/rainmoments_check.m)，将两份脚本放在 MATLAB 当前文件夹。使用 MATLAB 内置函数，先预测结果，再分别运行。

```matlab
rainmoments_model
rainmoments_check
```

## 用 MATLAB 展开幂次

模型脚本第一张数表为原点矩，第二张为中心矩。各行是区域，各列为阶数。核验脚本对两组数据同时做三种平移，检查高阶中心矩是否不变。

## 三次方保留方向，四次方放大偏离

A 区有三个 −2 和三个 2，立方后正负抵消，$B_3=0$。B 区只有两个 −2 和一个 4 对立方和有贡献，$B_3=(-8-8+64)/6=8$。

四阶中心矩分别为 16 和 48。B 的峰顶在四次方和中贡献 256，超过总量的八成。正三阶中心矩反映这组数据的右侧偏离更突出，仅凭它不能确定总体形状。

## 核验代码

```matlab
X=[0 4 4 4 0 0;0 2 6 2 2 0];
for shift=[0 2 5]
    Y=X+shift; D=Y-mean(Y,2);
    C=[mean(D.^2,2) mean(D.^3,2) mean(D.^4,2)];
    assert(isequal(C,[4 0 16;4 8 48]))
    assert(all(abs(C(:,1)*6/5-var(Y,0,2))<1e-12))
    disp(C)
end
```

数据均由教学模型生成或直接给定。涉及随机抽样时，除明确使用相同序列的实验外，网页与 MATLAB 主要比较统计规律和理论值。
