a=0; b=10; F=@(x) min(1,max(0,(x-a)/(b-a)));
t=[-1 3 10 12]; disp([t' F(t)'])
assert(abs(F(3)-.3)<1e-12 && F(-1)==0 && F(12)==1)
figure; x=-2:.1:14; plot(x,F(x)); xlabel('Phase (ms)'); ylabel('CDF')
