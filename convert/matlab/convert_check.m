% T in ms. F(t) = t^2/16 on [0,4].
F=@(t) (min(4,max(0,t))/4).^2;
f=@(t)t/8; h=[1 .5 .1 .01]; t=2;
slope=(F(t+h)-F(t))./h; disp([h' slope'])
assert(abs(integral(f,0,2)-F(2))<1e-12 && abs(slope(end)-.250625)<1e-10)
x=linspace(0,4,101); figure; plot(x,F(x),x,f(x)); legend('CDF','Density'); xlabel('ms')
