% 6.2.7 最大似然估计的不变性 · 仿真数据
clear; close all; rng(6207, 'twister');
x=[400 600 800 1200 2000]; r=numel(x)/sum(x);
t=0:10:3000; assert(max(abs(exp(-r*t)-exp(-t/mean(x))))<1e-12);
rc=sum(x<=1000)/sum(min(x,1000)); disp(exp(-1000*rc));
assert(abs(exp(-1000*rc)-.454084)<1e-6);
disp('Check passed');
