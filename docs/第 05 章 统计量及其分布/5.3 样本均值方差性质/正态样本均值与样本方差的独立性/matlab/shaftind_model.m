% 5.3.4 正态样本均值与样本方差的独立性 · 仿真直径偏差以微米计
rng(5304,'twister'); N=30000;
n=2; Z=randn(N,n);
groups={Z,sqrt(12)*(rand(N,n)-.5),-log(rand(N,n))-1,.9*sign(randn(N,n))+sqrt(.19)*Z};
figure;
for j=1:4
    X=10*groups{j}; M=mean(X,2); V=var(X,0,2);
    subplot(2,2,j); scatter(M(1:1000),V(1:1000),4,'filled');
    xlabel('Mean'); ylabel('Variance'); disp(corrcoef(M,V));
end
