rng(41); n=30; B=5000; u=10*rand(B,n);
x=10-u; early=u<2; x(early)=2-u(early);
m=mean(x,2); disp([mean(x(1,:)) mean(m) std(m,1)])
figure; subplot(3,1,1); stairs([0 2 8],[.2 .1 0]); ylabel('Density')
subplot(3,1,2); histogram(x(1,:),0:.25:8,'Normalization','pdf'); ylabel('One sample')
subplot(3,1,3); histogram(m,0:.25:8,'Normalization','pdf'); ylabel('Means'); xlabel('Minutes')
