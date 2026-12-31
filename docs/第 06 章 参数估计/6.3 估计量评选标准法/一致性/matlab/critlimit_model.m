% 6.3.3 一致性 · 仿真数据
clear; close all; rng(6303, 'twister');
B=10000; X=20*rand(100,B);
M=cummax(X,1); n=1:100;
rate=mean(abs(M-20)>1,2); disp([rate([5 59]),.95.^[5;59]]);
plot(n,rate,n,.95.^n,n,mean(abs(2*X(1,:)-20)>1)*ones(size(n)));
legend('Maximum','Theory','First only'); xlabel('n'); ylabel('Error > 1 s');
