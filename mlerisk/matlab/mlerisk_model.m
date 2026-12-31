% 6.2.7 最大似然估计的不变性 · 仿真数据
clear; close all; rng(6207, 'twister');
x=[400 600 800 1200 2000]; r=numel(x)/sum(x);
t=0:10:3000; R=exp(-r*t);
plot(t,R); xlabel('Time (h)'); ylabel('R(t)');
disp([exp(-1000*r),-log(.9)/r]);
