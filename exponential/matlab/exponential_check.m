s=0:.25:2; t=.5; S=@(x) exp(-2*x);
v=S(s+t)./S(s); limit=log(20)/2; disp([v' repmat(S(t),numel(v),1)])
assert(max(abs(v-S(t)))<1e-12 && abs(S(limit)-.05)<1e-12)
