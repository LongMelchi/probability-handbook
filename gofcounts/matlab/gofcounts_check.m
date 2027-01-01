% 7.4.1 分类计数与期望频数 · 仿真数据
clear; close all; rng(7401, 'twister');
O=[970 10 20]; p=[.97 .02 .01]; E=sum(O)*p;
assert(isequal(E,[970 20 10]));
assert(abs(sum(O-E))<1e-10);
assert(abs(sum(125*p)-125)<1e-12);
assert(all(abs(125*p-[121.25 2.5 1.25])<1e-10));
disp('Check passed');
