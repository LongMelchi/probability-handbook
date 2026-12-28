% Exact area and clearance ratios, side length 100
r=0:50; area=pi*(r/100).^2;
assert(abs(area(26)-pi/16)<1e-12 && area(1)==0)
d=(0:50)'; L=1-2*d/100;
ratios=[L L.^2 L.^3];
assert(max(abs(ratios(11,:)-[.8 .64 .512]))<1e-12)
disp([area(26) area(end)]); disp(ratios(11,:))
figure; subplot(1,2,1); plot(r,area); xlabel('Radius'); ylabel('Landing probability')
subplot(1,2,2); plot(d,ratios); legend('Length','Area','Volume'); xlabel('Margin');
