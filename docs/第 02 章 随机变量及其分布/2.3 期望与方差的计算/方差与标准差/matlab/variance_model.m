v=[3280 3300 3320]; p=[.25 .5 .25];
m=p*v'; s2=p*((v-m).^2)'; byMoments=p*(v.^2)'-m^2;
disp([m s2 byMoments sqrt(s2)]); assert(s2==200 && byMoments==s2)
figure; stem(v,p); xlabel('Voltage (mV)'); ylabel('Mass')
