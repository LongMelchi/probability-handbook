% 每个时刻等权，平路与上坡占 3:1
I=[1 1 1 3]; U=12-.5*I;
disp([mean(U.*I) mean(U)*mean(I)])
r=0:.01:1; figure; plot(r,r*var(I,1))
xlabel('Resistance (Ohm)'); ylabel('Overestimate (W)')
