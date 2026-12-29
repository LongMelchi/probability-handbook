edges=2000:1000:6000; periods=60000./edges;
fromTime=-diff(periods)/20; f=@(r)3000./r.^2;
fromSpeed=arrayfun(@(a,b)integral(f,a,b),edges(1:end-1),edges(2:end));
disp([fromTime' fromSpeed']); assert(max(abs(fromTime-fromSpeed))<1e-10)
assert(abs(fromTime(1)-.5)<1e-10 && abs(fromTime(4)-.1)<1e-10)
