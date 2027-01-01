% 7.2.3 非对称分布的双侧拒绝域 · 仿真数据
clear; close all; rng(7203, 'twister');
df=9; q=17.64; a=0.05;
cuts=2*gammaincinv([a/2,1-a/2],df/2);
tail=gammainc(q/2,df/2,'upper');
disp('Critical values, one- and two-sided p, interval');
disp([cuts,tail,2*tail,q./fliplr(cuts)]);
x=0:0.02:35;
density=x.^(df/2-1).*exp(-x/2)/(2^(df/2)*gamma(df/2));
area(x,density.*(x<=cuts(1) | x>=cuts(2))); hold on;
plot(x,density); xlabel('Chi-square'); ylabel('Density');
