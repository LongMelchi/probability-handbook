# 原点矩与中心矩 · MATLAB实验指导

采集板在 1 mA 和 9 mA 两档之间切换，工作概率为 1/4。把两档概率对调，波动大小不变，原来偶尔升高的波形变成偶尔跌落。怎样用一个有正负号的量区分它们？

## 运行方法

下载 [moments_model.m](matlab/moments_model.m) 和 [moments_check.m](matlab/moments_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
moments_model
moments_check
```

## 比较两种计算方式

模型脚本计算前三阶原点矩和中心矩。核验脚本把基线增量从 0 调至 6 mA，用展开式和直接加权两种方式核对三阶中心矩。每行最后一项都应是 48。

## 给传感器加一个固定偏移

若测量值整体增加 2 mA，三个原点矩变为 5、37、353。重新计算三阶中心矩得到 $353-3\times5\times37+2\times125=48$。所有中心矩都不受平移影响，因为样本与均值同步移动。

## 核验代码

```matlab
for shift=0:6
    x=[1 1 1 9]+shift; m=mean(x);
    c=mean(x.^3)-3*m*mean(x.^2)+2*m^3;
    disp([shift mean(x.^3) c]); assert(c==48 && mean((x-m).^3)==c)
end
```

修改参数后，请根据新题设重算断言所用的参考值。
