% Replay ten equally likely voltage readings
u=[.2 .6 1.1 1.3 1.8 2.1 2.4 2.6 2.9 3.7];
x=u>=1.5; p=[mean(~x) mean(x)]; disp(p)
assert(max(abs(p-[.4 .6]))<1e-12)
figure; bar(0:1,p); xlabel('Trigger bit'); ylabel('Mass')
