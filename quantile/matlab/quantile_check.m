% Same sequence and half-step convention as the website
seed=42; N=5000; u=zeros(1,N);
for j=1:N
    seed=mod(1664525*seed+1013904223,2^32);
    u(j)=(seed+.5)/2^32;
end
latency=2-4*log1p(-u); sizes=[50 500 5000];
hits=arrayfun(@(n)sum(latency(1:n)<=10),sizes);
disp(table(sizes',hits',(hits./sizes)','VariableNames',{'Samples','Hits','Fraction'}))
assert(isequal(hits,[43 429 4299]))
t=0:.02:24; F=-expm1(-max(0,t-2)/4);
figure; plot(t,F); hold on; stairs([0 sort(latency)],(0:N)/N); xlim([0 24])
xlabel('Latency (ms)'); ylabel('CDF'); legend('Theory','Empirical')
