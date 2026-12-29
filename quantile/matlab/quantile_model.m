% Fixed 2 ms overhead plus an exponential wait with scale 4 ms
Q=@(u)2-4*log1p(-u); F=@(t)-expm1(-max(0,t-2)/4);
u=[.5 .8 .95 .99]; disp([u' Q(u)' F(Q(u))'])
assert(max(abs(F(Q(u))-u))<1e-12)
levels=[.5 .8 1]; values=[2 4 10]; testU=[.5 .51 .8 .81];
samples=arrayfun(@(s)values(find(levels>=s,1)),testU);
disp(samples); assert(isequal(samples,[2 4 4 10]))
figure; t=0:.01:24; plot(t,F(t)); hold on; scatter(Q(u),u,'filled'); xlabel('Latency (ms)'); ylabel('CDF')
