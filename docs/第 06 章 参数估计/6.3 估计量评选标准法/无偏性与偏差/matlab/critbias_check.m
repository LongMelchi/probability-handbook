% 6.3.1 无偏性与偏差 · 仿真数据
clear; close all; rng(6301, 'twister');
n=5; B=10000;
for t=[20 30]
    M=t*max(rand(n,B),[],1);
    assert(abs(mean(M)/t-n/(n+1))<.015);
    assert(abs(mean(M.^2)/t^2-n/(n+2))<.015);
    disp([t mean(M+5-t) mean((n+1)*M/n-t)]);
end
disp('Check passed');
