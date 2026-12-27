% Count product IDs, not label occurrences.
id=1:20; A=id<=8; B=id>=7 & id<=11;
M=[A&~B; A&B; ~A&B; ~A&~B];
assert(all(sum(M)==1) && isequal(sum(M,2)',[6 2 3 9]))
disp(id(xor(A,B))); disp(id(~(A|B)))
assert(nnz(xor(A,B))==nnz(~(A|B)) && ~isequal(xor(A,B),~(A|B)))
figure; imagesc(id,1:4,M); yticks(1:4); yticklabels({'A only','Both','B only','Neither'}); xlabel('Product ID');
