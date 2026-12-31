% 6.4.4 正态总体方差与标准差区间 · 仿真数据
clear; close all; rng(6404, 'twister');
q=@(p,d) 2*gammaincinv(p,d/2);
bounds=36./q([.975 .025],9);
assert(max(abs(gammainc(18./bounds,9/2)-[.975 .025]))<1e-8);
assert(all(abs(bounds-[1.89247 13.33141])<1e-5));
assert(isequal(bounds>=4,sqrt(bounds)>=2));
disp('Check passed');
