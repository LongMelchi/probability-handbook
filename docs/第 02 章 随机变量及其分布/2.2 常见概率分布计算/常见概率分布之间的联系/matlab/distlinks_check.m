miss=nchoosek(16,5)/nchoosek(20,5); disp([miss .8^5])
assert(miss<.8^5)
stop=sum(arrayfun(@(j)nchoosek(j-1,2)*.6^3*.4^(j-3),3:5));
tail=sum(arrayfun(@(j)nchoosek(5,j)*.6^j*.4^(5-j),3:5));
disp([stop tail]); assert(abs(stop-tail)<1e-12)
