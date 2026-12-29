# 二维均匀分布 · MATLAB实验指导

用仿真模拟激光落点，坐标 $X,Y$ 的单位为 mm。靶面由 $x\ge0,\ y\ge0,\ x+y\le4$ 围成，假定落点在其中按面积均匀分布。

接收器分成四条等宽的竖带，每条宽 1 mm。如果四个计数器读数相差很大，能否据此判断扫描不均匀？

## 运行方法

下载 [uniform2d_model.m](matlab/uniform2d_model.m) 和 [uniform2d_check.m](matlab/uniform2d_check.m)，将两份脚本放在 MATLAB 当前文件夹。默认使用模拟参数。先根据题设写出预计结果，再按以下顺序执行。

```matlab
uniform2d_model
uniform2d_check
```

## 用 MATLAB 复现折叠过程

uniform2d_model 按网页相同的种子、顺序和反射规则生成散点，打印三个样本量的命中次数。调种子后应同步更改网页设置。

uniform2d_check 换用 MATLAB 自己的随机序列抽取十万个点，用四个条带的频率与解析积分比较。此处核对的是分布规律，无需逐点相同。

## 折叠正方形，模拟均匀落点

先独立均匀生成正方形中的两个坐标。若 $x+y>4$，就把点关于斜边反射到 $(4-y,4-x)$。靶内任一小块与它的镜像面积相同，折叠后密度正好加倍。

种子设为 42，依次显示 100、500、2000 个点，左侧条带命中 43、208、850 次。样本增多时，频率不保证每一步都更接近 43.75%。

## 核验代码

```matlab
% 解析积分和独立随机流的仿真交叉核对
p=arrayfun(@(a) integral(@(x) (4-x)/8,a,a+1),0:3);
assert(max(abs(p-[7 5 3 1]/16))<1e-10)
rng(31,'twister'); Z=4*rand(100000,2);
mask=sum(Z,2)>4; Z(mask,:)=4-Z(mask,[2 1]);
freq=histcounts(Z(:,1),0:4,'Normalization','probability');
disp([p;freq]); assert(max(abs(freq-p))<.01)
```

修改参数后，请根据新题设重算断言所用的参考值。
