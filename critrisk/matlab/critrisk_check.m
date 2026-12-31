% 6.3.4 均方误差与偏差方差分解 · 仿真数据
clear; close all; rng(6304, 'twister');
A=1; T=.8*(A+mean(4*randn(4,10000),1));
risk=mean((T-A).^2);
assert(abs(risk-var(T,1)-(mean(T)-A)^2)<1e-10);
assert(abs(risk-2.6)<.15);
assert(abs(10.24/36+.16-16/36)<1e-10);
disp('Check passed');
