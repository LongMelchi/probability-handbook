% 6.4.8 测量精度、样本量与覆盖率 · 仿真数据
clear; close all; rng(6408, 'twister');
z=sqrt(2)*erfinv(.95);
s=2; d=.5; n=ceil((z*s/d)^2); h=z*s/sqrt(n);
disp([n h n*3 n*2]); m=mean(100+s*randn(n,10000),1);
disp(mean(abs(m-100)<=h));
k=1:250; plot(k,z*s./sqrt(k)); xlabel('Sample size'); ylabel('Half width (mm)');
