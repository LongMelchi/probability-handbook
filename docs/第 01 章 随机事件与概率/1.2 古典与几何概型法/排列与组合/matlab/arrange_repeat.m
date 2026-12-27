% Ordered two-position records, including identical symbols
[i,j]=ndgrid(1:3,1:3);
pairs=[i(:) j(:)];
[keys,~,idx]=unique(sort(pairs,2),'rows');
counts=accumarray(idx,1);
disp([keys counts])
assert(isequal(counts',[1 2 2 1 2 1]))
assert(sum(counts)==9 && nnz(i~=j)==6)
figure; bar(counts); xticks(1:6); xticklabels({'AA','AB','AC','BB','BC','CC'}); ylabel('Ordered records');
