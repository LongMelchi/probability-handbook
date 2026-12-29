rng(41); n=12; B=5000;
J=6*rand(B,n)-3;
S=sum(J,2); M=mean(J,2);
disp([std(S,1) std(M,1) sum(S>12)])
figure; subplot(2,1,1); histogram(S); xlabel('Total error (us)')
subplot(2,1,2); histogram(M); xlabel('Mean error (us)')
