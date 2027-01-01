% 7.1.6 两独立样本均值差检验 · 仿真数据
clear; close all; rng(7106, 'twister');
p2=@(x,v) betainc(v./(v+x.^2),v/2,.5); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
A=4/sqrt(27*(1/10+1/12)); B=-4/sqrt(27*(1/12+1/10));
assert(abs(A+B)<1e-10 && abs(p2(A,20)-.08731283)<1e-7);
assert(p2(A,20)/2<.05 && p2(A,20)>.05);
disp('Check passed');
