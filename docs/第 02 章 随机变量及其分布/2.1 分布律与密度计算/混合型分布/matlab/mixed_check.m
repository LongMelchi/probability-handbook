% Clip a triangular noise input with support [-1,1] mV.
c=.5; tail=(1-c)^2/2; inner=2*c-c^2;
% Independent uniforms give a triangular input by subtraction.
rng(42,'twister'); N=100000; x=rand(N,1)-rand(N,1);
y=min(c,max(-c,x)); observed=[mean(y==-c) mean(abs(y)<c) mean(y==c)];
disp([observed;tail inner tail])
assert(max(abs(observed-[tail inner tail]))<.01)
figure; histogram(y,41,'Normalization','probability'); xlabel('Clipped output (mV)'); ylabel('Bin probability')
