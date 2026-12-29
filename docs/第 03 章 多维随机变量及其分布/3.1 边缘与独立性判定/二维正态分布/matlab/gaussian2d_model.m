% 用公共噪声 U 和独立噪声 V 生成两路误差
rng(31,'twister'); rho=.8; s=2;
U=randn(50000,1); V=randn(size(U));
X=U; Y=s*(rho*U+sqrt(1-rho^2)*V);
disp(cov([X Y])); disp(mean(abs([X Y])<=2))
figure; scatter(X(1:1000),Y(1:1000),6,'filled');
xlabel('X (mV)'); ylabel('Y (mV)')
