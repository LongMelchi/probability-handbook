% Exact ordered enumeration; defective units are 1,...,d.
N = 4; [i,j] = ndgrid(1:N,1:N);
p = zeros(N+1,2); both = p;
for replace = 0:1
    valid = (i~=j) | logical(replace);
    for d = 0:N
        hits = double(i<=d)+double(j<=d);
        counts = arrayfun(@(k)nnz(valid & hits==k),0:2);
        assert(sum(counts)==nnz(valid))
        p(d+1,replace+1) = sum(counts(2:3))/nnz(valid);
        both(d+1,replace+1) = counts(3)/nnz(valid);
    end
end
d = (0:N)'; good = N-d;
assert(max(abs(p(:,1)-(1-good.*(good-1)/(N*(N-1)))))<1e-12)
assert(max(abs(p(:,2)-(1-(good/N).^2)))<1e-12)
assert(all(p(:,1)>=p(:,2)) && all(both(:,1)<=both(:,2)))
disp([d p both])
figure;
subplot(2,1,1); plot(d,p,'-o'); ylabel('At least one hit');
legend('Without replacement','With replacement','Location','best')
subplot(2,1,2); plot(d,both,'-o'); xlabel('Defective units'); ylabel('Two hits');
