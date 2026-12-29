[H,A,B]=ndgrid([-1 1]); L=2*H(:)+A(:); R=2*H(:)+B(:);
disp([var((L+R)/2,1) std((R-L)/20,1)])
r=-1:.01:1; figure; plot(r,2.5*(1+r),r,2.5*(1-r))
xlabel('Correlation'); ylabel('Variance'); legend('Half sum','Half difference')
