s=1; f=@(r) r/s^2.*exp(-r.^2/(2*s^2));
assert(abs(integral(f,0,Inf)-1)<1e-9)
assert(abs(integral(f,2,Inf)-exp(-2))<1e-9)
A=integral(@(r) r*pi/3,2,3);
disp([A exp(-2)]); assert(abs(A-5*pi/6)<1e-10)
