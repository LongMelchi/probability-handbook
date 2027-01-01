% 7.4.2 Pearson 卡方拟合优度检验 · 仿真数据
clear; close all; rng(7402, 'twister');
q=sum(([970 10 20]-[970 20 10]).^2./[970 20 10]);
assert(abs(q-15)<1e-12);
assert(abs(gammainc(q/2,1,'upper')-exp(-7.5))<1e-12);
assert(abs(2*gammaincinv(.95,1)-5.99146455)<1e-7);
disp('Check passed');
