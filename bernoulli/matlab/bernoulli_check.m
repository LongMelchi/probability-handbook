% Empirical probability for every integer threshold
ms=[120 180 200 240 260 280 300 310 360 420];
t=(100:450)'; p=mean(ms<=t,2);
assert(all(diff(p)>=0) && p(1)==0 && p(end)==1)
disp([p(200) p(201) p(211)])
figure; stairs(t,p); xlabel('Limit (ms)'); ylabel('Fraction passing')
