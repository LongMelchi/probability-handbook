% 5.3.4 正态样本均值与样本方差的独立性 · 仿真直径偏差以微米计
rng(5304,'twister'); N=30000;
X=10*sqrt(12)*(rand(N,2)-.5);
M=mean(X,2); V=var(X,0,2); D=(X(:,1)-X(:,2))/sqrt(2);
assert(max(abs(V-D.^2))<1e-9);
assert(all(abs(M)+sqrt(V/2)<=10*sqrt(3)+1e-9));
g=abs(M)>10/sqrt(2);
disp([mean(V(~g)),mean(V(g))]);
