% Five independent transmissions, fixed success probability.
n=5; p=.8; k=0:n;
mass=arrayfun(@(j)nchoosek(n,j)*p^j*(1-p)^(n-j),k);
disp(mass); disp([sum(mass(k>=4)) sum(mass(k<=4))])
assert(abs(sum(mass)-1)<1e-12 && abs(sum(mass(k>=4))-.73728)<1e-12)
figure; bar(k,mass); xlabel('Delivered packets')
