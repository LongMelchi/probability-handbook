for row=[.02 5;.1 15]'
    p=row(1); k=row(2); mu=100*p;
    exact=betainc(p,k,101-k); poi=gammainc(mu,k,'lower');
    normal=erfc((k-.5-mu)/sqrt(2*mu*(1-p)))/2;
    disp([exact poi normal])
    assert((abs(poi-exact)<abs(normal-exact))==(k==5))
end
assert(betainc(.02,5,96)>.05 && betainc(.02,6,95)<.05)
