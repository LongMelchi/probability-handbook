% 直接按 32 条仿真记录的频数求均方误差
N=[6 2 0;2 8 2;0 4 8]; Y=(9:11)';
mu=Y.'*sum(N,2)/sum(N,'all'); m=Y.'*(N./sum(N,1));
loss=@(a) sum(N.*(Y-a).^2,'all')/sum(N,'all');
risk=[loss(mu) loss(9:11) loss(m)]; disp(risk)
assert(max(abs(risk-[39/64 10/32 617/2240]))<1e-10)
disp(1-risk(3)/risk(1))
