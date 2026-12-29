for x=[1 2 3 4 5]
    h=6-x; f=@(y) ones(size(y))/h;
    assert(abs(integral(f,0,h)-1)<1e-10)
    t=3; tail=max(0,h-t)/h;
    disp([x tail])
    if x==2, assert(abs(tail-1/4)<1e-10), end
end
