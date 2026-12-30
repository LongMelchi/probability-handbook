% 5.3.6 单样本 t 统计量 · 仿真直径偏差以微米计
rng(5306,'twister'); N=30000;
n=5; X=10*randn(N,n); M=mean(X,2);
Z=M*sqrt(n)/10; T=M*sqrt(n)./std(X,0,2);
figure; histogram(Z,-6:.2:6); hold on; histogram(T,-6:.2:6);
legend('Z','T'); disp([mean(abs(Z)>2),mean(abs(T)>2)]);
