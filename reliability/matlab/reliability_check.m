% Identical branches with independent internal failures.
s=.95; p=.9; n=1:8; common=s*(1-(1-p).^n); individual=1-(1-s*p).^n;
assert(all(common<=s) && all(diff(common)>0))
disp(common(1:3))
figure; plot(n,common,'o-',n,individual,'x-'); yline(s,'--')
legend('Common supply','Separate supplies','Common limit'); xlabel('Branches')
