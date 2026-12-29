% 静止时角速度真值为 0，零偏 0.2 度每秒
rng(41,'twister'); n=500; b=.2; s=.6;
y=b+s*randn(1,n); m=cumsum(y)./(1:n);
figure; plot(1:n,m); yline(0); yline(b)
xlabel('Samples'); ylabel('Mean angular velocity (deg/s)')
disp([m(100) m(end)])
