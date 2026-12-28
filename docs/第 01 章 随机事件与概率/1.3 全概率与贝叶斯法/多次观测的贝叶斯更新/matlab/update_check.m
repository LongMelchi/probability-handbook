% Given first abnormal result, use conditional likelihoods for the second.
p=4/13; L=[.8 .2;.9 .6;1 1];
post=p*L(:,1)./(p*L(:,1)+(1-p)*L(:,2)); disp(post')
assert(max(abs(post-[.64;.4;4/13]))<1e-12)
figure; bar(post); xticklabels({'Independent','Related','Duplicate'}); ylim([0 1])
