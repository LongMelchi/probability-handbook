# 收敛判定与样本量保证 · MATLAB实验指导

小车停在已知坐标上，沿道路方向测量位置。要求最终报告的平均位置偏离真值超过 0.5 m 的概率不高于 5%。已知单次误差均值为 0，标准差为 2 m。

测试员提出两个方案。一个安排 320 次，另一个只安排 62 次。弄清两人各自用到了哪些信息，才能决定采用哪个方案。

## 运行方法

下载 [sampleplan_model.m](matlab/sampleplan_model.m) 和 [sampleplan_check.m](matlab/sampleplan_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
sampleplan_model
sampleplan_check
```

## 用 MATLAB 逐个检查

sampleplan_model 从 1 到 400 枚举，分别找出两条曲线第一次达标的位置。sampleplan_check 输出 61、62、319 和 320 对应的风险与上界。

若调小容差，记得扩大搜索范围。对于非常小的尾概率，可以用 format short e 查看数量级。

## 怎样核验 62 和 320？

候选次数设为 62。上面一行是 61 次，正态风险约 5.09%，下一行约 4.90%。两行分别位于门槛两侧。

再调到 320。319 次的方差界仍略高于 5%，只能说这个界还不能保证达标。若误差真的独立正态，319 次早已足够。比较前一次时，要看清比较的是概率还是它的上界。

## 核验代码

```matlab
e=.5; delta=.05; n=[61 62 319 320];
p=erfc(e*sqrt(n/8)); bound=4./(n*e^2);
disp([n;p;bound])
assert(p(1)>delta && p(2)<=delta)
assert(bound(3)>delta && bound(4)<=delta)
```

两份脚本各自设置参数。修改模型后，请同步调整核验脚本的参考值。
