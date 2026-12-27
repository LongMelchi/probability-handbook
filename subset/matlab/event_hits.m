% 每次放回，重新混匀并独立均匀抽取
rng(2026,'twister')
n=10000;
ids=randi(20,n,1);
A=1:5;
hit=ismember(ids,A);
freq=cumsum(hit)./(1:n)';
theory=numel(unique(A))/20;
assert(all(hit==(ids<=5)))
assert(all(freq>=0 & freq<=1))
fprintf('Hits: %d/%d, theory: %.4f\n',sum(hit),n,theory)
figure('Color','w')
semilogx(1:n,freq,'Color',[.06 .39 .31])
yline(theory,'--','Color',[.74 .33 .11])
xlabel('Draws (log scale)'); ylabel('Frequency'); grid on
title('Cumulative frequency of event A')
