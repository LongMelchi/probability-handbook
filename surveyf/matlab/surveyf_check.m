% 5.2.4 F 分布 · 独立仿真，使用 MATLAB 基础函数
rng(5204,'twister'); N=50000;
m=4; n=8; c=2;
upper=betainc(n/(n+m*c),n/2,m/2);
lower=betainc(n*(1/c)/(n*(1/c)+m),n/2,m/2);
assert(abs(upper-lower)<1e-12);
u=sum(randn(N,m).^2,2); v=sum(randn(N,n).^2,2);
f=(u/m)./(v/n);
assert(isequal(f>c,1./f<1/c));
disp([upper,lower,mean(f>c)]);
