% 5.3.5 正态总体样本方差的分布 · 仿真直径偏差以微米计
rng(5305,'twister'); N=30000;
n=10; X=10*randn(N,n);
Q=(n-1)*var(X,0,2)/100; W=sum(X.^2,2)/100;
assert(max(abs(W-Q-n*mean(X,2).^2/100))<1e-9);
assert(abs(mean(Q)-(n-1))<.15);
disp([mean(W),mean(Q),var(Q)]);
