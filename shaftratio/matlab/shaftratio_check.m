% 5.3.8 两个正态总体的方差比 · 仿真直径偏差以微米计
rng(5308,'twister'); N=30000;
A=10*randn(N,5); B=10*randn(N,9);
F=var(A,0,2)./var(B,0,2);
assert(isequal(F>2,1./F<.5));
assert(max(abs(var(B+6,0,2)-var(B,0,2)))<1e-8);
p=betainc(8/(8+4*2),4,2);
assert(abs(mean(F>2)-p)<.015); disp([mean(F>2),p]);
