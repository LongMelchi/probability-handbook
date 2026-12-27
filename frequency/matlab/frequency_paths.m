% Stable independent-trial model. Match the website stream.
N=200000; p=0.30;
seed=42; state=seed;
u=zeros(1,N);
for j=1:N
    state=mod(1664525*state+1013904223,2^32);
    u(j)=state/2^32;
end
f=cumsum(u(1:2000)<p)./(1:2000);
disp(f([20 21 100 1000 2000]))
U=reshape(u,1000,200);
sizes=[10 100 1000]; outside=zeros(1,3);
figure; subplot(2,1,1); plot(f); hold on; yline(p,'--'); ylim([0 1]); ylabel('Frequency'); xlabel('Trials');
subplot(2,1,2); hold on
for j=1:3
    n=sizes(j);
    k=sum(U(1:n,:)<p,1);
    outside(j)=nnz(abs(k*100-n*round(p*100))>10*n);
    fprintf('n=%d, outside=%d, SD=%.5f\n',n,outside(j),sqrt(p*(1-p)/n));
    plot(0:0.05:1,accumarray(round(20*k(:)/n)+1,1,[21 1]),'-o')
end
legend('10','100','1000'); xlabel('Frequency'); ylabel('Batches');
if seed==42 && p==0.3
    assert(f(20)==7/20 && f(end)==579/2000 && isequal(outside,[60 5 0]))
end
