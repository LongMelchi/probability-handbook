% 5.3.2 样本方差的期望与自由度修正 · 仿真直径偏差以微米计
rng(5302,'twister'); N=30000;
X=10*randn(N,5); M=mean(X,2);
Q=sum((X-M).^2,2);
assert(max(abs(sum(X.^2,2)-Q-5*M.^2))<1e-9);
assert(max(abs(var(X,0,2)-Q/4))<1e-9);
disp([mean(Q/5),mean(Q/4)]);
