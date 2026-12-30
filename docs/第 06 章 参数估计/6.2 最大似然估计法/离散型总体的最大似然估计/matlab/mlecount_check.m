% 6.2.3 离散型总体的最大似然估计 · 仿真数据
clear; close all; rng(6203, 'twister');
r=0:.001:6;
[~,i]=max(r.^10.*exp(-4*r)); assert(r(i)==2.5);
p=0:.001:1;
[~,j]=max(p.^3.*(1-p).^17); assert(abs(p(j)-.15)<1e-10);
disp('Check passed');
