for h=[5 5;2 8]'
    w=h/sum(h); m=sum(w.*h)/2;
    v=sum(w.*h.^2)/3-m^2;
    disp([mean(h)/2 m v sqrt(v/30)])
    assert(abs(m-sum(h.^2)/(2*sum(h)))<1e-12)
end
assert(abs(m-3.4)<1e-12 && abs(v-(52/3-3.4^2))<1e-12)
