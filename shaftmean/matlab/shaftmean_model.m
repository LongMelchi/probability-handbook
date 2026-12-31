% 5.3.1 一般总体下样本均值的性质 · 仿真直径偏差以微米计
rng(5301,'twister'); N=30000;
n=10; X=10*randn(N,n); M=mean(X,2);
figure; histogram(X(:,1),'Normalization','pdf'); hold on
histogram(M,'Normalization','pdf'); legend('One shaft','Batch mean');
disp([std(X(:,1)),std(M),10/sqrt(n)]);
