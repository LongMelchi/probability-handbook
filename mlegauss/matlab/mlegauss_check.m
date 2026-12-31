% 6.2.5 正态总体的联合最大似然估计 · 仿真数据
clear; close all; rng(6205, 'twister');
y=[2 4 4 6]; assert(mean(y)==4 && var(y,1)==2);
s=[1 2]; y=[2 3]; g=(s*y')/(s*s');
assert(abs(g-1.6)<1e-10 && abs(mean((y-g*s).^2)-.1)<1e-10);
disp('Check passed');
