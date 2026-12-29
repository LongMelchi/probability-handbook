# 条件期望 · MATLAB实验指导

小车仿真保持同一初始速度和制动指令。记路面为 $R$，从制动开始到停下的距离为 $D$，单位为 cm。设橡胶路面占 75%，瓷砖占 25%。

在橡胶上，两种等可能的距离是 7 和 9。在瓷砖上则是 12 和 16。数值是为讲解概率而设定的模拟分布。若先知道路面材质，应该怎样更新平均距离？

## 运行方法

下载 [givenmean_model.m](matlab/givenmean_model.m) 和 [givenmean_check.m](matlab/givenmean_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
givenmean_model
givenmean_check
```

## 用 MATLAB 画出预测函数

givenmean_model 对每行求均值，显示 8 和 14，并按路面比例得到两个预测值的平均 9.5。

givenmean_check 改用连续模型，在五个识别时刻分别积分，核对计算值与直线 $(6-x)/2$。

## 从路面类别换成连续读数

回到避障模型，识别耗时 $X$ 和等待 $Y$ 均匀分布在非负且合计不超过 6 ms 的三角形内。给定 $0\le x<6$，等待在 $[0,6-x]$ 上均匀。

$$m(x)=\int_0^{6-x}\frac{y}{6-x}\,dy=\frac{6-x}{2}.$$

把识别耗时从 2 调到 4 ms，预报等待从 2 变为 1 ms。每次读到不同的 $X$，就在同一条函数曲线上查值。

## 核验代码

```matlab
% 由条件密度求等待时间的条件均值
for x=1:5
    h=6-x;
    m=integral(@(y) y/h,0,h);
    disp([x m]); assert(abs(m-h/2)<1e-10)
end
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
