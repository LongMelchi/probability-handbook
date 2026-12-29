% 两个标准正态边缘，随机反号后不独立
rng(31,'twister'); X=randn(100000,1);
S=2*(rand(size(X))>.5)-1; Y=S.*X;
p=erf(1/sqrt(2)); R=corrcoef(X,Y);
both=mean(abs(X)<=1 & abs(Y)<=1);
disp([R(1,2) both p p^2])
assert(abs(R(1,2))<.02 && abs(both-p)<.01 && both-p^2>.2)
