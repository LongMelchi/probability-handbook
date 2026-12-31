rng(41); n=100; u=rand(5000,n);
z=[sum(sqrt(3)*(2*u-1),2) sum(-log(u)-1,2) (sum(u<.02,2)-.02*n)/.14]/sqrt(n);
disp(mean(z>2,1)); figure
for j=1:3
    subplot(3,1,j); histogram(z(:,j),-5:.25:5); xline(2)
end
