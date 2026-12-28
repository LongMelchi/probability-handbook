% Select only intervals where at least one independent endpoint timed out.
A=[0 0 1 1]; B=[0 1 0 1]; alert=A|B;
p=mean(A(alert)); q=mean(B(alert)); both=mean(A(alert)&B(alert));
disp([p q both p*q]); assert(abs(both-1/3)<1e-12 && both~=p*q)
figure; bar([both p*q]); xticklabels({'Joint','Product'})
