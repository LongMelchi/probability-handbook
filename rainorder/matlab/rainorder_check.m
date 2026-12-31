x=[0 2 6 2 2 0]; [y,k]=sort(x);
assert(median(y)==2 && y(end)==6 && k(end)==3)
F=.7; n=3; p=[F^n 1-(1-F)^n 1-F^n 1-F];
assert(max(abs(p-[.343 .973 .657 .3]))<1e-12)
disp([y;k]); disp(p)
