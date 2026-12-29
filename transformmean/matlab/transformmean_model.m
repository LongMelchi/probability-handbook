R=100; I=[1 9]; p=[.75 .25];
truePower=sum(p.*I.^2)*R/1000; naive=(p*I')^2*R/1000;
Irms=sqrt(sum(p.*I.^2)); disp([truePower naive Irms])
assert(abs(truePower-2.1)<1e-12 && abs(naive-.9)<1e-12)
figure; bar([truePower naive]); xticklabels({'Mean of power','Power at mean'}); ylabel('mW')
