% 5.3.7 两个正态总体的均值差与合并方差 · 仿真直径偏差以微米计
rng(5307,'twister'); N=30000;
m=5; n=20; A=randn(N,m); B=10*randn(N,n); figure;
for a=[10 20]
    X=a*A; P=((m-1)*var(X,0,2)+(n-1)*var(B,0,2))/(m+n-2);
    T=(mean(X,2)-mean(B,2))./sqrt(P*(1/m+1/n));
    histogram(T,-7:.2:7); hold on; disp([a,mean(abs(T)>2)]);
end
legend('Equal variance','Unequal variance');
