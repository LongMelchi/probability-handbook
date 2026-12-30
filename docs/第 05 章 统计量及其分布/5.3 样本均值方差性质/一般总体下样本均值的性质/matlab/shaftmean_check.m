% 5.3.1 一般总体下样本均值的性质 · 仿真直径偏差以微米计
rng(5301,'twister'); N=30000;
X=10*randn(N,100);
for n=[10 100]
    M=mean(X(:,1:n),2);
    assert(abs(std(M)/(10/sqrt(n))-1)<.04);
    disp([n,mean(M),std(M),mean(abs(X(:,1))<=30)]);
end
