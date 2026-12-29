rng(41); B=5000; figure
sizes=[1 2 12 48];
for i=1:4
    n=sizes(i);
    z=sum(6*rand(B,n)-3,2)/sqrt(3*n);
    subplot(2,2,i); histogram(z,-5:.25:5,'Normalization','pdf'); hold on
    x=-4:.01:4; plot(x,exp(-x.^2/2)/sqrt(2*pi))
    title(sprintf('n = %d',n)); disp([n mean(z>2)])
end
