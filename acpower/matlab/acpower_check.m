n=36000; phase=2*pi*((1:n)-.5)/n;
v=10*sin(phase); powerW=v.^2/10; limited=min(powerW,8);
p=[mean(abs(v)<=5) mean(powerW<=2.5) mean(powerW) mean(limited==8)];
disp(p); assert(max(abs(p-[1/3 1/3 5 1-2/pi*asin(sqrt(.8))]))<2/n)
figure; plot(phase*180/pi,powerW,phase*180/pi,limited); xlabel('Phase (degrees)'); ylabel('W')
