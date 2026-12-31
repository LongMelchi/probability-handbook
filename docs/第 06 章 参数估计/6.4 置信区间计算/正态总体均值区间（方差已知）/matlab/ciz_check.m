% 6.4.2 正态总体均值区间（方差已知） · 仿真数据
clear; close all; rng(6402, 'twister');
z=sqrt(2)*erfinv(.95);
x=.2*randn(25,10000); m=mean(x,1); y=.2*randn(1,10000);
p=mean(abs(m-y)<=z*.2*sqrt(1+1/25));
assert(abs(p-.95)<.012);
assert(mean(abs(m-y)<=z*.2/5)<.4);
assert(ceil((sqrt(2)*erfinv(.99)*.2/.0784)^2)==44);
disp('Check passed');
