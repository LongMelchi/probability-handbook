r=3; p=.6; n=r:12;
mass=arrayfun(@(j)nchoosek(j-1,r-1)*p^r*(1-p)^(j-r),n);
disp([n' (n-r)' mass']); assert(abs(sum(mass(n<=5))-.68256)<1e-12)
figure; stem(n,mass); xlabel('Completion trial'); ylabel('Mass')
