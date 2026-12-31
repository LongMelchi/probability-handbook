% 乘客按时段和车站分为四组
rng(41); n=10000; T=[3 5 6 10];
W=[.1 .3 .15 .45; .25 .75 0 0; .4 0 .6 0];
u=rand(n,1); v=rand(n,1); figure
for j=1:3
    c=cumsum(W(j,:));
    k=1+(u>=c(1))+(u>=c(2))+(u>=c(3));
    x=reshape(T(k),[],1).*v;
    disp([j mean(x) W(j,:)*T'/2])
    subplot(3,1,j); histogram(x,0:.5:10); xlabel('Wait (min)')
end
