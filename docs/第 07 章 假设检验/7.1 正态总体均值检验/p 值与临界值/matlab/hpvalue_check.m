% 7.1.3 p 值与临界值 · 仿真数据
clear; close all; rng(7103, 'twister');
Phi=@(x) erfc(-x/sqrt(2))/2; za=@(p) sqrt(2)*erfinv(2*p-1);
m=20; a=.05; f=1-(1-a)^m;
assert(abs(f-.64151408)<1e-7 && 1-(1-a/m)^m<=a);
p=2*Phi(-.2*sqrt([10 30 100 500])); disp(p);
assert(all(diff(p)<0) && p(3)<.05);
disp('Check passed');
