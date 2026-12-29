% 比较独立重抽和整段共用同一个随机数
n=40; seed=8; u=zeros(1,n);
for k=1:n
    seed=mod(1664525*seed+1013904223,2^32);
    u(k)=(seed+.5)/2^32;
end
k=1:n; jumps=u<1./k; nested=u(1)<1./k;
disp(find(jumps & k>20))
figure; subplot(2,1,1); stem(k,jumps); title('Independent')
subplot(2,1,2); stem(k,nested); title('Shared')
