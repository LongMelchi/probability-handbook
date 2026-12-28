rate=2; t=0:.01:3; S=exp(-rate*t); m=log(2)/rate;
disp([m 1/rate]); assert(abs(exp(-rate*m)-.5)<1e-12)
figure; plot(t,S,t,1-S); legend('Survival','CDF'); xlabel('Time (s)')
