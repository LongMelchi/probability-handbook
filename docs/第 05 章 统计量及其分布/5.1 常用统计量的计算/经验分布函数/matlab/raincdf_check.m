x=[0 2 6 2 2 0];
for t=[0 2 4 6]
    a=sum(x<t); b=sum(x==t); c=sum(x<=t);
    assert(a+b==c && c+sum(x>t)==6)
    disp([t a b c])
end
assert(sum(x==2)==3 && sum(x<=2)==5)
