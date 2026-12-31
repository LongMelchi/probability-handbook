% 5.3.5 正态总体样本方差的分布 · 仿真直径偏差以微米计
rng(5305,'twister'); N=30000;
n=10; X=10*randn(N,n); V=var(X,0,2);
bounds=200*gammaincinv([.05 .95],(n-1)/2)/(n-1);
figure; histogram(V); xline(bounds); xlabel('Sample variance');
disp([bounds,mean(V>=bounds(1)&V<=bounds(2))]);
