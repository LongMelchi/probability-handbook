a=0:3; i=[3-a;3+a]; watts=mean((i/1000).^2*100,1);
disp([a' mean(i,1)' 1000*watts'])
assert(max(abs(1000*watts-(.9+.1*a.^2)))<1e-12)
