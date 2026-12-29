Q=@(t) erfc((t-10)/sqrt(18))/2;
for k=[15 16]
    disp([k betainc(.1,k,101-k) Q(k) Q(k-.5)])
end
assert(abs(Q(14.5)-.06680720127)<1e-10)
disp([Q(11.5)-Q(15.5) Q(14.5)-Q(15.5)])
