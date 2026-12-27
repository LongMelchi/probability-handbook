% Exhaust all membership patterns, including 000
X = dec2bin(0:7,3)=='1';
A=X(:,1); B=X(:,2); C=X(:,3);
L=[A&B, A|B, (A&B)&C, (A|B)|C, A&(B|C), A|(B&C), A|(A&B), A&(A|B), ~(A|B), ~(A&B)];
R=[B&A, B|A, A&(B&C), A|(B|C), (A&B)|(A&C), (A|B)&(A|C), A, A, ~A&~B, ~A|~B];
assert(isequal(L,R))
bad = ~(A|B) ~= (~A|~B);
disp(X(bad,:))
assert(nnz(bad)==4)
figure; imagesc([L bad]); colorbar; xlabel('Law 1-10, then mismatch'); ylabel('Membership pattern'); yticks(1:8); yticklabels(dec2bin(0:7,3));
