% 6.4.7 单侧置信限 · 仿真数据
clear; close all; rng(6407, 'twister');
q=@(p,d) 2*gammaincinv(p,d/2);
ss=9*var(2*randn(10,10000),0,1);
up=sqrt(ss/q(.05,9)); low=sqrt(ss/q(.95,9));
p=[mean(up>=2),mean(low<=2 & up>=2)]; disp(p);
bar(p); ylabel('Coverage');
