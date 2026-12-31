% 6.4.3 正态总体均值区间（方差未知） · 仿真数据
clear; close all; rng(6403, 'twister');
z=sqrt(2)*erfinv(.95); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
n=8; X=10.1+.12*randn(n,10000);
m=mean(X,1); se=std(X,0,1)/sqrt(n);
p=[mean(abs(m-10.1)<=z*se),mean(abs(m-10.1)<=tc(n-1)*se)];
disp(p); bar(p); ylabel('Coverage');
