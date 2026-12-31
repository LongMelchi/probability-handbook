% 7.1.1 原假设、备择假设与拒绝域 · 仿真数据
clear; close all; rng(7101, 'twister');
Phi=@(x) erfc(-x/sqrt(2))/2; za=@(p) sqrt(2)*erfinv(2*p-1);
c=100+2*za(.05); e=mean(10*randn(25,10000),1);
mu=94:105; rates=mean(mu'+e<=c,2); disp([c rates(7) rates(end)]);
plot(mu,rates,mu,Phi((c-mu)/2),'--'); xlabel('Mean power (mW)'); ylabel('Rejection rate');
