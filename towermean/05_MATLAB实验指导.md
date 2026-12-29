# 全期望公式 · MATLAB实验指导

同一台仿真小车在橡胶和瓷砖上制动。记路面为 $R$，距离为 $D$。橡胶组在 7、9 cm 两点等概率停下，瓷砖组在 12、16 cm 两点等概率停下。两组均值分别为 8 和 14 cm。

现有 16 条按比例构造的记录，橡胶 12 条、瓷砖 4 条。把两组均值相加除以 2 得到 11 cm，这能代表整批记录吗？

## 运行方法

下载 [towermean_model.m](matlab/towermean_model.m) 和 [towermean_check.m](matlab/towermean_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
towermean_model
towermean_check
```

## 用 MATLAB 走两条计算路径

towermean_model 随瓷砖组数变化重建每批记录，画出直接平均与简单平均的差距。默认两组瓷砖时输出 9.5。

towermean_check 核对每批的分层计算，再把条件均值积分与联合密度二重积分比较。两者都得到 2 ms。

## 连续条件下，平均一条曲线

在 $x,y\ge0,\ x+y\le6$ 的均匀时延模型中，给定识别时长 $x$ 的平均等待为 $(6-x)/2$，而 $f_X(x)=(6-x)/18$。

$$E[Y]=\int_0^6\frac{(6-x)^2}{36}\,dx=2\ \mathrm{ms}.$$

切换到“误设等权”，把识别时间的密度改为 $1/6$ 会算出 1.5 ms。三角形里，较小的识别时长拥有更长的截线，出现机会更大。

## 核验代码

```matlab
K=1:7;
for k=K
    Y=[repmat([7 9],1,8-k),repmat([12 16],1,k)];
    assert(abs(mean(Y)-(8+6*k/8))<1e-10)
end
% 对识别时间的边缘密度加权
a=integral(@(x) (6-x).^2/36,0,6);
b=integral2(@(x,y) y/18,0,6,0,@(x) 6-x);
disp([a b]); assert(abs(a-b)<1e-9 && abs(a-2)<1e-9)
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
