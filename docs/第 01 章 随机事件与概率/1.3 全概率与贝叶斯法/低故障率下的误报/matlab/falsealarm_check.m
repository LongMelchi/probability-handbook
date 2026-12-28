% Three hypothetical threshold settings
f=(0:.001:.2)'; s=[.98 .90 .70]; r=[.05 .02 .005];
ppv=f*s./(f*s+(1-f)*r);
disp(ppv(11,:))
assert(abs(ppv(11,2)-90/288)<1e-12)
figure; plot(100*f,100*ppv); legend('Loose','Standard','Strict')
xlabel('Failure rate (%)'); ylabel('Precision (%)')
