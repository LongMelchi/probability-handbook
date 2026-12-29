[H,A,B]=ndgrid([-1 1]);
for c=0:4
    L=c*H(:)+A(:); R=c*H(:)+B(:);
    disp([c var((L+R)/2,1) var(R-L,1)])
    assert(var((L+R)/2,1)==c^2+.5 && var(R-L,1)==2)
end
