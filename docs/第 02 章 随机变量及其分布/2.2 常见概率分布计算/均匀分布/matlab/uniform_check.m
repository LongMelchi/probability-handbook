x=[2 6]; prob=[.2 .7]; width=diff(x)/diff(prob);
a=x(1)-width*prob(1); b=a+width; disp([a b])
assert(max(abs((x-a)/(b-a)-prob))<1e-12 && abs(a-.4)<1e-12)
