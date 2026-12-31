% 7.1.8 配对样本均值检验 · 仿真数据
clear; close all; rng(7108, 'twister');
x=[120 85 210 150 65]; y=[116 80 204 146 59];
C=cov([x' y']); assert(abs(var(x-y)-(C(1,1)+C(2,2)-2*C(1,2)))<1e-8);
assert(std(x-y)==1 && mean(x-y)==mean(x-circshift(y,-1,2)));
disp('Check passed');
