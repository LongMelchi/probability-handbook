% Probabilities of three monotone sequences
n=1:12; up=cumsum(2.^(-n)); down=2.^(-n); interval=1./n;
assert(all(up+down==1) && all(diff(up)>0) && all(diff(interval)<0))
assert(up(3)==7/8 && interval(4)==1/4)
disp([n' up' down' interval'])
figure; plot(n,up,'-o',n,down,'-s',n,interval,'-^'); xlabel('n'); ylabel('Probability'); legend('Success by n','Still waiting','Interval');
