n=100; p=.1; mu=n*p; sd=sqrt(n*p*(1-p));
k=0:25; mass=exp(gammaln(n+1)-gammaln(k+1)-gammaln(n-k+1)+k*log(p)+(n-k)*log1p(-p));
figure; bar(k,mass,1); hold on
x=0:.02:25; plot(x,exp(-.5*((x-mu)/sd).^2)/(sd*sqrt(2*pi)))
xline(14.5); xline(15.5); xlabel('Lost packets')
