% 保守保证与已知正态时的精确概率
e=.5; delta=.05; v=4; n=1:400;
bound=min(1,v./(n*e^2));
p=erfc(e*sqrt(n/(2*v)));
disp([find(bound<=delta,1) find(p<=delta,1)])
figure; plot(n,bound,n,p); yline(delta)
legend('Chebyshev','Gaussian','Risk'); xlabel('Samples')
