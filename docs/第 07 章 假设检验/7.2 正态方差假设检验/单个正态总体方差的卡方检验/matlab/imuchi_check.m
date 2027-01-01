% 7.2.1 单个正态总体方差的卡方检验 · 仿真数据
clear; close all; rng(7201, 'twister');
x=randn(10,1); s2=var(x);
assert(abs(var(x+1)-s2)<1e-12);
assert(abs(sum(x.^2)-9*s2-10*mean(x)^2)<1e-10);
p=gammainc(17.64/2,9/2,'upper');
assert(abs(p-0.03958748)<1e-7);
assert(abs(2*gammaincinv(0.95,4.5)-16.918978)<1e-6);
disp('Check passed');
