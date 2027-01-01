% 6.4.5 两总体均值差的置信区间 · 仿真数据
clear; close all; rng(6405, 'twister');
z=sqrt(2)*erfinv(.95); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
d=4; m=10; n=12; a=16/m; b=36/n;
df=(a+b)^2/(a^2/(m-1)+b^2/(n-1));
sp2=((m-1)*16+(n-1)*36)/(m+n-2);
h=[z*sqrt(a+b),tc(m+n-2)*sqrt(sp2*(1/m+1/n)),tc(df)*sqrt(a+b)];
disp(df); disp([d-h;d+h]); errorbar(1:3,d*ones(1,3),h,'.'); ylabel('Old - new (ms)');
