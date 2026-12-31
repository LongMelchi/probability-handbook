% 7.1.7 双侧检验与置信区间的关系 · 仿真数据
clear; close all; rng(7107, 'twister');
p2=@(x,v) betainc(v./(v+x.^2),v/2,.5); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
assert(abs(p2(.1*sqrt(8)/.12,7)-.05056229)<1e-7);
for se=[4 3]
    c=sqrt(19*(1/betaincinv(.1,19/2,.5)-1));
    p=[p2(14/se,19) p2(6/se,19)]/2;
    assert(all(p<=.05)==(4+c*se<=10 && 4-c*se>=-10));
    disp(p);
end
disp('Check passed');
