n=10; p=.2; k=0:n;
mass=arrayfun(@(j)nchoosek(n,j)*p^j*(1-p)^(n-j),k);
m=sum(k.*mass); v=sum((k-m).^2.*mass);
disp([m v]); assert(abs(m-2)<1e-10 && abs(v-1.6)<1e-10)
figure; stem(k,mass); xlabel('Pulse count'); ylabel('Mass')
