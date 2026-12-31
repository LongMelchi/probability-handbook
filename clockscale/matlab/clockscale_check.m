for n=[12 48]
    a=sqrt(3*n); b=sqrt(3/n);
    assert(abs(12/a-(12/n)/b)<1e-12)
    disp([n a b 12/a])
end
