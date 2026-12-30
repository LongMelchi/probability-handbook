% 6.1.1 参数、估计量与估计值 · 固定种子的仿真数据
rng(6101,'twister'); N=30000;
x=[5.12 4.89 5.03 4.96 5.08];
assert(abs(mean(x)-5.016)<1e-12);
disp(cumsum(x)./(1:5));
for n=[5 20]
    M=5+.1*mean(randn(N,n),2);
    assert(abs(std(M)*sqrt(n)/.1-1)<.03);
    disp([n,mean(M),std(M)]);
end
