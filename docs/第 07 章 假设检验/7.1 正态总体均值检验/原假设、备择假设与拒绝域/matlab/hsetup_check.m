% 7.1.1 原假设、备择假设与拒绝域 · 仿真数据
clear; close all; rng(7101, 'twister');
Phi=@(x) erfc(-x/sqrt(2))/2; za=@(p) sqrt(2)*erfinv(2*p-1);
x=100+2*randn(1,10000); c=100+2*za(.05);
assert(isequal(x<=c,(x-100)/2<=za(.05)));
assert(abs(Phi(-2)-.02275013)<1e-7);
assert(96<=c && 96>c-3);
disp('Check passed');
