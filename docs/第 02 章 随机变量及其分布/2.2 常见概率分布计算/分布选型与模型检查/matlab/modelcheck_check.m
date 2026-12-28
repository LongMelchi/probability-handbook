rng(42,'twister'); n=100000;
locked=5*ones(n,1); observed=.2-log(1-rand(n,1))/2;
clipped=max(-.5,min(.5,.5*randn(n,1)));
disp([histcounts(locked,0:2:10)/n mean(observed<.2) mean(abs(clipped)==.5)])
assert(all(locked==5) && all(observed>=.2) && abs(mean(abs(clipped)==.5)-.31731)<.01)
