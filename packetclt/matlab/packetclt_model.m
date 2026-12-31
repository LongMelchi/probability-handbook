rng(41); n=100; p=.1; k=15;
K=sum(rand(5000,n)<p,2);
disp([mean(K) std(K,1) mean(K>=k)])
figure; histogram(K,'BinMethod','integers'); xline(k); xlabel('Lost packets')
