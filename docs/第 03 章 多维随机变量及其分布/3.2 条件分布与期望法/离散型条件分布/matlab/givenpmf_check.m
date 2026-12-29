N=[6 2 0;2 8 2;0 4 8];
% 比较 P(Y=10|X=10) 和反向概率
col=N./sum(N,1); row=N./sum(N,2);
assert(all(abs(sum(col,1)-1)<1e-12))
assert(all(abs(sum(row,2)-1)<1e-12))
disp([col(2,2),row(2,2)])
assert(abs(col(2,2)-4/7)<1e-12 && abs(row(2,2)-2/3)<1e-12)
assert(col(3,1)==0)
