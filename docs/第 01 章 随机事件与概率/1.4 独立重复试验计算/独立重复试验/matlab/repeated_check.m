% Enumerate all five-bit outcomes and compare an all-or-none outage.
n=5; p=.8; bits=dec2bin(0:2^n-1,n)-'0'; k=sum(bits,2);
weight=p.^k.*(1-p).^(n-k); disp([sum(k==4) sum(weight(k==4))])
assert(nnz(k==4)==5 && abs(sum(weight(k==4))-.4096)<1e-12)
m=1:10; figure; plot(m,1-(1-p).^m,m,p*ones(size(m)),'--')
legend('Independent','Shared outage'); xlabel('Attempts')
