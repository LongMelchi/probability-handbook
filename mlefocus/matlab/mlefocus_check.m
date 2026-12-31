% 6.2.1 似然函数 · 仿真数据
clear; close all; rng(6201, 'twister');
p=0:.001:1; L=p.^8.*(1-p).^2;
[~,i]=max(L); [~,j]=max(nchoosek(10,8)*L);
assert(i==j && abs(p(i)-.8)<1e-10);
ratio=L(801)/L(601);
assert(abs(ratio-2.49718)<.001); disp(ratio);
disp('Check passed');
