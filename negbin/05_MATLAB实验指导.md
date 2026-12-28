# 负二项分布 · MATLAB实验指导

每轮独立触发，成功率固定为 0.6。示波器收到第三帧有效波形后立即停止。记停止轮次为 $T_3$。它可能恰好等于 5，也可能远超过 5。

## 运行方法

下载 [negbin_model.m](matlab/negbin_model.m) 和 [negbin_check.m](matlab/negbin_check.m)，切换到文件所在目录。两份脚本可以分别运行，默认使用模拟参数。先做手算，再对照命令窗口的输出。

```matlab
negbin_model
negbin_check
```

## 按两条路径求截止概率

模型脚本列出各轮首次达标的概率。核验脚本分别对完成轮次求和、对固定轮次的成功数求尾概率，并逐个截止轮次比较两个结果。

## 五轮的预算够吗？

设 $X_n$ 为前 $n$ 次中的成功数。$T_r\le n$ 当且仅当 $X_n\ge r$。五轮内收齐三帧的概率为 $P(X_5\ge3)=0.68256$，也等于第 3、4、5 轮结束概率之和。

## 核验代码

```matlab
for n=3:12
    a=sum(arrayfun(@(j)nchoosek(j-1,2)*.6^3*.4^(j-3),3:n));
    b=sum(arrayfun(@(j)nchoosek(n,j)*.6^j*.4^(n-j),3:n));
    disp([n a b]); assert(abs(a-b)<1e-12)
end
```

修改参数时，请同步重新计算断言所用的参考值。仿真频率与理论值之间允许存在抽样误差。
