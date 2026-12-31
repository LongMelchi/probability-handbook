% 6.3.1 无偏性与偏差 · 仿真数据
clear; close all; rng(6301, 'twister');
n=5; B=10000; theta=20; X=theta*rand(n,B);
M=max(X,[],1); T=[M;(n+1)*M/n;2*mean(X,1)];
disp([mean(T,2),mean(T,2)-theta,var(T,1,2)]);
histogram(M,0:.5:30); hold on; histogram(T(2,:),0:.5:30); hold off;
legend('Maximum','Corrected'); xlabel('Period (s)');
