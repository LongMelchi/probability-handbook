rng(42,'twister'); w=-log(1-rand(100000,3))/2;
t=sum(w,2); disp([mean(t) mean(t<=2)])
assert(abs(mean(t)-1.5)<.02 && abs(mean(t<=2)-(1-13*exp(-4)))<.01)
