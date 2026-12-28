% Conditional independence within idle and busy gateway states.
p=[.1 .5]; q=[.05 .4]; w=[.8 .2];
joint=sum(w.*p.*q); product=sum(w.*p)*sum(w.*q);
disp([joint product joint-product])
assert(abs(joint-.044)<1e-12 && abs(product-.0216)<1e-12)
s=0:.01:1; delta=s.*(1-s)*diff(p)*diff(q);
figure; plot(s,delta); xlabel('Busy fraction'); ylabel('Joint minus product')
