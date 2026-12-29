# 多个变量的联合分布 · MATLAB实验指导

模拟一次同步采样。输入 $A,B$ 独立，各以一半概率取 0 或 1。第三路为异或输出 $C=A\oplus B$，即两个输入不同时输出 1。

如果只检查 AB、AC、BC 三张双通道表，每张表都像两路独立信号。能不能据此预测三路同时为高的概率为 $1/8$？

## 运行方法

下载 [multijoint_model.m](matlab/multijoint_model.m) 和 [multijoint_check.m](matlab/multijoint_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
multijoint_model
multijoint_check
```

## 用 MATLAB 穷举替代抽样

multijoint_model 将三位状态映射到下标 $1+4A+2B+C$，画出全部八种状态的概率，保留概率为零的位置。

multijoint_check 轮流选两列做汇总，验证三张表都均匀，最后输出 0、0.25、0.125，分别表示全高、全低和独立模型的单个状态概率。

## 三路同时触发的概率

选“同时为高”。两个输入都是 1 时，异或输出必为 0，所以 $P(111)=0$。切换到“同时为低”，得到 $P(000)=1/4$。

若三路相互独立，这两种状态的概率都应为 $(1/2)^3=1/8$。任一个差异都足以否定相互独立。这里的约束可以写成三位中 1 的个数必为偶数。

## 核验代码

```matlab
% 各取两列，枚举对应的二维概率表
A=[0;0;1;1]; B=[0;1;0;1]; Z=[A B xor(A,B)];
pairs=nchoosek(1:3,2);
for k=1:3
    P=accumarray(Z(:,pairs(k,:))+1,ones(4,1)/4,[2 2]);
    disp(P); assert(all(P==1/4,'all'))
end
p111=mean(all(Z==1,2)); p000=mean(all(Z==0,2));
disp([p111 p000 prod(mean(Z))])
assert(p111==0 && p000==1/4 && prod(mean(Z))==1/8)
```

修改参数后，请根据新题设重算断言所用的参考值。
