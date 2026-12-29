for k=1:5
    x=10*k*[-1 0 1]; q=1/(2*k^2); p=[q 1-2*q q];
    tail=sum(p(abs(x)>=10*k)); disp([k sum(x.^2.*p) tail])
    assert(abs(sum(x.^2.*p)-100)<1e-10 && abs(tail-1/k^2)<1e-12)
end
