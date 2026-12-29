# 条件方差与全方差公式 · MATLAB实验指导

仿真小车的制动距离 $D$ 以 cm 计。路面 $R$ 为橡胶的概率是 0.75，为瓷砖的概率是 0.25。橡胶上等可能停在 7、9，瓷砖上等可能停在 12、16。

按全期望公式，总均值为 9.5 cm。两种路面上各自的方差都不大，把记录放到一起，总方差会不会超过两组方差中的较大值？

## 运行方法

下载 [towervar_model.m](matlab/towervar_model.m) 和 [towervar_check.m](matlab/towervar_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
towervar_model
towervar_check
```

## 用 MATLAB 分解两项

towervar_model 画出组内项、组间项和总方差随瓷砖占比变化的曲线。观察组间项的峰值位置。

towervar_check 从四个可能位置直接求总体方差，与分解结果对照。脚本使用 var 的总体归一化选项，每组两点各占一半。

## 能否只改变其中一项？

在第三个实验中，瓷砖占比固定为四分之一。将均值差从 6 降到 0，组间项消失，组内项仍为 1.75。恢复均值差，再把瓷砖组偏差降到零，组间项仍为 6.75，组内项还剩橡胶贡献的 0.75。

注意两种现象的差别。两组均值相等时，仍可能有不同的停止点分布。

## 核验代码

```matlab
% 显式枚举四个结果，使用概率权重
Y=[7 9;12 16]; m=mean(Y,2); v=var(Y,1,2);
for p=[0 .25 .5 1]
    w=[1-p p]; mu=w*m;
    total=w*mean((Y-mu).^2,2);
    parts=[w*v w*(m-mu).^2];
    disp([p parts total])
    assert(abs(sum(parts)-total)<1e-10)
    if p==.25, assert(total==8.5), end
end
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
