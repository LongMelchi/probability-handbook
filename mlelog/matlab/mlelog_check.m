% 6.2.2 对数似然与极大值判定 · 仿真数据
clear; close all; rng(6202, 'twister');
s=@(p) 500./p-9500./(1-p);
assert(s(.04)>0 && abs(s(.05))<1e-9 && s(.06)<0);
p=0:.001:.05;
[~,i]=max(p.^10.*(1-p).^90); assert(i==numel(p));
disp('Check passed');
