% 7.1.5 单样本均值 t 检验 · 仿真数据
clear; close all; rng(7105, 'twister');
p2=@(x,v) betainc(v./(v+x.^2),v/2,.5); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
p=p2(2.5,8)/2; assert(abs(p-.01847102)<1e-7);
assert(p2(1.75,8)/2>.05 && erfc(1.75/sqrt(2))/2<.05);
disp('Check passed');
