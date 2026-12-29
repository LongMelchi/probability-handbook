e=.5; delta=.05; n=[61 62 319 320];
p=erfc(e*sqrt(n/8)); bound=4./(n*e^2);
disp([n;p;bound])
assert(p(1)>delta && p(2)<=delta)
assert(bound(3)>delta && bound(4)<=delta)
