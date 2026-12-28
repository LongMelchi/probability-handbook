% Rows: upload, no upload. Columns: stall, smooth.
counts=[6 14;24 56]; P=counts/sum(counts(:));
margA=sum(P,2); margB=sum(P,1); expected=margA*margB;
disp(P); disp(expected)
assert(max(abs(P(:)-expected(:)))<1e-12)
figure; bar([P(1,:)/margA(1);P(2,:)/margA(2)]); legend('Stall','Smooth')
