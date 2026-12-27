% Membership codes 000 through 111, least significant bit is A.
k=(0:7)'; results=zeros(8,4);
for j=1:8
    freq=[7-k(j),3,2,2,2,2,2,k(j)];
    id=repelem(0:7,freq);
    A=bitget(id,1)>0; B=bitget(id,2)>0; C=bitget(id,3)>0;
    singles=nnz(A)+nnz(B)+nnz(C);
    pairs=nnz(A&B)+nnz(A&C)+nnz(B&C);
    U=nnz(A|B|C);
    results(j,:)=[singles,pairs,nnz(A&B&C),U];
    assert(singles-pairs+k(j)==U && U==13+k(j))
end
disp(results)
figure; plot(k,results(:,1)-results(:,2),'-o',k,results(:,4),'-s'); legend('Without triple','Union'); xlabel('Triple count'); ylabel('Count');
