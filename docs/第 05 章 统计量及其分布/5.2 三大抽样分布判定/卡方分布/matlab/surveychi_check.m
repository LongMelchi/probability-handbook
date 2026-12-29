% 5.2.2 卡方分布 · 独立仿真，使用 MATLAB 基础函数
rng(5202,'twister'); N=50000;
e=randn(N,5); u=sum(e(:,1:2).^2,2); v=sum(e(:,3:5).^2,2);
s=u+v;
assert(max(abs(s-sum(e.^2,2)))<1e-10);
assert(abs(gammainc(2,1)-(1-exp(-2)))<1e-12);
disp([mean(s),var(s,1),sqrt(-2*log(.05))]);
