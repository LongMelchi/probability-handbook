% 7.1.2 两类错误与显著性水平 · 仿真数据
clear; close all; rng(7102, 'twister');
Phi=@(x) erfc(-x/sqrt(2))/2; za=@(p) sqrt(2)*erfinv(2*p-1);
n=ceil(((za(.95)+za(.8))*10/2)^2);
power=@(m) Phi(.2*sqrt(m)-za(.95));
assert(n==155 && power(n)>=.8 && power(n-1)<.8);
disp([n power(n)]);
disp('Check passed');
