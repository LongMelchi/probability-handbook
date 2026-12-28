% Clip a triangular noise input with support [-1,1] mV.
c=.5; tail=(1-c)^2/2; inner=2*c-c^2;
disp([tail inner tail]); assert(abs(2*tail+inner-1)<1e-12)
t=linspace(-c,c,501); G=.5+t-.5*sign(t).*t.^2;
figure; plot(t,G); hold on; plot([-1 -c],[0 0],[c 1],[1 1])
scatter([-c c],[0 1-tail],35,'o'); scatter([-c c],[tail 1],35,'filled')
xlabel('Output (mV)'); ylabel('CDF')
