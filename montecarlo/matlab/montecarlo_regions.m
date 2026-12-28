% Shared pseudorandom coordinates for three indicators
seed=42; state=seed; N=10000; uv=zeros(2,N);
for j=1:2*N
    state=mod(1664525*state+1013904223,2^32);
    uv(j)=state/2^32;
end
x=uv(1,:); y=uv(2,:);
hits=[(x-.5).^2+(y-.5).^2<=.25; abs(x-.5)+abs(y-.5)<=.5; min(x,y)<.5 & abs(x-y)<.5 & max(x,y)>.5];
sizes=[100 1000 10000]; result=zeros(3,3);
for i=1:3
    result(i,:)=sum(hits(:,1:sizes(i)),2)';
end
disp([sizes' result])
if seed==42
    assert(isequal(result,[80 53 25;784 494 245;7796 4910 2448]))
end
est=4*cumsum(hits(1,:))./(1:N);
figure; plot(1:N,est); yline(pi,'--'); xlabel('Sample size'); ylabel('Estimated pi');
