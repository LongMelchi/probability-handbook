% Vary the share of B, hold both within-line rates fixed.
b=(0:.01:1)'; p=(1-b)*.01+b*.06;
disp(100*p([1 21 51 101])')
assert(abs(p(51)-.035)<1e-12 && all(diff(p)>0))
figure; plot(100*b,100*p); yline(3.5,'--'); xlabel('B share (%)'); ylabel('Defect rate (%)')
