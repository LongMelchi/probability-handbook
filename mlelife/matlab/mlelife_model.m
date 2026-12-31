% 6.2.4 连续型总体的最大似然估计 · 仿真数据
clear; close all; rng(6204, 'twister');
x=[4 6 8 12 20]; r=numel(x)/sum(x);
disp([r,100/r]);
a=.001:.001:.4; ell=numel(x)*log(a)-sum(x)*a;
plot(a,exp(ell-max(ell))); xlabel('Rate per 100 h'); ylabel('Relative likelihood');
