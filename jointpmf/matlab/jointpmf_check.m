% 从总数、中间行与中间列分别补回缺失的次数
N=[4 2 0;1 NaN 2;0 2 4];
k=[20-sum(N,'all','omitnan'),8-sum(N(2,:),'omitnan'),9-sum(N(:,2),'omitnan')];
disp(k); assert(all(k==5))
N(2,2)=k(1); P=N/20;
assert(all(P>=0,'all') && abs(sum(P,'all')-1)<1e-12)
assert(abs(trace(P)-13/20)<1e-12)
