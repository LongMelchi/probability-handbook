% 7.2.4 传感器稳定性检验 · 仿真数据
clear; close all; rng(7204, 'twister');
n=400; b=0.2; dt=0.01;
x=b+randn(n,5000); theta=cumsum(x)*dt;
disp('Empirical and theoretical endpoint mean and sd');
disp([mean(theta(end,:)),std(theta(end,:)),b*n*dt,sqrt(n)*dt]);
t=(1:n)'*dt;
subplot(2,1,1); plot(t,theta(:,1:6),t,b*t,'k'); ylabel('Angle (deg)');
subplot(2,1,2); hold on;
df=1:99;
for a=[0.05,0.025]
    cut=2*gammaincinv(1-a,df/2);
    powerCurve=gammainc(cut/(2*1.5^2),df/2,'upper');
    plot(df+1,powerCurve);
    disp([a,1+find(powerCurve>=0.9,1)]);
end
xlabel('n'); ylabel('Power'); legend('Single','Bonferroni');
