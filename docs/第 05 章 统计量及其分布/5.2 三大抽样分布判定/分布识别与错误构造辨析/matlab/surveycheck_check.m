% 5.2.6 分布识别与错误构造辨析 · 独立仿真，使用 MATLAB 基础函数
rng(5206,'twister'); N=50000;
% 分子混入分母与遗漏归一化
n=3; z=randn(N,1); w=sum(randn(N,n-1).^2,2);
bad=z./sqrt((z.^2+w)/n);
assert(all(abs(bad)<=sqrt(n)+1e-12));
m=4; n=8; u=sum(randn(N,m).^2,2); v=sum(randn(N,n).^2,2);
f=(u/m)./(v/n);
assert(max(abs(u./v-(m/n)*f))<1e-10);
disp([max(abs(bad)),mean(u./v>1),mean(f>1)]);
