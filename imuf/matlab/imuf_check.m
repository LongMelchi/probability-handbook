% 7.2.2 两个正态总体方差比的 F 检验 · 仿真数据
clear; close all; rng(7202, 'twister');
u=9; v=15; r=3.0625;
p=betainc(u*r/(u*r+v),u/2,v/2,'upper');
reverse=betainc(v/r/(v/r+u),v/2,u/2);
assert(abs(p-reverse)<1e-12);
assert(abs(2*p-0.05392412)<1e-7);
A=randn(10,1); B=randn(16,1);
assert(abs(var(A)/var(B)*var(B)/var(A)-1)<1e-12);
disp('Check passed');
