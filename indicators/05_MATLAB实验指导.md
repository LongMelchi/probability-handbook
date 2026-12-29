# 指示变量与计数的期望 · MATLAB实验指导

从一段设备日志截取八个等长窗口。只要窗口内发生过唤醒，就把该窗记为 1。设前四窗各有 10% 的概率唤醒，后四窗各有 40% 的概率唤醒。期望有几个窗口亮起？

## 运行方法

下载 [indicators_model.m](matlab/indicators_model.m) 和 [indicators_check.m](matlab/indicators_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
indicators_model
indicators_check
```

## 用完全枚举代替随机试验

模型脚本比较独立与联动两张计数表，输出相同均值与不同方差。核验脚本枚举 20 件中取 5 件的全部 15,504 种子集，核对高耗电件数的平均值为 1。

## 换成电路板抽检

20 件模块中有 4 件高耗电，随机不放回抽 5 件。给每件高耗电模块定义一个入样指示量。由对称性，每件入样概率为 $5/20$，所以平均抽到 $4\times5/20=1$ 件。

若按抽取位置定义五个指示量，每个位置抽到高耗电件的概率为 $4/20$，也得到 1。两种拆分都不需要假设抽样独立。

## 核验代码

```matlab
% Enumerate all samples of five boards. IDs 1 to 4 draw high current.
sets=nchoosek(1:20,5); count=sum(sets<=4,2);
disp([size(sets,1) mean(count)]); assert(mean(count)==1)
```

修改参数后，请根据新题设重算断言所用的参考值。
