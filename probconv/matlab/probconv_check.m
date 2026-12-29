n=[4 16 64 144]; e=.5;
p=erfc(e*sqrt(n/8));
moving=erfc((2./sqrt(n)).*sqrt(n/8));
disp([n;p;moving])
assert(all(diff(p)<0) && max(abs(moving-erfc(1/sqrt(2))))<1e-10)
