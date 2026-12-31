rng(41); B=20000; n=3; u=rand(B,n);
X=2+2*(u>=.2)+2*(u>=.7)+2*(u>=.9);
M=max(X,[],2); L=min(X,[],2);
disp([mean(M<=4) mean(L<=4) mean(M>4)])
figure; bar([mean(X(:,1)>4) mean(M>4)]); xticklabels({'Single','Any of three'})
