% 7.4.4 单位时间故障次数的泊松拟合 · 仿真数据
clear; close all; rng(7404, 'twister');
records=[151 144 73 25 7;200 100 55 25 20]; target=[.98644627 .92295791];
for j=1:2
    o=records(j,:);
    score=@(l) sum(o(1:4).*((0:3)/l-1))+o(5)*exp(-l)*l^3/6/gammainc(l,4);
    l=fzero(score,[.1,3]); assert(abs(l-target(j))<1e-7);
    p=exp(-l)*l.^(0:3)./factorial(0:3); e=400*[p 1-sum(p)];
    assert(min(e)>5 && (sum((o-e).^2./e)>7.815)==(j==2));
end
disp('Check passed');
