% First success in independent trials, p=1/2
m=1:12; mass=2.^(-m); S=cumsum(mass); tail=2.^(-m);
assert(all(S+tail==1) && S(3)==7/8 && S(12)==4095/4096)
disp([m' mass' S' tail'])
figure; subplot(2,1,1); bar(m,[S' tail'],'stacked'); ylabel('Probability'); legend('Partial sum','Tail');
subplot(2,1,2); semilogy(m,tail,'-o'); xlabel('Trials'); ylabel('Remaining probability'); grid on
