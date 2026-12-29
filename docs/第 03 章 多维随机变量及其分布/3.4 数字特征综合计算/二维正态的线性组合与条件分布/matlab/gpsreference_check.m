for r=[-.9 0 .8 .9]
    k=1.5*r; S=[4 6*r;6*r 9]; w=[-k;1];
    v=w.'*S*w; disp([r 2*k v])
    assert(abs(v-9*(1-r^2))<1e-10)
    assert(abs([1 0]*S*w)<1e-10)
end
