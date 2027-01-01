% 7.4.3 分组、参数估计与自由度 · 仿真数据
clear; close all; rng(7403, 'twister');
O=[151 144 73 25 5 1 1];
for k=3:6
    p=exp(-1)./factorial(0:k-1);
    E=400*[p 1-sum(p)]; counts=[O(1:k) sum(O(k+1:end))];
    assert(sum(counts)==400 && abs(sum(E)-400)<1e-10);
    assert((min(E)>=5)==(k<=4));
    if k==4, assert(counts(end)==7); end
end
disp('Check passed');
