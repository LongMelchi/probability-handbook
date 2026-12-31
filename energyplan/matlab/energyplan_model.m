B=1000:1060; x=(B-800)/2;
p=gammainc(x,100*ones(size(x)),'upper');
z=sqrt(2)*erfcinv(.1);
disp([ceil(1000+20*z) B(find(p<=.05,1))])
figure; plot(B,p); yline(.05); xlabel('Budget (mJ)'); ylabel('Risk')
