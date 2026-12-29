# 独立、不相关与线性相关 · MATLAB实验指导

小车按固定航向直行 10 m，原计划沿标线行驶。标定程序等概率注入五个航向偏差 $A=-2,-1,0,1,2$ 度。先忽略侧滑和途中转向。

标线左侧为正，终点带符号横向偏移是 $Y=1000\sin(\pi A/180)$ cm。若只关心离标线多远，记录 $D=|Y|$。两个指标只差一个绝对值，相关性会怎样变？

## 运行方法

下载 [headingerror_model.m](matlab/headingerror_model.m) 和 [headingerror_check.m](matlab/headingerror_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
headingerror_model
headingerror_check
```

## 用 MATLAB 检查小数位

headingerror_model 使用 sind 直接输入角度，并列显示带符号偏移和距离。若相关矩阵显示 1.0000，可在命令窗口执行 format long 后再查看。

headingerror_check 打印每个角度的中心化乘积，再核对 20 cm 条件事件的两个概率。

## 只用一次事件比较就能否定独立

在 10 m 路线上，偏离超过 20 cm 只可能发生在 $\pm2^\circ$，总体概率是 $2/5$。已知 $A=2$ 后，这个概率为 1。已知 $A=1$ 后则为 0。

改变条件角度，观察两条概率条。任意一处条件概率与总体概率不同，就足以否定独立。航向提供的信息被一个线性指标漏掉了。

## 核验代码

```matlab
a=(-2:2)'; D=1000*abs(sind(a));
parts=(a-mean(a)).*(D-mean(D));
disp([a D parts])
assert(abs(mean(parts))<1e-10)
assert(mean(D>20)==.4 && mean(D(a==2)>20)==1)
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
