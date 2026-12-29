% Midpoints of equal-length cells avoid an endpoint convention
n=12000; time=20+40*((1:n)-.5)/n; distance=.15*time;
displayed=min(distance,7); p=[mean(displayed<7) mean(displayed==7) mean(displayed<=7)];
disp(p); assert(max(abs(p-[2/3 1/3 1]))<1e-12)
figure; histogram(displayed,'BinEdges',3:.1:7,'Normalization','probability'); xlabel('Display (m)')
