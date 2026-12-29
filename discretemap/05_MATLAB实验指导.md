# 离散型随机变量函数的分布 · MATLAB实验指导

一块采集板存下十条模拟电压，依次为 0.2、0.6、1.1、1.3、1.8、2.1、2.4、2.6、2.9、3.7 V。等可能抽取一条，令 $X$ 为电压的伏特数。简化的 2 位 ADC 对 $[0,4)$ 内的输入按 1 V 一档向下取整，输出 $K=\lfloor X\rfloor$。

第 2.3 节可以直接算 $E[K]$。现在我们要知道每个输出码的概率，以及改变编码规则后这些概率去了哪里。

## 运行方法

下载 [discretemap_model.m](matlab/discretemap_model.m) 和 [discretemap_check.m](matlab/discretemap_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
discretemap_model
discretemap_check
```

## 用分组求和代替手工合并

模型脚本对十条记录执行 floor，再用 accumarray 按码计数。MATLAB 数组下标从 1 起，所以分组下标要写成码值加 1。核验脚本直接给四个原码赋不同的概率，分别做高位合并和截顶。

检查高位表的两项都是 0.5，截顶表末项为 0.5。第二份脚本累加的是概率权重，不能改成每行都加 1。

## 告警门槛如何落回电压？

当固件要求 $K\ge2$ 时，目标电压为 $X\ge2$，命中五条。改成 $K>2$ 后，只剩 $X\ge3$ 的一条。两种告警率相差 40 个百分点。

注意整数码的不等式。将 $K>2$ 翻译成 $X>2$ 会把 2.1 V 等读数错误地计入。

## 核验代码

```matlab
% Merge unequal probability masses by output value
p=[.2 .3 .4 .1]; k=0:3;
high=floor(k/2); capped=min(k,2);
a=accumarray(high'+1,p'); b=accumarray(capped'+1,p');
disp(a'); disp(b')
assert(max(abs(a-[.5;.5]))<1e-12 && max(abs(b-[.2;.3;.5]))<1e-12)
assert(abs(sum(p(k>=2))-sum(p(k>2))-.4)<1e-12)
```

修改参数后，请根据新题设重算断言所用的参考值。
