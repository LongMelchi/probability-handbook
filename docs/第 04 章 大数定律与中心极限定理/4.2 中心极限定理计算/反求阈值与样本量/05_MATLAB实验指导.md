# 反求阈值与样本量 · MATLAB实验指导

电池供电的采集节点每次唤醒都要测量和上传。平均每次用 10 mJ，给 100 次任务留 1000 mJ，只是刚好覆盖期望。若希望超预算风险不超过 5%，应该往上加多少？

仿真中每次固定消耗 8 mJ，额外消耗为 $2V_i$ mJ，各 $V_i$ 独立且服从均值为 1 的指数分布。只计算任务能耗，不含待机损耗。

## 运行方法

下载 [energyplan_model.m](matlab/energyplan_model.m) 和 [energyplan_check.m](matlab/energyplan_check.m)，将两份脚本放在 MATLAB 当前文件夹。使用 MATLAB 内置函数。先预测结果，再分别运行。

```matlab
energyplan_model
energyplan_check
```

## 用 MATLAB 搜索第一个达标值

模型脚本画出精确风险与预算的关系，输出两个整数预算。核验脚本使用 gammainc 的上尾选项枚举 1 至 400 次，输出候选数、首次达标数及关键风险。

## 反过来，要测多少次？

现在关心平均消耗比 10 mJ 高出 0.5 mJ 以上的概率。单侧风险仍为 5%。由 $0.5\sqrt n/2\ge z_{0.95}$ 得正态候选 44 次。

将 $B=10.5n$ 代回精确公式。44 次风险约 5.63%，47 次约 5.0860%，48 次约 4.9177%。从 1 起逐个核验，第一次满足要求的是 48 次。这里已知总体均值，问题是规划测试次数。

## 核验代码

```matlab
p=@(n,B) gammainc((B-8*n)/2,n,'upper');
assert(p(100,1033)>.05 && p(100,1034)<=.05)
n=1:400; risk=p(n,10.5*n);
candidate=ceil((2*sqrt(2)*erfcinv(.1)/.5)^2);
first=find(risk<=.05,1);
disp([candidate first risk(44) risk(47) risk(48)])
assert(candidate==44 && first==48)
```

模型参数均为仿真设定。网页与 MATLAB 的随机数序列可能不同，核对理论值与统计波动，勿要求每条轨迹相同。
