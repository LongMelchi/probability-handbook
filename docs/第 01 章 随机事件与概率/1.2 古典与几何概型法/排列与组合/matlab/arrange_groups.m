% Group all ordered selections by their sorted members.
n=5; r=3;
assert(n>=1 && r>=0 && r<=n && n<=8 && r<=4)
if r==0
    groups=zeros(1,0);
else
    groups=nchoosek(1:n,r);
end
counts=zeros(size(groups,1),1);
for i=1:size(groups,1)
    if r==0
        counts(i)=1;
    else
        orders=perms(groups(i,:));
        counts(i)=size(orders,1);
        assert(all(all(sort(orders,2)==groups(i,:))))
    end
end
assert(all(counts==factorial(r)))
assert(sum(counts)==factorial(n)/factorial(n-r))
disp([sum(counts),size(groups,1),factorial(r)])
figure; bar(counts); xlabel('Group'); ylabel('Orders per group');
