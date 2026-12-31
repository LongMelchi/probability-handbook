# 泊松极限定理与稀有事件近似 · MATLAB实验指导

比较几代上传方案。每代每批发 $n$ 个包，单包首次丢失概率设为 $p_n=2/n$，批内独立。方案升级的同时批量扩大，期望丢包数一直为 2。每批只预留 4 次补发，溢出概率会稳定在多少？

## 运行方法

下载 [rareloss_model.m](matlab/rareloss_model.m) 和 [rareloss_check.m](matlab/rareloss_check.m)，将两份脚本放在 MATLAB 当前文件夹。使用 MATLAB 内置函数。先预测结果，再分别运行。

```matlab
rareloss_model
rareloss_check
```

## 用 MATLAB 分开看两种极限

模型脚本绘制至少丢 5 包的二项尾部与水平的泊松参考线。核验脚本最后两列分别固定平均次数与单包概率。用 format long g 查看未缩放数值。

## 只扩大批量会怎样？

固定 $p=0.02$，将 100 包增加到 1000 包，期望从 2 增至 20。继续用参数 2 会严重低估溢出风险。

可以把参数改为当前的 $np$ 做有限批次近似，再与二项精确值比较。这个做法与收敛到某个固定参数的泊松分布要分开理解。

## 核验代码

```matlab
q=gammainc(2,5,'lower');
assert(abs(q-.05265301734)<1e-10)
for n=[20 100 1000]
    p=2/n;
    disp([n (1-p)^n exp(-2) betainc(p,5,n-4) betainc(.02,5,n-4)])
end
assert(abs(betainc(.002,5,996)-q)<.0002)
```

模型参数均为仿真设定。网页与 MATLAB 的随机数序列可能不同，核对理论值与统计波动，勿要求每条轨迹相同。
