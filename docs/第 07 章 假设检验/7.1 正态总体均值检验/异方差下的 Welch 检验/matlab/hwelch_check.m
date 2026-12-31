% 7.1.9 异方差下的 Welch 检验 · 仿真数据
clear; close all; rng(7109, 'twister');
p2=@(x,v) betainc(v./(v+x.^2),v/2,.5); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
a=64/8; b=9/24; df=(a+b)^2/(a^2/7+b^2/23);
se=sqrt(a+b); A=5+[-1 1]*tc(df)*se; B=-5+[-1 1]*tc(df)*se;
assert(abs(df-7.666504)<1e-6 && abs(p2(5/se,df)-.12393965)<1e-7);
assert(abs(p2(5/se,df)-p2(-5/se,df))<1e-10 && max(abs(A+fliplr(B)))<1e-10);
disp('Check passed');
