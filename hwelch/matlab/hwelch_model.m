% 7.1.9 异方差下的 Welch 检验 · 仿真数据
clear; close all; rng(7109, 'twister');
p2=@(x,v) betainc(v./(v+x.^2),v/2,.5); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
a=64/8; b=9/24; v=(a+b)^2/(a^2/7+b^2/23);
se=sqrt(a+b); sp=sqrt((7*64+23*9)/30*(1/8+1/24));
p=[p2(5/se,v) p2(5/sp,30)]; disp([v se p]); bar(p); ylabel('Two-sided p');
