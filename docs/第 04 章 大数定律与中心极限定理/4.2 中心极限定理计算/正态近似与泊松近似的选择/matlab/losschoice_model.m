c=0:10; b=betainc(.02*ones(size(c)),c+1,100-c);
q=gammainc(2*ones(size(c)),c+1,'lower');
a=erfc((c+.5-2)/sqrt(2*1.96))/2;
figure; plot(c,b,'o-',c,q,'s-',c,a,'x-'); yline(.05)
legend('Exact','Poisson','Corrected normal'); xlabel('Reserved slots')
disp(c(find(b<=.05,1)))
