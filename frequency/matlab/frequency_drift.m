% Change in probability after trial 500
N=1000;
seed=42; state=seed;
u=zeros(1,N);
for j=1:N
    state=mod(1664525*state+1013904223,2^32);
    u(j)=state/2^32;
end
p=[0.2*ones(1,500) 0.8*ones(1,500)];
x=u<p; f=cumsum(x)./(1:N);
rates=[mean(x(1:500)) mean(x(501:end)) mean(x) mean(x(901:end))];
disp(rates)
if seed==42 && p(end)==0.8
    assert(isequal(rates,[0.18 0.796 0.488 0.77]))
end
figure; plot(1:N,f,1:N,p,'--',1:N,cumsum(u<0.2)./(1:N),':');
ylim([0 1]); legend('Cumulative','Model','Stable control'); xlabel('Trials'); ylabel('Rate');
