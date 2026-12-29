rng(41); n=30; B=5000; X=6*rand(B,n);
m=mean(X,2); h=max(X,[],2);
disp([m(1:2) var(X(1:2,:),0,2) h(1:2)])
figure; subplot(2,1,1); histogram(m); xline(3); xlabel('Sample mean')
subplot(2,1,2); histogram(h); xline(6*n/(n+1)); xlabel('Sample maximum')
