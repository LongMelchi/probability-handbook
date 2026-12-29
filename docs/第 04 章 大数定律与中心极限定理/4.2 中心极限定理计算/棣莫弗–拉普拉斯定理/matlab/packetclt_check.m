n=100; p=.1; k=15;
exact=betainc(p,k,n-k+1);
normal=erfc((k-n*p)/sqrt(2*n*p*(1-p)))/2;
disp([exact normal ceil(101*15/100)])
assert(abs(exact-.072572965265)<1e-10)
assert(ceil(101*15/100)==16)
