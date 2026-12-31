% 5.3.2 样本方差的期望与自由度修正 · 仿真直径偏差以微米计
rng(5302,'twister'); N=30000;
n=5; X=10*randn(N,n); A=var(X,1,2); B=var(X,0,2);
figure; plot(cumsum([A B])./(1:N)'); yline(100);
legend('Divide by n','Divide by n-1','Population'); disp(mean([A B]));
