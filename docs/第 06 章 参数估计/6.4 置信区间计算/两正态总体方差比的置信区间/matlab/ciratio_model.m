% 6.4.6 两正态总体方差比的置信区间 · 仿真数据
clear; close all; rng(6406, 'twister');
b=@(p,u,v) betaincinv(p,u/2,v/2); F=@(p,u,v) v./u.*b(p,u,v)./(1-b(p,u,v));
R=2.25; I=R./F([.975 .025],9,11); disp(I); disp(sqrt(I));
X=1.5*randn(10,10000); Y=randn(12,10000);
r=var(X,0,1)./var(Y,0,1);
disp(mean(r/F(.975,9,11)<=R & R<=r/F(.025,9,11)));
histogram(r); xlabel('Variance ratio');
