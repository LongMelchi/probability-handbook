j=0:4; miss=prod((16-j)./(20-j)); disp([miss .8^5])
assert(abs(miss-nchoosek(16,5)/nchoosek(20,5))<1e-12)
n=18; k=max(0,n-16):min(4,n); disp(k)
assert(isequal(k,2:4))
