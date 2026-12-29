for n=[1 2 39 100 200]
    v=ones(1,n); v(2:2:end)=9;
    a=sum(v)/n^2;
    assert(abs(a-(ceil(n/2)+9*floor(n/2))/n^2)<1e-10)
    assert(a<=9/n+1e-12)
    disp([n a a+1])
end
