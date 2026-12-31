rng(42); n=30; X=6*rand(30000,n);
emp=[mean(mean(X,2)) mean(max(X,[],2)) var(mean(X,2),1)];
ref=[3 6*n/(n+1) 3/n];
disp([emp;ref]); assert(max(abs(emp-ref))<.03)
