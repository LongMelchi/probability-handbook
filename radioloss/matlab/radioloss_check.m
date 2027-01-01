% 7.3.2 单总体比例检验 · 仿真数据
clear; close all; rng(7302, 'twister');
n=10000; p=0.0001; k=3;
right=betainc(p,k,n-k+1);
next=betainc(p,k+1,n-k);
mass=nchoosek(n,k)*p^k*(1-p)^(n-k);
assert(abs(right-next-mass)<1e-10);
assert(abs(right-0.08029220)<1e-7);
assert(abs(gammainc(1,3)-0.08030140)<1e-7);
assert(abs(betainc(0.01,130,9871)-0.00217509)<1e-7);
disp('Check passed');
