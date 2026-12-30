% 6.2.5 正态总体的联合最大似然估计 · 仿真数据
clear; close all; rng(6205, 'twister');
s=[1 -1 1 -1]; y=[1 -2 2 -1]; g=(s*y')/(s*s');
v=mean((y-g*s).^2); disp([g v]);
n=5; z=randn(n,1000); ss=sum((z-mean(z,1)).^2,1);
a=[ss/n;ss/(n-1)];
disp([mean(a,2)-1,var(a,1,2),mean((a-1).^2,2)]);
histogram(a(1,:),0:.1:5); hold on; histogram(a(2,:),0:.1:5); hold off;
