% 两级时钟周期为 2 和 4 ms，随机初相位独立
rng(33,'twister'); W=2*rand(1,100000)+4*rand(1,100000);
t=0:.05:6; F=(t.^2-max(t-2,0).^2-max(t-4,0).^2)/16;
figure; plot(t,F,t,arrayfun(@(u) mean(W<=u),t),'--')
legend('Theory','Simulation'); xlabel('Deadline (ms)'); ylabel('CDF')
disp(mean(W<=5))
