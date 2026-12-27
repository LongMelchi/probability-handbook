% 保持边缘件数，移动 B 的编号区间
id = 1:20;
A = id <= 8;
k = 0:5;
N = zeros(6,4);
for j = 1:numel(k)
    B = id >= 9-k(j) & id <= 13-k(j);
    assert(nnz(B)==5 && nnz(A&B)==k(j))
    N(j,:) = [nnz(A|B) nnz(xor(A,B)) nnz(~(A|B)) nnz(~(A&B))];
end
assert(isequal(N,[13-k;13-2*k;7+k;20-k]'))
disp([k' N])
figure; plot(k,N/20,'-o'); grid on; xlabel('Overlap'); ylabel('Probability');
legend('At least one','Exactly one','Neither','Not both','Location','best');
