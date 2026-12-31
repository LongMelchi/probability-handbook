% 6.3.6 费舍尔信息与克拉默–拉奥下界 · 仿真数据
clear; close all; rng(6306, 'twister');
s=[1;2;1;2]; v=2; bound=@(x) v/(x'*x);
assert(abs(bound(s)-.2)<1e-10 && bound(2*s)==bound(s)/4);
assert(bound(repmat([1;2],7,1))<=.25^2 && bound(repmat([1;2],6,1))>.25^2);
n=5; t=20; assert(t^2/(n*(n+2))<t^2/n^2); % Moving support: regular bound invalid
disp('Check passed');
