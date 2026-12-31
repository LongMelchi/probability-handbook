% 6.3.5 重复抽样比较估计量 · 仿真数据
clear; close all; rng(6305, 'twister');
n=5; B=10000; X=4+randn(n,B); Q=sum((X-mean(X,1)).^2,1);
d=[n-1;n;n+1]; T=Q./d;
bias=mean(T,2)-1; V=var(T,1,2); R=mean((T-1).^2,2);
theory=2*(n-1)./d.^2+((n-1)./d-1).^2;
disp([d,bias,V,R,theory]); assert(max(abs(bias.^2+V-R))<1e-10);
bar([R theory]); legend('Simulation','Theory'); ylabel('MSE');
