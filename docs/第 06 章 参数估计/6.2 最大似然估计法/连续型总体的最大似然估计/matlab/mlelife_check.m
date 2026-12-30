% 6.2.4 连续型总体的最大似然估计 · 仿真数据
clear; close all; rng(6204, 'twister');
x=[4 6 8 12 20]; c=10; t=sum(min(x,c)); k=sum(x<=c);
assert(k==3 && t==38); disp([k/t,100*t/k]);
assert(sum(x<=3)==0);
disp('Check passed');
