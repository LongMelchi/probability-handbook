% 6.1.5 用矩估计拟合测量误差 · 固定种子的仿真数据
rng(6105,'twister'); N=30000;
n=5; x=3+2*randn(N,n); M=mean(x,2);
v=var(x,1,2); u=var(x,0,2);
assert(max(abs(v-mean((x-M).^2,2)))<1e-10);
assert(abs(mean(v)-3.2)<.08 && abs(mean(u)-4)<.1);
disp([mean(v),mean(u)]);
