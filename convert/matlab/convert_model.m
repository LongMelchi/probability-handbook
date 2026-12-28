% Code probabilities for the four levels 0,...,3
p=[2 3 4 1]/10; k=0:3;
right=cumsum(p); restored=diff([0 right]); disp([k' p' right' restored'])
assert(max(abs(restored-p))<1e-12)
figure; subplot(2,1,1); stem(k,p); ylabel('Mass')
subplot(2,1,2); stairs([-1 k 4],[0 right 1]); ylabel('CDF')
