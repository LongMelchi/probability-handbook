% 12 个均匀变量之和，利用对称性求左尾
p=(4^12-12*3^12+66*2^12-220)/factorial(12);
disp([p erfc(sqrt(2))/2]); assert(abs(p-.022275583213)<1e-10)
rng(41); E=6*rand(5000,13)-3;
D=diff(E,1,2);
assert(max(abs(sum(D,2)-E(:,end)+E(:,1)))<1e-10)
disp([var(sum(D,2),1) 6])
