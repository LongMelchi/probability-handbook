% 5.3.7 两个正态总体的均值差与合并方差 · 仿真直径偏差以微米计
rng(5307,'twister'); N=30000;
m=5; n=11; X=10*randn(N,m); Y=6+10*randn(N,n);
P=((m-1)*var(X,0,2)+(n-1)*var(Y,0,2))/(m+n-2);
D=mean(X,2)-mean(Y,2)+6;
T=D./sqrt(P*(1/m+1/n)); k=m+n-2;
assert(abs(mean(P)-100)<2);
assert(abs(mean(abs(T)>2)-betainc(k/(k+4),k/2,.5))<.015);
disp([mean(P),mean(T)]);
