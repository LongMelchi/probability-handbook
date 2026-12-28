% 12 distinct cables, first nine from line A; even IDs denote night shift.
id=(1:12)'; A=id<=9; night=mod(id,2)==0;
bad=[A night]; count=sum(bad,2);
disp(id(count>1)'); disp(id(count==0)')
assert(isequal(id(count>1)',[2 4 6 8]) && isequal(id(count==0),11))
groups=[A&~night A&night ~A&~night ~A&night];
assert(all(sum(groups,2)==1)); disp(sum(groups))
figure; imagesc(groups); xlabel('Group'); ylabel('Cable ID')
