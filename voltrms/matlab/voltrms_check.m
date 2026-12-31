% 6.1.2 单参数矩估计 · 固定种子的仿真数据
rng(6102,'twister'); N=30000;
A=2; t=2*pi*(0:7)/8; x=A*sin(t);
assert(abs(mean(x))<1e-12 && abs(mean(x.^2)-A^2/2)<1e-12);
z=A*sin(2*pi*rand(N,1));
assert(abs(mean(z.^2)-A^2/2)<.06);
disp([sqrt(2*mean(z.^2)),max(abs(z))]);
