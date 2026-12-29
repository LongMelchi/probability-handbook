% Continuous waiting time, exponential rate 2 per second
f=@(t)2*exp(-2*t); m=integral(@(t)t.*f(t),0,Inf);
v=integral(@(t)(t-m).^2.*f(t),0,Inf); disp([m v])
assert(abs(m-.5)<1e-8 && abs(v-.25)<1e-8)
% Uniform ripple and trials to first success
a=12; k=1:250; p=.25*.75.^(k-1);
z=[integral(@(x)x.^2/(2*a),-a,a) sum(k.*p) sum((k-4).^2.*p)];
disp(z); assert(max(abs(z-[48 4 12]))<1e-8)
