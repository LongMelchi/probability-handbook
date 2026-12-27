% The two rows are proposed groups, not two steps.
ids = {'A1','A2','B1','B2','C1','C2'};
M = [1 1 1 0 0 0; 0 1 0 0 1 1];
hits = sum(M,1);
disp('Repeated'); disp(ids(hits>1)); disp('Missing'); disp(ids(hits==0))
assert(sum(hits)==6 && nnz(hits)==5)
fixed = M; fixed(2,[2 4]) = [0 1];
assert(all(sum(fixed,1)==1))
groups = dec2bin(0:63,6)=='1';
balanced = 0; exact = 0;
for i=1:64
    for j=1:64
        c = double(groups(i,:))+double(groups(j,:));
        balanced = balanced+(sum(c)==6);
        exact = exact+all(c==1);
    end
end
disp([balanced exact]); assert(balanced==924 && exact==64)
figure; bar([hits;sum(fixed,1)]'); xticks(1:6); xticklabels(ids);
legend('Original','Corrected'); ylabel('Times listed');
