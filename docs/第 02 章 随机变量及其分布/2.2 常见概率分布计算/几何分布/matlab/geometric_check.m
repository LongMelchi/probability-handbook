q=.4; m=0:6; n=3;
conditional=1-q.^(m+n)./q.^m; disp([m' conditional'])
assert(max(abs(conditional-.936))<1e-12)
assert(q^5>.01 && q^6<=.01)
