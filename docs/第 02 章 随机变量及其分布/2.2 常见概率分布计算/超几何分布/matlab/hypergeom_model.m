N=20; M=4; n=5; k=max(0,n-N+M):min(n,M);
mass=arrayfun(@(j)nchoosek(M,j)*nchoosek(N-M,n-j)/nchoosek(N,n),k);
disp([k' mass']); assert(abs(sum(mass)-1)<1e-12)
figure; bar(k,mass); xlabel('Defects'); ylabel('Mass')
