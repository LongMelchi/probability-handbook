# 正态近似与泊松近似的选择 · MATLAB实验指导

节点先连续发 100 个包，全部发完后统一补发。每个原始包独立地以 2% 概率丢失，丢一次占一个名额。在此期间不释放名额，暂不考虑重试失败。若名额溢出概率不超过 5% 就通过验收。

平均只丢两个包。预留平均值两倍的容量，是否就能放心？

## 运行方法

下载 [losschoice_model.m](matlab/losschoice_model.m) 和 [losschoice_check.m](matlab/losschoice_check.m)，将两份脚本放在 MATLAB 当前文件夹。使用 MATLAB 内置函数。先预测结果，再分别运行。

```matlab
losschoice_model
losschoice_check
```

## 用 MATLAB 比较整条尾部

模型脚本以容量为横轴，对照精确值和两条近似曲线。核验脚本打印两种工况下的三个结果，检查误差大小的次序是否真的发生了变化。

## 用容量反推验收结论

回到丢包率 2%。把名额由 4 增至 5，溢出事件变成 $K\ge6$，精确风险降到约 1.5484%。

因为 $\{K\ge c+2\}\subseteq\{K\ge c+1\}$，容量增大不会提高风险。4 个未通过、5 个通过，足以证明最小容量就是 5。

## 核验代码

```matlab
for row=[.02 5;.1 15]'
    p=row(1); k=row(2); mu=100*p;
    exact=betainc(p,k,101-k); poi=gammainc(mu,k,'lower');
    normal=erfc((k-.5-mu)/sqrt(2*mu*(1-p)))/2;
    disp([exact poi normal])
    assert((abs(poi-exact)<abs(normal-exact))==(k==5))
end
assert(betainc(.02,5,96)>.05 && betainc(.02,6,95)<.05)
```

模型参数均为仿真设定。网页与 MATLAB 的随机数序列可能不同，核对理论值与统计波动，勿要求每条轨迹相同。
