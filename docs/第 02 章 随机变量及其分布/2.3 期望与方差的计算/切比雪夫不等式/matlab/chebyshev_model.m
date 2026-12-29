k=1:.05:5; upper=1./k.^2; exact=erfc(k/sqrt(2));
disp([1/9 erfc(3/sqrt(2))])
assert(all(exact<=upper) && abs(erfc(3/sqrt(2))-.002699796)<1e-8)
figure; plot(k,upper,k,exact); xlabel('Threshold in standard deviations'); legend('Bound','Gaussian')
