% 6.1.5 用矩估计拟合测量误差 · 固定种子的仿真数据
rng(6105,'twister'); N=30000;
% 输入短接，单位 mV
x=3+2*randn(N,1); b=mean(x); v=mean((x-b).^2);
t=linspace(-5,11,500); figure; histogram(x,'Normalization','pdf'); hold on
plot(t,exp(-.5*(t-b).^2/v)/sqrt(2*pi*v),'LineWidth',2);
xlabel('Offset (mV)'); disp([b,sqrt(v),sqrt(mean(x.^2))]);
