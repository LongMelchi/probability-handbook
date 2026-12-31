X=[0 4 4 4 0 0;0 2 6 2 2 0];
n=size(X,2); m=mean(X,2);
a=sum((X-m).^2,2); b=sum(X.^2,2)-n*m.^2;
assert(all(a==24 & b==a))
assert(all(abs(var(X,0,2)-4.8)<1e-10))
assert(all(var(X,1,2)==4))
disp([a b a/n a/(n-1) sqrt(a/(n-1))])
