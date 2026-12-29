% 离散反例与连续反例
P=[4 2 0;1 5 2;0 2 4]/20; Q=sum(P,2)*sum(P,1);
assert(max(abs(sum(P,1)-sum(Q,1)))<1e-12)
assert(max(abs(sum(P,2)-sum(Q,2)))<1e-12)
assert(abs(P(3,3)-Q(3,3))>.1)
px=integral(@(x) x.*(4-x)/9,2,3);
py=integral(@(y) (4-y).^2/18,2,4);
both=integral(@(x) x.*max(0,4-x-2)/9,2,3);
disp([both px*py]); assert(both==0 && abs(px*py-44/729)<1e-9)
