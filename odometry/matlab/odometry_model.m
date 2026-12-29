% 每一列最优估计与对应的条件损失曲线
N=[6 2 0;2 8 2;0 4 8]; Y=(9:11)';
P=N./sum(N,1); m=Y.'*P;
a=9:.01:11; risk=P.'*((Y-a).^2);
disp(m); figure; plot(a,risk.'); xlabel('Estimate (cm)'); ylabel('MSE')
legend('9 pulses','10 pulses','11 pulses')
