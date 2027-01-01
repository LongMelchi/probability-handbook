% 6.4.5 两总体均值差的置信区间 · 仿真数据
clear; close all; rng(6405, 'twister');
tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
welch=@(a,b,m,n) tc((a+b)^2/(a^2/(m-1)+b^2/(n-1)))*sqrt(a+b);
A=4+[-1 1]*welch(16/10,36/12,10,12);
B=-4+[-1 1]*welch(36/12,16/10,12,10);
assert(max(abs(A+fliplr(B)))<1e-10 && abs(A(1)+.48602)<1e-5);
disp('Check passed');
