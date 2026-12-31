% 6.4.6 两正态总体方差比的置信区间 · 仿真数据
clear; close all; rng(6406, 'twister');
b=@(p,u,v) betaincinv(p,u/2,v/2); F=@(p,u,v) v./u.*b(p,u,v)./(1-b(p,u,v));
A=2.25./F([.975 .025],9,11); B=(1/2.25)./F([.975 .025],11,9);
assert(max(abs(A.*fliplr(B)-1))<1e-9);
assert(max(abs(A-[.627108 8.802168]))<1e-5);
disp('Check passed');
