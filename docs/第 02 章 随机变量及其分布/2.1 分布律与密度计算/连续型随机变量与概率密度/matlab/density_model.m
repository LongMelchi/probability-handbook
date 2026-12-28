% Symmetric triangular noise, in mV
a=1; f=@(x) max(0,a-abs(x))/a^2;
x=linspace(-a,a,2001); d=.25;
mass=integral(f,-d,d,'Waypoints',0);
disp([trapz(x,f(x)) mass 1-mass])
assert(abs(mass-.4375)<1e-10 && abs(trapz(x,f(x))-1)<1e-10)
figure; plot(x,f(x)); hold on; t=linspace(-d,d,501); area(t,f(t)); xlabel('Noise (mV)'); ylabel('Density (1/mV)')
