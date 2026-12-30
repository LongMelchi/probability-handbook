% 6.1.3 多参数矩估计 · 固定种子的仿真数据
rng(6103,'twister'); N=30000;
x=[1 3 1 -1]; b=mean(x); v=mean((x-b).^2);
assert(abs(mean(x.^2)-b^2-v)<1e-12);
assert(b==1 && sqrt(2*v)==2);
y=x+10; assert(var(x,1)==var(y,1));
disp([mean(x),mean(y),sqrt(2*var(y,1))]);
