for n=3:12
    a=sum(arrayfun(@(j)nchoosek(j-1,2)*.6^3*.4^(j-3),3:n));
    b=sum(arrayfun(@(j)nchoosek(n,j)*.6^j*.4^(n-j),3:n));
    disp([n a b]); assert(abs(a-b)<1e-12)
end
