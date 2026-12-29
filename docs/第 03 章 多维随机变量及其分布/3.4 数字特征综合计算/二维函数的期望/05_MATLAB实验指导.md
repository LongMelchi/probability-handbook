# 二维函数的期望 · MATLAB实验指导

一辆小车在平路和坡道间往返。为了估计供电端平均输出功率，我们想知道记录器是否只需保存平均电压和平均电流。

在简化仿真里，平路电流 1 A，上坡电流 3 A，分别占总时间的 75% 和 25%。用 $U=12-rI$ 模拟负载增加时的端电压下降，默认等效内阻 $r=0.5$ Ω。等概率选取一个时刻，电流 $I$ 和电压 $U$ 就组成一对随机变量。

## 运行方法

下载 [drivepower_model.m](matlab/drivepower_model.m) 和 [drivepower_check.m](matlab/drivepower_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
drivepower_model
drivepower_check
```

## 用 MATLAB 对照两种计算顺序

drivepower_model 用四个等时刻代表三份平路、一份上坡，输出 16.5 与 16.875。再看高估量随内阻变化的曲线。

drivepower_check 按四种时间占比检查差值公式。若要试另一种电流档位，方差中的 4 也要改成新电流差的平方。

## 误差在哪种路线最大？

设上坡时间比例为 $p$，令 $B$ 表示是否在上坡。由 $I=1+2B$ 得 $\operatorname{Var}(I)=4p(1-p)$。平均值乘积的高估量为 $4rp(1-p)$。

固定内阻，分别试全平路、各半、全上坡。全上坡时电流最大，但没有电流波动，估算反而没有偏差。各半时高估最明显。

## 核验代码

```matlab
for p=[0 .25 .5 1]
    w=[1-p p]; I=[1;3]; U=12-.5*I;
    delta=w*(U.*I)-(w*U)*(w*I);
    disp([p delta]); assert(abs(delta+2*p*(1-p))<1e-10)
end
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
