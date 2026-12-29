% Round trip time in ns. Distances in m.
FT=@(t)min(1,max(0,(t-20)/40)); FD=@(x)FT(2*x/.30);
x=[2 3 6 7 9 10]; disp([x' FD(x)'])
assert(max(abs(FD(x)-[0 0 .5 2/3 1 1]))<1e-10)
figure; x=0:.01:12; plot(x,FD(x)); xlabel('Distance (m)'); ylabel('CDF')
