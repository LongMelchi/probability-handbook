% 10 V peak sinusoid across 10 ohms, uniform phase
F=@(p)2/pi*asin(sqrt(min(1,max(0,p/10))));
p=[0 2.5 5 7.5 8 10]; disp([p' F(p)'])
assert(max(abs(F([2.5 5 7.5])-[1/3 .5 2/3]))<1e-10)
figure; p=0:.01:10; plot(p,F(p)); xlabel('Power (W)'); ylabel('CDF')
