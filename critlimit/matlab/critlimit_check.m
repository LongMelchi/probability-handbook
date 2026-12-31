% 6.3.3 一致性 · 仿真数据
clear; close all; rng(6303, 'twister');
p=@(n) .95.^n;
assert(p(58)>=.05 && p(59)<.05);
u=20*rand(1,10000); assert(abs(mean(abs(2*u-20)>1)-.95)<.01);
n=10000; assert(abs((1-1/n)^n-exp(-1))<.001);
disp('Check passed');
