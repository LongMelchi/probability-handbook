rng(41); B=5000; n=100;
x=8-2*log(rand(B,n)); y=mean(x,2);
figure; subplot(2,1,1); plot(cumsum(x(1,:))./(1:n)); yline(10)
subplot(2,1,2); histogram((y-10)*sqrt(n)/2)
disp([mean(y) std(y,1) std((y-10)*sqrt(n)/2,1)])
