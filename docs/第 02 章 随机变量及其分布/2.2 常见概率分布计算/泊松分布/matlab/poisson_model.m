rate=2; t=2; mu=rate*t; k=0:12;
mass=exp(-mu)*cumprod([1 mu./(1:12)]);
overflow=1-sum(mass(k<=5)); disp(overflow)
assert(abs(overflow-.21486961297)<1e-10)
figure; stem(k,mass); xlabel('Count'); ylabel('Mass')
