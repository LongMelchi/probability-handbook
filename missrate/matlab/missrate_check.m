rng(41,'twister'); p=.1; n=200;
single=mean(rand(20000,n)<p,2);
block=mean(rand(20000,n/10)<p,2);
v=var([single block],1);
ref=p*(1-p)/n*[1 10]; disp([v;ref])
assert(max(abs(v./ref-1))<.06)
