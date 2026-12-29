T=[3 5 6 10]; w=[.1 .3 .15 .45];
mu=sum(T.*w)/2; v=sum(w.*T.^2)/3-mu^2;
assert(abs(mu-3.6)<1e-10)
assert(abs(sum(T(1:2).*w(1:2))/.4/2-2.25)<1e-10)
assert(abs(sum(T([1 3]).*w([1 3]))/.25/2-2.4)<1e-10)
disp([mu v/100 v/50])
