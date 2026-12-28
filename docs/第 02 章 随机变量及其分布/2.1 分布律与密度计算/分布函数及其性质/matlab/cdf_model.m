% Code probabilities for the four levels 0,...,3
p=[2 3 4 1]/10; k=0:3;
right=cumsum(p); left=[0 right(1:end-1)];
disp([k' left' right' (right-left)'])
assert(max(abs(right-left-p))<1e-12)
figure; stairs([-1 k 4],[0 right 1]); hold on
scatter(k,left,35,'o'); scatter(k,right,35,'filled')
xlabel('Threshold'); ylabel('CDF')
