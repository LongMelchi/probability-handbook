% Counts in a synthetic batch of 10,000 cables
units=[8000 2000]; rates=[.01 .06]; failures=units.*rates;
overall=sum(failures)/sum(units); disp([failures overall mean(rates)])
assert(abs(overall-.02)<1e-12)
figure; bar(failures); xticklabels({'A','B'}); ylabel('Defects')
