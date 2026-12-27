% Fixed counts, variable overlap
ids=1:20; A=ids<=12; k=2:10; u=zeros(size(k));
for j=1:numel(k)
    B=ids>12-k(j) & ids<=22-k(j);
    assert(nnz(B)==10 && nnz(A&B)==k(j))
    u(j)=nnz(A|B);
end
assert(isequal(u,22-k))
disp([k' u'])
figure; plot(k,u/20,'-o',k,k/20,'-s'); legend('Union','Intersection'); xlabel('Overlap'); ylabel('Probability');
