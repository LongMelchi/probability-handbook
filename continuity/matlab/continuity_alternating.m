% Endpoints represent half-open intervals except for the right boundary at 1.
n=1:12; odd=mod(n,2)==1; x=0.6;
right=0.75-0.5*odd; half=0.5*ones(size(n));
hits1=x<=right; hits2=(odd & x<0.5) | (~odd & x>=0.5);
assert(all(diff(half)==0) && all(diff(hits2)~=0))
disp([n' right' half' hits1' hits2'])
figure; subplot(2,1,1); plot(n,right,'-o',n,half,'-s'); ylim([0 1]); ylabel('Probability');
subplot(2,1,2); stairs(n,hits2); ylim([-0.1 1.1]); xlabel('n'); ylabel('Membership of 0.6');
