# 最大值与最小值的分布 · MATLAB实验指导

图像处理器把一帧切成几块，同时派给不同核心。若只要任意一个候选区域的初筛结果，关心首个返回时间。若要拼回整帧，就要等最后一块。

先用一个简化的随机等待模型比较两种规则。各核同时起跑，服务完成率保持恒定，耗时相互独立，服从平均 10 ms 的指数分布。这个假设便于隔离并行规模的影响。

## 运行方法

下载 [parallelwork_model.m](matlab/parallelwork_model.m) 和 [parallelwork_check.m](matlab/parallelwork_check.m)，将脚本放在 MATLAB 当前文件夹。先写下预计结果，再依次运行。

```matlab
parallelwork_model
parallelwork_check
```

## 用 MATLAB 逐行取极值

parallelwork_model 每行模拟一帧的三个耗时，按行取最小与最大后统计截止频率。样本数十万，比较频率与两条理论曲线在 10 ms 处的高度。

parallelwork_check 改用逻辑判断 any 和 all 复核事件，再将同一列复制三份，验证完全同步时两个极值逐行相等。

## 共用一个等待会怎样？

把模式切换为“完全同步”。设各任务都在等同一个随机资源，资源释放后同时返回，即 $T_1=\cdots=T_n=W$。每个单核耗时分布没有改变，但最小值和最大值都等于 $W$。

此时无论任务数是多少，10 ms 内的两种概率都约为 63.21%。两种模式展示了依赖关系能给完成时间带来多大差别。

## 核验代码

```matlab
rng(33,'twister'); T=-10*log(rand(100000,3));
p=1-exp(-1); target=[1-exp(-3),p^3];
freq=[mean(any(T<=10,2)) mean(all(T<=10,2))];
assert(max(abs(freq-target))<.01)
sync=repmat(T(:,1),1,3);
assert(all(min(sync,[],2)==max(sync,[],2)))
disp([target;p p])
```

两个脚本分别设定参数。改变模型时，同步修改核验脚本中的参数和参考值。
