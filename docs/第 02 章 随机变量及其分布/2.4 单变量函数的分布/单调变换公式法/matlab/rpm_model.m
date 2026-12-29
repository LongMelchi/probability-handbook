% Period in ms per revolution. Output in revolutions per minute.
F=@(r) (30-60000./r)/20; f=@(r)3000./r.^2;
r=2000:10:6000; disp([F(3000) f(3000) integral(f,2000,6000)])
assert(abs(integral(f,2000,6000)-1)<1e-9)
figure; subplot(2,1,1); plot(r,F(r)); ylabel('CDF')
subplot(2,1,2); plot(r,f(r)); ylabel('Density'); xlabel('rpm')
