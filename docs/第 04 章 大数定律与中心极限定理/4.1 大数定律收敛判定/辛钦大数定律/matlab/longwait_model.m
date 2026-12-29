% 失锁后等待恢复，种子 16 与网页相同
n=500; seed=16; u=zeros(1,n);
for k=1:n
    seed=mod(1664525*seed+1013904223,2^32);
    u(k)=(seed+.5)/2^32;
end
t=u.^(-1/1.5);
[peak,kmax]=max(t); disp([kmax peak mean(t)])
figure; plot(1:n,cumsum(t)./(1:n)); yline(3)
xlabel('Recoveries'); ylabel('Mean time (s)')
