p=.6; k=1:12; mass=p*(1-p).^(k-1); tail=(1-p)^12;
disp([k' mass']); disp(tail)
assert(abs(sum(mass)+tail-1)<1e-12)
figure; stem(k,mass); xlabel('First success'); ylabel('Mass')
