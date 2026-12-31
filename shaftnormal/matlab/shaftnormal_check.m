% 5.3.3 正态总体样本均值的精确分布 · 仿真直径偏差以微米计
rng(5303,'twister'); N=30000;
n=3; X=10*randn(N,n); M=mean(X,2);
p=erfc(sqrt(n/2)); freq=mean(abs(M)>10);
assert(abs(freq-p)<.015);
assert(all(mean(-log(rand(N,n))-1,2)>=-1));
disp([freq,p]);
