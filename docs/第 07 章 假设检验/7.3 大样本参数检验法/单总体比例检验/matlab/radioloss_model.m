% 7.3.2 单总体比例检验 · 仿真数据
clear; close all; rng(7302, 'twister');
n=10000; p=0.0001; k=3;
s=sqrt(n*p*(1-p)); tail=@(z) erfc(z/sqrt(2))/2;
exact=betainc(p,k,n-k+1);
pois=gammainc(n*p,k,'lower');
disp('Normal, corrected, Poisson, exact');
disp([tail((k-n*p)/s),tail((k-0.5-n*p)/s),pois,exact]);
j=0:10;
mass=exp(gammaln(n+1)-gammaln(j+1)-gammaln(n-j+1)+j*log(p)+(n-j)*log1p(-p));
bar(j,mass); hold on;
t=0:0.01:10; plot(t,exp(-0.5*((t-n*p)/s).^2)/(s*sqrt(2*pi)));
xlabel('Lost packets'); ylabel('Mass / density');
