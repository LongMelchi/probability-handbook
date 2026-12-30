% 6.1.3 多参数矩估计 · 固定种子的仿真数据
rng(6103,'twister'); N=30000;
B=2; A=2; x=B+A*sin(2*pi*rand(N,1));
Bh=mean(x); Ah=sqrt(2*mean((x-Bh).^2));
t=linspace(0,2*pi,361); figure;
plot(t,B+A*sin(t),t,Bh+Ah*sin(t),'--','LineWidth',1.5);
legend('Reference','Estimate'); xlabel('Phase (rad)'); ylabel('V');
disp([Bh,Ah,sqrt(2*mean(x.^2))]);
