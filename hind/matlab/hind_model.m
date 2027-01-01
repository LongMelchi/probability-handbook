% 7.1.6 两独立样本均值差检验 · 仿真数据
clear; close all; rng(7106, 'twister');
p2=@(x,v) betainc(v./(v+x.^2),v/2,.5); tc=@(df) sqrt(df*(1/betaincinv(.05,df/2,.5)-1));
sp2=(9*16+11*36)/20; se=sqrt(sp2*(1/10+1/12));
V=4/se; p=p2(V,20); ci=4+[-1 1]*tc(20)*se;
disp([sp2 se V p ci]); disp(erfc(4/sqrt(2*4.6)));
errorbar(1,4,tc(20)*se,'.'); ylabel('Temperature difference');
