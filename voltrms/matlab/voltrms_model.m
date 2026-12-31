% 6.1.2 单参数矩估计 · 固定种子的仿真数据
rng(6102,'twister'); N=30000;
A=2; t=2*pi*rand(N,1); x=A*sin(t);
k=(1:N)'; R=sqrt(cumsum(x.^2)./k);
figure; semilogx(k,[sqrt(2)*R,cummax(abs(x))]); yline(A);
legend('Moment estimate','Observed peak','Amplitude'); xlabel('Samples');
disp([mean(x),R(end),sqrt(2)*R(end)]);
