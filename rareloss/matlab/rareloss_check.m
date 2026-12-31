q=gammainc(2,5,'lower');
assert(abs(q-.05265301734)<1e-10)
for n=[20 100 1000]
    p=2/n;
    disp([n (1-p)^n exp(-2) betainc(p,5,n-4) betainc(.02,5,n-4)])
end
assert(abs(betainc(.002,5,996)-q)<.0002)
