n=5; p=.6; k=0:n;
mass=arrayfun(@(j)nchoosek(n,j)*p^j*(1-p)^(n-j),k);
disp([k' mass']); disp(sum(mass(k>=3)))
assert(abs(sum(mass)-1)<1e-12 && abs(sum(mass(k>=3))-.68256)<1e-12)
figure; bar(k,mass); xlabel('Triggers'); ylabel('Mass')
