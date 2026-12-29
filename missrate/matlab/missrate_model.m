% 一次抽取一个有目标的画面
n=200; seed=41; u=zeros(1,n);
for k=1:n
    seed=mod(1664525*seed+1013904223,2^32);
    u(k)=(seed+.5)/2^32;
end
miss=u<.1; freq=cumsum(miss)./(1:n);
disp([sum(miss) freq(end)])
figure; plot(1:n,freq); yline(.1); xlabel('Frames'); ylabel('Miss frequency')
