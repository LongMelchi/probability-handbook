for t=[10 18 30 40]
    p=9.9/t; values=[0 t]; mass=[1-p p];
    m=sum(values.*mass); disp([t m p])
    assert(abs(m-9.9)<1e-12 && abs(sum(mass(values>=t))-m/t)<1e-12)
end
assert(abs(100/30^2-1/9)<1e-12)
