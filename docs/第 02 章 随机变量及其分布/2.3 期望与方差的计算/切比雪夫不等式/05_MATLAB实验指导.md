# 切比雪夫不等式 · MATLAB实验指导

模拟一份供电报告，平均电压 3300 mV，标准差 10 mV。厂商没有给出波形或分布。把偏离均值至少 30 mV 的读数定义为越界。仅凭这两个量，能给出什么保证？

## 运行方法

下载 [chebyshev_model.m](matlab/chebyshev_model.m) 和 [chebyshev_check.m](matlab/chebyshev_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
chebyshev_model
chebyshev_check
```

## 逐个倍数核对

模型脚本用 erfc 计算正态双侧概率并与上界画在同一张图上。核验脚本让倍数从 1 变到 5，每次重建一个达到上界的三点分布，检查方差始终为 100。

## 从风险要求反推容差

如果希望只靠均值与方差保证越界概率不超过 4%，就令 $100/t^2\le0.04$，得到 $t\ge50$ mV。这是由现有信息给出的充分条件。若有可靠的分布模型，还可进一步计算实际概率。

## 核验代码

```matlab
for k=1:5
    x=10*k*[-1 0 1]; q=1/(2*k^2); p=[q 1-2*q q];
    tail=sum(p(abs(x)>=10*k)); disp([k sum(x.^2.*p) tail])
    assert(abs(sum(x.^2.*p)-100)<1e-10 && abs(tail-1/k^2)<1e-12)
end
```

修改参数后，请根据新题设重算断言所用的参考值。
