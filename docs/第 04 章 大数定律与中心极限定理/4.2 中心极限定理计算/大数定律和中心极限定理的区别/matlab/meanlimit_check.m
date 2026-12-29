for n=[16 100 400]
    a=gammainc(1.25*n,n,'upper');
    b=gammainc(n+sqrt(n),n,'upper');
    disp([n a b erfc(1/sqrt(2))/2])
    if n==16, assert(abs(a-b)<1e-12); end
    if n==100, assert(a<.01 && b>.15); end
end
