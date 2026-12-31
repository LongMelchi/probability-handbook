n=5:1000; p=2./n;
b=betainc(p,5*ones(size(n)),n-4);
q=gammainc(2,5,'lower');
figure; plot(n,b); yline(q); xlabel('Batch size'); ylabel('P(K >= 5)')
disp([b(16) b(96) b(end) q])
