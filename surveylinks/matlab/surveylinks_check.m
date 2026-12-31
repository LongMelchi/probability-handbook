% 5.2.5 三大抽样分布的联系 · 独立仿真，使用 MATLAB 基础函数
rng(5205,'twister'); N=50000;
n=6; z=randn(N,1); v=sum(randn(N,n).^2,2);
t=z./sqrt(v/n); f=z.^2./(v/n);
assert(max(abs(t.^2-f))<1e-9);
assert(isequal(abs(t)>2,f>4));
p=betainc(n/(n+4),n/2,.5);
assert(abs(p+betainc(4/(4+n),.5,n/2)-1)<1e-12);
disp([p,mean(f>4)]);
