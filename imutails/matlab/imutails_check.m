% 7.2.3 非对称分布的双侧拒绝域 · 仿真数据
clear; close all; rng(7203, 'twister');
df=9; q=17.64; a=0.05;
for w=[0.2,0.5,0.8]
    p=[a*w,1-a*(1-w)];
    cuts=2*gammaincinv(p,df/2);
    assert(max(abs(gammainc(cuts/2,df/2)-p))<1e-10);
    theta=0.01:0.01:12;
    inside=q./theta>cuts(1) & q./theta<cuts(2);
    assert(isequal(inside,theta>q/cuts(2) & theta<q/cuts(1)));
end
disp('Check passed');
