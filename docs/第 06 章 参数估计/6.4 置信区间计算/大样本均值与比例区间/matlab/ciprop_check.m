% 6.4.9 大样本均值与比例区间 · 仿真数据
clear; close all; rng(6409, 'twister');
assert(ceil(log(.05)/log(.99))==299);
assert(abs(betaincinv(.975,1,100)-(1-.025^.01))<1e-9);
k=3; n=100; L=betaincinv(.025,k,n-k+1); U=betaincinv(.975,k+1,n-k);
assert(abs(betainc(L,k,n-k+1)-.025)<1e-8);
assert(abs(betainc(1-U,n-k,k+1)-.025)<1e-8);
disp('Check passed');
