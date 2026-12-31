% 5.2.1 自由度与分位数 · 独立仿真，使用 MATLAB 基础函数
rng(5201,'twister'); N=50000;
n=10; H=eye(n)-ones(n)/n;
assert(rank(H)==9 && norm(H*H-H)<1e-12);
c=2*gammaincinv(.95,9/2);
assert(abs(c-16.9189776)<1e-6);
disp([rank(H),c,gammainc(c/2,9/2,'upper')]);
