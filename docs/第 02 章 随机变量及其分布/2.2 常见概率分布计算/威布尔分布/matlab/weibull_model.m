eta=1000; beta=[.5;1;2]; t=0:10:2000;
S=exp(-(t/eta).^beta); disp(S(:,t==eta))
assert(max(abs(S(:,t==eta)-exp(-1)))<1e-12)
figure; plot(t,S'); xlabel('Age (h)'); ylabel('Survival'); legend('0.5','1','2')
