% Two independent integer timestamps 0,...,59, 3600 equiprobable ordered pairs
T=60; [a,b]=meshgrid(0:T-1); gap=abs(a-b); d=(0:T)';
strict=arrayfun(@(v)nnz(gap<v),d);
inclusive=arrayfun(@(v)nnz(gap<=v),d);
ties=inclusive-strict;
assert(isequal(inclusive,T^2-(T-d).*(T-d-1)))
assert(isequal(ties,[T;2*(T-d(2:end))]))
disp([d([1 11 end]) strict([1 11 end]) ties([1 11 end]) inclusive([1 11 end])])
figure; plot(d,[strict inclusive]/T^2,d,1-(1-d/T).^2,'--')
legend('<','<=','Continuous'); xlabel('Tolerance (s)'); ylabel('Probability');
