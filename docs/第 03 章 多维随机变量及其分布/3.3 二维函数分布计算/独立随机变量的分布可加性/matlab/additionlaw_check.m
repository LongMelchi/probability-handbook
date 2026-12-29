k=0:12; p=@(a) exp(-a)*a.^k./factorial(k);
v=conv(p(2),p(3)); assert(max(abs(v(1:13)-p(5)))<1e-10)
b=@(q) [(1-q)^2 2*q*(1-q) q^2];
same=conv(b(.5),b(.5)); mixed=conv(b(.2),b(.8));
disp([same;mixed])
assert(abs(mixed(3)-.5136)<1e-10 && abs(same(3)-.375)<1e-10)
