% 6.3.5 重复抽样比较估计量 · 仿真数据
clear; close all; rng(6305, 'twister');
for n=[5 30]
    d=n-1:n+8; risk=2*(n-1)./d.^2+((n-1)./d-1).^2;
    [best,i]=min(risk); assert(d(i)==n+1 && abs(best-2/(n+1))<1e-10);
    known=2*n./d.^2+(n./d-1).^2;
    [~,j]=min(known); assert(d(j)==n+2);
end
disp('Check passed');
