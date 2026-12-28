bits=dec2bin(0:31,5)-'0'; k=sum(bits,2);
weights=.6.^k.*.4.^(5-k); tail=sum(weights(k>=3)); disp(tail)
assert(abs(tail-.68256)<1e-12 && abs(sum(weights(k==3))-.3456)<1e-12)
