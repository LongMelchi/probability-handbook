x=[-20 0 0 20]; gain=-3:3; y=gain'.*x+5;
v=var(y,1,2); disp([gain' mean(y,2) v])
assert(all(mean(y,2)==5) && all(v==200*gain'.^2))
