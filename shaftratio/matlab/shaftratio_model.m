% 5.3.8 两个正态总体的方差比 · 仿真直径偏差以微米计
rng(5308,'twister'); N=30000;
m=6; n=10; A=15*randn(N,m); B=10*randn(N,n);
R=var(A,0,2)./var(B,0,2); F=R/(15/10)^2;
figure; histogram(R,0:.15:8); hold on; histogram(F,0:.15:8);
legend('Raw ratio','F'); disp([mean(R>1),mean(F>1)]);
