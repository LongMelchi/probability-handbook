% Change the half-width, holding the normalization fixed.
a=[.5 1 2]; d=.25; height=1./a;
p=1-max(0,1-d./a).^2;
disp([a' height' p']); assert(max(abs(p-[.75 .4375 .234375]))<1e-12)
figure; hold on
for j=1:numel(a)
    plot([-a(j) 0 a(j)],[0 height(j) 0])
end
xlabel('Noise (mV)'); ylabel('Density (1/mV)')
