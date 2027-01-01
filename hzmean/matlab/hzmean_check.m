% 7.1.4 单样本均值 Z 检验 · 仿真数据
clear; close all; rng(7104, 'twister');
Phi=@(x) erfc(-x/sqrt(2))/2; za=@(p) sqrt(2)*erfinv(2*p-1);
x=2*randn(1,10000); c=za(.975);
assert(isequal(abs(x)>=2*c,abs(x/2)>=c));
assert(abs(2*Phi(-2)-.045500264)<1e-7);
disp('Check passed');
