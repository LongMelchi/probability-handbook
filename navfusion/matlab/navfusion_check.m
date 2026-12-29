rng(34,'twister'); Z=randn(200000,3);
G=3*Z(:,1); O=Z(:,2); C=2*Z(:,3);
e=.1*G+.9*O+C+1;
disp([mean(e) var(e,1) mean(e.^2)])
assert(abs(var(e,1)-4.9)<.08 && abs(mean(e.^2)-5.9)<.08)
n=[1 9 50]; disp([n;4+9./n])
