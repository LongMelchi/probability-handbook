truth=3300; x=[3301 3307]; err=x-truth;
bias=mean(err); v=var(x,1); mseVal=mean(err.^2);
disp([bias v mseVal sqrt(mseVal)])
assert(mseVal==bias^2+v && mseVal==25)
figure; bar([bias^2 v mseVal]); xticklabels({'Bias squared','Variance','MSE'}); ylabel('mV^2')
