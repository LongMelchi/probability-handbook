% Rows denote modules A, B, C. Columns denote probes 1 to 4.
M = logical([1 1 1 1; 1 1 1 0; 1 1 0 0]);
modules = 'ABC';
rowCounts = sum(M,2); colCounts = sum(M,1);
pairs = {};
for i = 1:size(M,1)
    for j = 1:size(M,2)
        if M(i,j)
            pairs{end+1} = sprintf('%c%d',modules(i),j);
        end
    end
end
disp(pairs); disp(rowCounts'); disp(colCounts)
assert(numel(unique(pairs))==sum(rowCounts) && sum(rowCounts)==sum(colCounts))
assert(nnz(M)+nnz(~M)==numel(M))
for mask = 0:4095
    T = reshape(dec2bin(mask,12)=='1',3,4);
    assert(sum(sum(T,1))==nnz(T) && sum(sum(T,2))==nnz(T))
end
figure; imagesc(double(M),[0 1]); xticks(1:4); yticks(1:3);
yticklabels({'A','B','C'}); xlabel('Probe'); ylabel('Module');
colormap([0.93 0.93 0.87; 0.06 0.4 0.32]); title('Compatible pairs');
