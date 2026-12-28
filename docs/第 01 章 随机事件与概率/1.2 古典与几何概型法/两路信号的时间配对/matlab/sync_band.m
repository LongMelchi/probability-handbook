% Independent continuous arrivals on [0,60). Compare area and integrated slices.
T=60; d=0:T; x=0:.1:T;
p=1-(1-d/T).^2;
width=min(T,x'+d)-max(0,x'-d);
q=trapz(x,width,1)/T^2;
assert(max(abs(p-q))<1e-12)
disp([p(11) q(11) d(find(p>=.5,1))])
figure; subplot(1,2,1); plot(d,p,d,min(2*d/T,1),'--'); legend('Area','Uncorrected (capped)')
xlabel('Tolerance (s)'); subplot(1,2,2); plot(x,width(:,11)); xlabel('A (s)'); ylabel('Allowed B duration (s)');
