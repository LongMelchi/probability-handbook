rate=2; r=3; f=@(t) rate^r*t.^(r-1).*exp(-rate*t)/factorial(r-1);
v=integral(f,0,2); disp([v 1-13*exp(-4)])
assert(abs(v-(1-13*exp(-4)))<1e-10)
figure; t=0:.01:5; plot(t,f(t)); xlabel('Arrival time (s)'); ylabel('Density')
