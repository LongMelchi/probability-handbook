% 6.4.7 单侧置信限 · 仿真数据
clear; close all; rng(6407, 'twister');
q=@(p,d) 2*gammaincinv(p,d/2);
u=sqrt(36./q([.05 .025],9));
assert(abs(u(1)-3.290395)<1e-5 && u(1)<u(2));
assert(max(abs(gammainc(18./u.^2,4.5)-[.05 .025]))<1e-9);
disp('Check passed');
