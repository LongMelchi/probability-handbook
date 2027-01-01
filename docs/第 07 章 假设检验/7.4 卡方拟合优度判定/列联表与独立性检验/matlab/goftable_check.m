% 7.4.5 列联表与独立性检验 · 仿真数据
clear; close all; rng(7405, 'twister');
O=[90 8 2;70 12 18]; E=sum(O,2)*sum(O,1)/200;
assert(isequal(sum(E,2),sum(O,2)) && isequal(sum(E),sum(O)));
assert(abs(sum(sum((O-E).^2./E))-16.1)<1e-9);
B=[O(:,1) sum(O(:,2:3),2)]; E=sum(B,2)*sum(B,1)/200;
Z=(.9-.7)/sqrt(.8*.2*(1/100+1/100));
assert(abs(sum(sum((B-E).^2./E))-Z^2)<1e-9);
disp('Check passed');
