% Solve for equal contributions, then sweep the production share.
a=.01; b=.06; threshold=a/(a+b); disp(threshold)
share=linspace(0,1,1001); q=share*b./((1-share)*a+share*b);
assert(abs(threshold*b-(1-threshold)*a)<1e-12)
figure; plot(share,q); yline(.5,'--'); xline(threshold,'--')
xlabel('B share'); ylabel('P(B | defect)')
