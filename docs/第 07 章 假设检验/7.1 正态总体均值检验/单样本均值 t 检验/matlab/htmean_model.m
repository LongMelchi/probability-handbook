% 7.1.5 单样本均值 t 检验 · 仿真数据
clear; close all; rng(7105, 'twister');
p2=@(x,v) betainc(v./(v+x.^2),v/2,.5); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
X=3000+24*randn(9,10000); v=(mean(X,1)-3000)./(std(X,0,1)/3);
c=sqrt(8*(1/betaincinv(.1,4,.5)-1));
rates=[mean(v>=c) mean(v>=sqrt(2)*erfinv(.9))];
disp(rates); bar(rates); ylabel('False positive rate');
