% Columns: defective and good. Rows: line A and line B.
counts=[80 7920;120 1880]; prior=sum(counts,2)/sum(counts(:));
likelihood=counts./sum(counts,2); posterior=counts./sum(counts,1);
disp(prior); disp(likelihood); disp(posterior)
assert(abs(posterior(2,1)-.6)<1e-12 && abs(posterior(2,2)-1880/9800)<1e-12)
assert(max(abs(posterior*sum(counts,1)'/10000-prior))<1e-12)
figure; bar([prior posterior]','stacked'); xticklabels({'Prior','Defective','Good'}); legend('A','B')
