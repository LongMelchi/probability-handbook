% 6.4.8 测量精度、样本量与覆盖率 · 仿真数据
clear; close all; rng(6408, 'twister');
z=sqrt(2)*erfinv(.95);
for d=[1 .5 .2 .1]
    n=ceil((z*2/d)^2);
    assert(z*2/sqrt(n)<=d && z*2/sqrt(n-1)>d); disp(n);
end
disp('Check passed');
