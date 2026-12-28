# 威布尔分布 · MATLAB实验指导

模拟一批散热风扇的首次失效寿命 $T$，单位为小时。新风扇与已经运行 1000 小时仍正常的风扇，未来 200 小时的失效概率会一样吗？

## 运行方法

下载 [weibull_model.m](matlab/weibull_model.m) 和 [weibull_check.m](matlab/weibull_check.m)，切换到文件所在目录。两份脚本可以分别运行，默认使用模拟参数。先做手算，再对照命令窗口的输出。

```matlab
weibull_model
weibull_check
```

## 把年龄的影响单独画出来

模型脚本绘制三种形状的生存曲线。核验脚本固定未来 200 小时并改变当前年龄，比较条件失效概率。形状为 1 时各年龄的结果相同。

## 未来 200 小时

形状为 2 时，新件在 200 小时内失效的概率为 $1-e^{-0.04}\approx3.92\%$。已运行 1000 小时的风扇在未来 200 小时失效的概率为 $1-S(1200)/S(1000)=1-e^{-0.44}\approx35.60\%$。

## 核验代码

```matlab
age=0:200:1800; beta=[.5;1;2]; S=@(t)exp(-(t/1000).^beta);
risk=1-S(age+200)./S(age);
disp(table(age',risk(1,:)',risk(2,:)',risk(3,:)','VariableNames',{'Hours','Early','Constant','Wear'}))
assert(all(diff(risk(1,:))<0) && max(abs(diff(risk(2,:))))<1e-12 && all(diff(risk(3,:))>0))
```

修改参数时，请同步重新计算断言所用的参考值。仿真频率与理论值之间允许存在抽样误差。
