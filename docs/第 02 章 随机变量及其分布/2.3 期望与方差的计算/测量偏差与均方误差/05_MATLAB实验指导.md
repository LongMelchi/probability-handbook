# 测量偏差与均方误差 · MATLAB实验指导

台架提供 3300 mV 的模拟参考电压。监测芯片等概率读到 3301 或 3307 mV。工程师准备增加四次平均功能，另一位建议先扣除固定偏移。哪项改动对准确度帮助更大？

## 运行方法

下载 [mse_model.m](matlab/mse_model.m) 和 [mse_check.m](matlab/mse_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
mse_model
mse_check
```

## 枚举四次平均的全部结果

模型脚本直接对相对真值的误差平方取平均。核验脚本枚举四次独立测量的 16 条等概率路径，分别计算只平均、只校准、两者结合的均方误差。这样可以用有限枚举验证理论分解。

## 把两个改造方案放在一起

假设校准量已由可靠参考确定，可精确扣除 4 mV。只校准一次读数，MSE 为 9 mV²。只做四次平均，MSE 为 18.25 mV²。先校准再平均，MSE 为 2.25 mV²，RMSE 为 1.5 mV。

把扣除量调成 6 mV，残余偏差变成 −2 mV。此时校准后再平均的 MSE 为 $4+2.25=6.25$ mV²。过度补偿也会留下偏差。

## 核验代码

```matlab
% All 16 equiprobable noise sequences for four independent readings
noise=6*(dec2bin(0:15,4)-'0')-3; err=4+noise;
a=mean(mean(err,2).^2); b=mean((err(:,1)-4).^2);
c=mean((mean(err,2)-4).^2); disp([a b c])
assert(isequal([a b c],[18.25 9 2.25]))
```

修改参数后，请根据新题设重算断言所用的参考值。
