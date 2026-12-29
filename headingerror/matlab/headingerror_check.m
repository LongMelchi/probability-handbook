a=(-2:2)'; D=1000*abs(sind(a));
parts=(a-mean(a)).*(D-mean(D));
disp([a D parts])
assert(abs(mean(parts))<1e-10)
assert(mean(D>20)==.4 && mean(D(a==2)>20)==1)
