N=[6 2 0;2 4 1;0 1 4]; P=N/20;
Q=sum(P,2)*sum(P,1);
[X,Y]=meshgrid(100:100:300); hit=X+Y>400;
a=sum(P(hit)); b=sum(Q(hit)); disp([a b])
assert(abs(a-.3)<1e-10 && abs(b-.2375)<1e-10)
assert(max(abs(sum(P,1)-sum(Q,1)))<1e-10)
