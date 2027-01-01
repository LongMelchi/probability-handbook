% 7.3.4 检验功效与样本量 · 仿真数据
clear; close all; rng(7304, 'twister');
a=0.02; expected=[327476,79809];
for i=1:2
    b=a-i/1000; c=(a+b)/2; n=expected(i);
    v0=sqrt(2*c*(1-c)); v1=sqrt(a*(1-a)+b*(1-b));
    cut=sqrt(2)*erfcinv(0.1)*v0;
    power=@(m) erfc((cut-sqrt(m)*(a-b))/(sqrt(2)*v1))/2;
    assert(power(n-1)<0.9 && power(n)>=0.9);
    if i==1, assert(abs(power(10000)-0.12850619)<1e-7); end
end
disp('Check passed');
