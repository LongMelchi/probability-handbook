% 6.1.1 参数、估计量与估计值 · 固定种子的仿真数据
rng(6101,'twister'); N=30000;
B=5; s=.1; n=5; X=B+s*randn(N,n);
M=mean(X,2); figure; histogram(M,'Normalization','pdf'); hold on
x=4.8:.001:5.2; e=s/sqrt(n);
plot(x,exp(-.5*((x-B)/e).^2)/(sqrt(2*pi)*e),'LineWidth',2);
xlabel('Mean (V)'); disp([B,mean(M),std(M),e]);
