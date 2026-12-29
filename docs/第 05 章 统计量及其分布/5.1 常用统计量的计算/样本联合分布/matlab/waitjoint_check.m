x=1:5; f=@(t) double(all(x>=0 & x<=t))/t^numel(x);
assert(f(4)==0 && abs(f(6)-1/7776)<1e-15)
assert(abs((2/6)^5-1/243)<1e-14)
disp([f(4) f(6) (2/6).^[5 3 1]])
