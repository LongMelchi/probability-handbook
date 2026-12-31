% 5.3.6 单样本 t 统计量 · 仿真直径偏差以微米计
rng(5306,'twister'); N=30000;
n=5; k=n-1; X=10*randn(N,n);
Q=sum((X-mean(X,2)).^2,2)/100;
Z=mean(X,2)*sqrt(n)/10; T=mean(X,2)*sqrt(n)./std(X,0,2);
assert(max(abs(T-Z./sqrt(Q/k)))<1e-9);
p=betainc(k/(k+4),k/2,.5);
assert(abs(mean(abs(T)>2)-p)<.015); disp(p);
