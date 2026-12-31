% 6.4.9 大样本均值与比例区间 · 仿真数据
clear; close all; rng(6409, 'twister');
z=sqrt(2)*erfinv(.95);
n=100; disp([z^2/(n+z^2),1-.025^(1/n),1-.05^(1/n)]);
x=[12 13 13 14 14 14 15 15 16 17 20 44];
m=sort(mean(x(randi(numel(x),numel(x),2000)),1));
disp(interp1(1:2000,m,1+1999*[.025 .975]));
histogram(m); xlabel('Bootstrap mean (ms)');
