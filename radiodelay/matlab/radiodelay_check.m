% 7.3.1 大样本均值检验 · 仿真数据
clear; close all; rng(7301, 'twister');
z=(21.6-20)/(8/sqrt(100));
assert(abs(z-2)<1e-10);
assert(abs(erfc(z/sqrt(2))/2-0.02275013)<1e-7);
assert(abs(0.99^30-0.73970037)<1e-7);
x=10-10*log(rand(100,2000));
assert(abs(std(mean(x))-1)<0.1);
disp('Check passed');
