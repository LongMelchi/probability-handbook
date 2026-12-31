% 6.4.4 正态总体方差与标准差区间 · 仿真数据
clear; close all; rng(6404, 'twister');
q=@(p,d) 2*gammaincinv(p,d/2);
v=36./q([.975 .025],9); disp(v); disp(sqrt(v));
x=2*randn(10,10000); ss=9*var(x,0,1);
ci=[ss/q(.975,9);ss/q(.025,9)];
disp(mean(ci(1,:)<=4 & ci(2,:)>=4));
histogram(ci(2,:)-ci(1,:)); xlabel('Variance interval width');
