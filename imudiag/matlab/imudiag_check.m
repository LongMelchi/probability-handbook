% 7.2.4 传感器稳定性检验 · 仿真数据
clear; close all; rng(7204, 'twister');
expected=[27,33]; alphas=[0.05,0.025];
for j=1:2
    df=expected(j)+[-2,-1];
    cut=2*gammaincinv(1-alphas(j),df/2);
    p=gammainc(cut/(2*1.5^2),df/2,'upper');
    assert(p(1)<0.9 && p(2)>=0.9);
end
t=sqrt(10); pt=betainc(9/(9+t^2),4.5,0.5);
pv=gammainc(17.64/2,4.5,'upper');
assert(pt<0.025 && pv>0.025);
endpoint=sum(0.2+randn(400,5000))*0.01;
assert(abs(mean(endpoint)-0.8)<0.02 && abs(std(endpoint)-0.2)<0.02);
disp('Check passed');
