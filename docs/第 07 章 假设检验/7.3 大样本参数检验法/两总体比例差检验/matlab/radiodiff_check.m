% 7.3.3 两总体比例差检验 · 仿真数据
clear; close all; rng(7303, 'twister');
m=10000; n=30000; c=(200+540)/(m+n);
assert(abs(c-0.0185)<1e-12);
z=0.002/sqrt(2*0.019*0.981/10000);
assert(abs(erfc(z/sqrt(2))/2-0.15013227)<1e-7);
assert(abs(2*betainc(0.5,40,21)-0.01348929)<1e-7);
assert(abs(2*betainc(0.5,200,181)-0.32972497)<1e-7);
disp('Check passed');
