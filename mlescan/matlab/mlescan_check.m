% 6.2.6 参数决定支持集时的估计 · 仿真数据
clear; close all; rng(6206, 'twister');
theta=20; n=5; x=theta*rand(n,10000);
m=max(x,[],1); disp([mean(m),theta*n/(n+1)]);
assert(all(m<=theta) && abs(mean(m)-theta*n/(n+1))<.2);
assert(2*mean([1 2 3 4 15])==10);
disp('Check passed');
