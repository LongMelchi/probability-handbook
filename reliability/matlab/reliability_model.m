% Independent branches, then one common power source.
a=.9; b=.8; s=.95;
seriesR=a*b; parallelR=1-(1-a)*(1-b);
shared=s*parallelR; separate=1-(1-s*a)*(1-s*b);
disp([seriesR parallelR shared separate])
assert(max(abs([seriesR parallelR shared separate]-[.72 .98 .931 .9652]))<1e-12)
figure; bar([seriesR parallelR shared separate]); xticklabels({'Series','Parallel','Shared','Separate'})
