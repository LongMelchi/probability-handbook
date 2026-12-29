% 解析积分和独立随机流的仿真交叉核对
p=arrayfun(@(a) integral(@(x) (4-x)/8,a,a+1),0:3);
assert(max(abs(p-[7 5 3 1]/16))<1e-10)
rng(31,'twister'); Z=4*rand(100000,2);
mask=sum(Z,2)>4; Z(mask,:)=4-Z(mask,[2 1]);
freq=histcounts(Z(:,1),0:4,'Normalization','probability');
disp([p;freq]); assert(max(abs(freq-p))<.01)
