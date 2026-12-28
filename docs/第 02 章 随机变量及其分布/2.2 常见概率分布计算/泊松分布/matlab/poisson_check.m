k=0:5; mass=exp(-4)*4.^k./factorial(k);
assert(abs(1-sum(mass)-.21486961297)<1e-10)
t=[.5 1 2]; empty=exp(-2*t); disp([t' empty'])
assert(abs(empty(1)^4-empty(3))<1e-12)
