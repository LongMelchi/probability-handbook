n=[5 10 20 50 100 200]; p=2./n; exact=(1-p).^n;
approx=exp(-2); err=abs(exact-approx); disp([n' p' exact' err'])
assert(all(diff(err)<0))
figure; semilogx(n,exact,'o-',n,approx*ones(size(n)),'--'); legend('Binomial','Poisson')
