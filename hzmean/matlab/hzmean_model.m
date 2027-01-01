% 7.1.4 单样本均值 Z 检验 · 仿真数据
clear; close all; rng(7104, 'twister');
Phi=@(x) erfc(-x/sqrt(2))/2; za=@(p) sqrt(2)*erfinv(2*p-1);
c=za(.975); se=8/4; z=mean(randn(16,10000),1)*4;
d=(0:8)'; T=z+d/se;
p=mean(abs(T)>=c,2); exact=Phi(-c-d/se)+Phi(d/se-c);
disp([d p exact]); plot(d,p,d,exact,'--'); xlabel('Drift (mV)'); ylabel('Power');
