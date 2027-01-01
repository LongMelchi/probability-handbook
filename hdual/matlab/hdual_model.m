% 7.1.7 双侧检验与置信区间的关系 · 仿真数据
clear; close all; rng(7107, 'twister');
p2=@(x,v) betainc(v./(v+x.^2),v/2,.5); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
x=9.95:.001:10.25; se=.12/sqrt(8); p=p2((10.1-x)/se,7);
ci=10.1+[-1 1]*tc(7)*se; disp(ci);
assert(isequal(p<.05,x<ci(1) | x>ci(2)));
plot(x,p,x,.05*ones(size(x)),'--'); xlabel('Candidate diameter'); ylabel('Two-sided p');
