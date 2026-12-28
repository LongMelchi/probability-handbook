rng(42,'twister'); n=100000;
phase=10*rand(n,1); gaps=-log(1-rand(n,1))/2; err=.5*randn(n,1);
v=[mean(phase<2) mean(gaps<.2) mean(abs(err)<=.5)]; disp(v)
assert(max(abs(v-[.2 1-exp(-.4) erf(1/sqrt(2))]))<.01)
figure; subplot(3,1,1); histogram(phase,5); title('Phase (ms)')
subplot(3,1,2); histogram(gaps,50); title('Gap (s)')
subplot(3,1,3); histogram(err,50); title('Error (C)')
