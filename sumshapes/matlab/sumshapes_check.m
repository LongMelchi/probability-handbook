n=100; x=n/2-2*sqrt(n/12);
a=double(x>=(0:n));
for k=1:n
    t=max(0,min(1,(x-(0:n-k))/k));
    a=t.*a(1:end-1)+(1-t).*a(2:end);
end
risk=[a gammainc(120,n,'upper') betainc(.02,5,96)];
disp(risk); disp([4/n 1+4/n])
assert(max(abs(risk-[.022695795 .027863740 .050830445]))<1e-8)
