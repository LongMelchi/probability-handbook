for n=[2 10 20 100 1000]
    k=n+1:2*n;
    p=1-prod(1-1./k); q=1/(n+1);
    disp([n p q]); assert(abs(p-.5)<1e-10)
end
