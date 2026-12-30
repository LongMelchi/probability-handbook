% 6.2.2 对数似然与极大值判定 · 仿真数据
clear; close all; rng(6202, 'twister');
p=[.05 .08]; n=10000; k=500;
L=p.^k.*(1-p).^(n-k);
logL=k*log(p)+(n-k)*log1p(-p);
disp([p; L; logL]);
a=.001:.001:.15;
plot(a,k*log(a)+(n-k)*log1p(-a)); xlabel('p'); ylabel('log L');
