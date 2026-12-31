% 6.4.3 正态总体均值区间（方差未知） · 仿真数据
clear; close all; rng(6403, 'twister');
tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
h=tc(7)*.12/sqrt(8); pred=tc(7)*.12*sqrt(1+1/8);
assert(abs(h-.10032251)<1e-6 && abs(pred/h-3)<1e-9);
disp(10.1+[-h h]); disp(10.1+[-pred pred]);
disp('Check passed');
