% 6.3.2 有效性与相对效率 · 仿真数据
clear; close all; rng(6302, 'twister');
C=1.6; w=(4-C)/(5-2*C);
V=@(a) a.^2+4*(1-a).^2+2*a.*(1-a)*C;
assert(abs(w-4/3)<1e-10 && V(w)<V(1));
gridW=0:.001:1; assert(min(V(gridW))==V(1));
Z=randn(2,10000); Y=2*(.8*Z(1,:)+.6*Z(2,:));
assert(abs(var(w*Z(1,:)+(1-w)*Y,1)-V(w))<.04);
disp('Check passed');
