% 同一段路程，两类测试路面交替
n=200; seed=41; u=zeros(1,n);
for k=1:n
    seed=mod(1664525*seed+1013904223,2^32);
    u(k)=(seed+.5)/2^32;
end
amp=ones(1,n); amp(2:2:end)=3;
x=amp.*(1-2*(u<.5));
m=cumsum(x)./(1:n); disp(m(40))
figure; plot(1:n,m); yline(0); xlabel('Runs'); ylabel('Mean error (cm)')
