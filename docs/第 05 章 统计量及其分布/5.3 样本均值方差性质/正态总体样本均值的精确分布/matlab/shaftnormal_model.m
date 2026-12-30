% 5.3.3 正态总体样本均值的精确分布 · 仿真直径偏差以微米计
rng(5303,'twister'); N=30000;
n=3; A=randn(N,n); B=-log(rand(N,n))-1;
Z=sqrt(n)*[mean(A,2),mean(B,2)];
figure; histogram(Z(:,1),'Normalization','pdf'); hold on
histogram(Z(:,2),'Normalization','pdf'); legend('Normal','Shifted exponential');
disp(mean(Z< -2));
