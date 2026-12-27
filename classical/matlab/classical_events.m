% 1,2,3,4 denote A,B,C,D
pairs=nchoosek(1:4,2);
counts=zeros(5,3);
for bad=0:4
    d=sum(pairs<=bad,2);
    counts(bad+1,:)=arrayfun(@(k)nnz(d==k),0:2);
    assert(counts(bad+1,2)==bad*(4-bad))
end
assert(all(sum(counts,2)==6) && isequal(counts(3,:),[1 4 1]))
disp(counts)
figure; bar(0:4,counts/6,'stacked'); xlabel('Defective units'); ylabel('Probability'); legend('0','1','2');
