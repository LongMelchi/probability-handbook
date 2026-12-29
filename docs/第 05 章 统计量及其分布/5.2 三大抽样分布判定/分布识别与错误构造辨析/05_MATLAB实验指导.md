# 分布识别与错误构造辨析 · MATLAB实验指导

报告里有三处结论。第一处画了一个「95% 误差圆」。第二处把待检查的读数也算进了标定尺度。第三处把两组误差平方和直接相除，再查 F 表。

审阅时先追溯每一列的单位、中心和来源。给每个公式找一个可以实际检验的后果，有时只用一个不等式，就能排除一整类分布。

## 运行方法

下载 [surveycheck_model.m](matlab/surveycheck_model.m) 和 [surveycheck_check.m](matlab/surveycheck_check.m)，将两份脚本放在 MATLAB 当前文件夹。先预测结果，再分别运行。

```matlab
surveycheck_model
surveycheck_check
```

## 给程序加两条检查

运行 surveycheck_model，查看原圆与修正椭圆的覆盖频率。运行 surveycheck_check，检验共享记录时的上界和漏掉归一化时的比例。把两组自由度设为相同值，再检查第二处差异是否还能暴露。

## 遗漏自由度的代价

即使 $U,V$ 是独立的 $\chi^2(m),\chi^2(n)$，也有 $U/V=(m/n)F$，其中 $F=(U/m)/(V/n)$。

在「漏掉自由度」取 $m=4,n=8$，直接相除的结果缩小了一半。此时 $P(U/V>1)=P(F>2)=18.75\%$，而标准化比值超过 1 的概率约为 46.09%。将两组次数调成一样，错误就被抵消了。

## 核验代码

```matlab
% 5.2.6 分布识别与错误构造辨析 · 独立仿真，使用 MATLAB 基础函数
rng(5206,'twister'); N=50000;
% 分子混入分母与遗漏归一化
n=3; z=randn(N,1); w=sum(randn(N,n-1).^2,2);
bad=z./sqrt((z.^2+w)/n);
assert(all(abs(bad)<=sqrt(n)+1e-12));
m=4; n=8; u=sum(randn(N,m).^2,2); v=sum(randn(N,n).^2,2);
f=(u/m)./(v/n);
assert(max(abs(u./v-(m/n)*f))<1e-10);
disp([max(abs(bad)),mean(u./v>1),mean(f>1)]);
```

网页与 MATLAB 比较理论量，随机数序列可以不同。
