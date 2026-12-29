% 5.2.3 t 分布 · 独立仿真，使用 MATLAB 基础函数
rng(5203,'twister'); N=50000;
for n=[1 3 10 60]
    p=betainc(n/(n+4),n/2,.5);
    assert(p>erfc(sqrt(2)));
    fprintf('df %d  two-sided %.6f\n',n,p);
end
assert(abs(betainc(.5,.5,.5)-.5)<1e-12);
