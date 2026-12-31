% 6.3.4 均方误差与偏差方差分解 · 仿真数据
clear; close all; rng(6304, 'twister');
n=4; B=10000; e=mean(4*randn(n,B),1); A=(0:.25:8)';
X=A+e; loss=[mean((X-A).^2,2),mean((.8*X-A).^2,2)];
plot(A,loss,A,[4*ones(size(A)),2.56+.04*A.^2],'--');
xlabel('Amplitude (mV)'); ylabel('MSE'); disp([A([5 25 33]) loss([5 25 33],:)]);
