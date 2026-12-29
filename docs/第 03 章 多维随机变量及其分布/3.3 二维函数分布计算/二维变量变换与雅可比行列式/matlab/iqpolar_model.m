% 模拟正交噪声并叠加瑞利密度
rng(33,'twister'); s=1; Z=s*randn(100000,2);
R=hypot(Z(:,1),Z(:,2)); theta=atan2(Z(:,2),Z(:,1));
r=0:.01:5; figure; subplot(1,2,1); histogram(R,50,'Normalization','pdf')
hold on; plot(r,r/s^2.*exp(-r.^2/(2*s^2)))
subplot(1,2,2); histogram(theta,36,'Normalization','pdf')
disp(mean(R>2))
